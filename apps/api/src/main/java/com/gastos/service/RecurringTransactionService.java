package com.gastos.service;

import com.gastos.dto.recurring.RecurringTransactionRequest;
import com.gastos.dto.recurring.RecurringTransactionResponse;
import com.gastos.dto.transaction.TransactionRequest;
import com.gastos.exception.ResourceNotFoundException;
import com.gastos.mapper.RecurringTransactionMapper;
import com.gastos.model.Category;
import com.gastos.model.RecurringFrequency;
import com.gastos.model.RecurringTransaction;
import com.gastos.model.User;
import com.gastos.repository.CategoryRepository;
import com.gastos.repository.RecurringTransactionRepository;
import com.gastos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class RecurringTransactionService {

    private final RecurringTransactionRepository recurringTransactionRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final RecurringTransactionMapper mapper;
    private final TransactionService transactionService;
    private final CurrencyService currencyService;

    @Transactional(readOnly = true)
    public List<RecurringTransactionResponse> getRecurringTransactions(UUID userId, Boolean active) {
        List<RecurringTransaction> transactions;
        if (active != null) {
            transactions = recurringTransactionRepository.findByUserIdAndActiveOrderByNextOccurrenceAsc(userId, active);
        } else {
            transactions = recurringTransactionRepository.findByUserIdOrderByNextOccurrenceAsc(userId);
        }
        return transactions.stream()
                .map(mapper::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public RecurringTransactionResponse getRecurringTransaction(UUID userId, UUID id) {
        RecurringTransaction transaction = findByIdAndUserId(id, userId);
        return mapper.toResponse(transaction);
    }

    @Transactional
    public RecurringTransactionResponse createRecurringTransaction(UUID userId, RecurringTransactionRequest request) {
        User user = findUserById(userId);
        Category category = findCategoryIfPresent(request.getCategoryId());

        String currency = request.getCurrency() != null && !request.getCurrency().isBlank()
                ? request.getCurrency().toUpperCase()
                : user.getBaseCurrency();
        currencyService.validateCurrencyCode(currency);

        RecurringTransaction recurring = mapper.toEntity(request, user, category);
        recurring.setCurrency(currency);

        // Calculate first occurrence
        LocalDate nextOccurrence = calculateNextOccurrence(
                request.getStartDate(),
                request.getFrequency(),
                request.getDayOfPeriod(),
                null
        );
        recurring.setNextOccurrence(nextOccurrence);

        recurring = recurringTransactionRepository.save(recurring);
        log.info("Created recurring transaction {} for user {}", recurring.getId(), userId);

        return mapper.toResponse(recurring);
    }

    @Transactional
    public RecurringTransactionResponse updateRecurringTransaction(UUID userId, UUID id, RecurringTransactionRequest request) {
        RecurringTransaction recurring = findByIdAndUserId(id, userId);
        Category category = findCategoryIfPresent(request.getCategoryId());

        String currency = request.getCurrency() != null && !request.getCurrency().isBlank()
                ? request.getCurrency().toUpperCase()
                : recurring.getCurrency();
        currencyService.validateCurrencyCode(currency);

        mapper.updateEntity(recurring, request, category);
        recurring.setCurrency(currency);

        // Recalculate next occurrence if frequency or start date changed
        LocalDate nextOccurrence = calculateNextOccurrence(
                request.getStartDate(),
                request.getFrequency(),
                request.getDayOfPeriod(),
                recurring.getLastProcessedDate()
        );
        recurring.setNextOccurrence(nextOccurrence);

        recurring = recurringTransactionRepository.save(recurring);
        log.info("Updated recurring transaction {}", id);

        return mapper.toResponse(recurring);
    }

    @Transactional
    public void deleteRecurringTransaction(UUID userId, UUID id) {
        findByIdAndUserId(id, userId);
        recurringTransactionRepository.deleteByIdAndUserId(id, userId);
        log.info("Deleted recurring transaction {}", id);
    }

    @Transactional
    public RecurringTransactionResponse toggleActive(UUID userId, UUID id, boolean active) {
        RecurringTransaction recurring = findByIdAndUserId(id, userId);
        recurring.setActive(active);

        if (active && recurring.getNextOccurrence().isBefore(LocalDate.now())) {
            // If reactivating and next occurrence is in the past, recalculate
            recurring.setNextOccurrence(calculateNextOccurrence(
                    LocalDate.now(),
                    recurring.getFrequency(),
                    recurring.getDayOfPeriod(),
                    recurring.getLastProcessedDate()
            ));
        }

        recurring = recurringTransactionRepository.save(recurring);
        log.info("Toggled recurring transaction {} active={}", id, active);

        return mapper.toResponse(recurring);
    }

    @Transactional
    public RecurringTransactionResponse skipNext(UUID userId, UUID id) {
        RecurringTransaction recurring = findByIdAndUserId(id, userId);

        // Advance to next occurrence without creating a transaction
        LocalDate currentNext = recurring.getNextOccurrence();
        LocalDate newNext = calculateNextOccurrence(
                currentNext.plusDays(1),
                recurring.getFrequency(),
                recurring.getDayOfPeriod(),
                currentNext
        );

        recurring.setNextOccurrence(newNext);
        recurring = recurringTransactionRepository.save(recurring);
        log.info("Skipped occurrence {} for recurring transaction {}, next is now {}", currentNext, id, newNext);

        return mapper.toResponse(recurring);
    }

    @Transactional
    public void processRecurringTransaction(RecurringTransaction recurring) {
        // Create actual transaction
        TransactionRequest request = TransactionRequest.builder()
                .type(recurring.getType())
                .amount(recurring.getAmount())
                .currency(recurring.getCurrency())
                .categoryId(recurring.getCategory() != null ? recurring.getCategory().getId().toString() : null)
                .description(recurring.getDescription())
                .date(recurring.getNextOccurrence())
                .build();

        transactionService.createTransaction(recurring.getUser().getId(), request);

        // Update last processed and next occurrence
        recurring.setLastProcessedDate(recurring.getNextOccurrence());

        LocalDate newNext = calculateNextOccurrence(
                recurring.getNextOccurrence().plusDays(1),
                recurring.getFrequency(),
                recurring.getDayOfPeriod(),
                recurring.getNextOccurrence()
        );
        recurring.setNextOccurrence(newNext);

        // Deactivate if past end date
        if (recurring.getEndDate() != null && newNext.isAfter(recurring.getEndDate())) {
            recurring.setActive(false);
        }

        recurringTransactionRepository.save(recurring);
        log.info("Processed recurring transaction {}, next occurrence: {}", recurring.getId(), newNext);
    }

    public LocalDate calculateNextOccurrence(LocalDate fromDate, RecurringFrequency frequency, Integer dayOfPeriod, LocalDate lastProcessed) {
        LocalDate candidate = fromDate;

        // If we have a last processed date and the candidate is before or equal to it, start from the day after
        if (lastProcessed != null && !candidate.isAfter(lastProcessed)) {
            candidate = lastProcessed.plusDays(1);
        }

        switch (frequency) {
            case DAILY:
                return candidate;

            case WEEKLY:
                if (dayOfPeriod != null && dayOfPeriod >= 1 && dayOfPeriod <= 7) {
                    DayOfWeek targetDay = DayOfWeek.of(dayOfPeriod);
                    if (candidate.getDayOfWeek() == targetDay) {
                        return candidate;
                    }
                    return candidate.with(TemporalAdjusters.next(targetDay));
                }
                return candidate;

            case BIWEEKLY:
                if (dayOfPeriod != null && dayOfPeriod >= 1 && dayOfPeriod <= 7) {
                    DayOfWeek targetDay = DayOfWeek.of(dayOfPeriod);
                    LocalDate next = candidate.getDayOfWeek() == targetDay
                            ? candidate
                            : candidate.with(TemporalAdjusters.next(targetDay));

                    // If last processed was less than 2 weeks ago, add 2 weeks
                    if (lastProcessed != null && next.isBefore(lastProcessed.plusWeeks(2))) {
                        next = lastProcessed.plusWeeks(2);
                        if (next.getDayOfWeek() != targetDay) {
                            next = next.with(TemporalAdjusters.nextOrSame(targetDay));
                        }
                    }
                    return next;
                }
                return lastProcessed != null ? lastProcessed.plusWeeks(2) : candidate;

            case MONTHLY:
                int targetDayOfMonth = dayOfPeriod != null ? Math.min(dayOfPeriod, candidate.lengthOfMonth()) : candidate.getDayOfMonth();
                LocalDate monthlyNext = candidate.withDayOfMonth(1).withDayOfMonth(Math.min(targetDayOfMonth, candidate.lengthOfMonth()));
                if (!monthlyNext.isAfter(candidate.minusDays(1))) {
                    monthlyNext = candidate.plusMonths(1).withDayOfMonth(1);
                    monthlyNext = monthlyNext.withDayOfMonth(Math.min(targetDayOfMonth, monthlyNext.lengthOfMonth()));
                }
                if (lastProcessed != null && !monthlyNext.isAfter(lastProcessed)) {
                    monthlyNext = lastProcessed.plusMonths(1).withDayOfMonth(1);
                    monthlyNext = monthlyNext.withDayOfMonth(Math.min(targetDayOfMonth, monthlyNext.lengthOfMonth()));
                }
                return monthlyNext;

            case YEARLY:
                int targetDayOfYear = dayOfPeriod != null ? Math.min(dayOfPeriod, candidate.lengthOfYear()) : candidate.getDayOfYear();
                LocalDate yearlyNext = candidate.withDayOfYear(Math.min(targetDayOfYear, candidate.lengthOfYear()));
                if (!yearlyNext.isAfter(candidate.minusDays(1))) {
                    yearlyNext = candidate.plusYears(1).withDayOfYear(Math.min(targetDayOfYear, candidate.plusYears(1).lengthOfYear()));
                }
                if (lastProcessed != null && !yearlyNext.isAfter(lastProcessed)) {
                    yearlyNext = lastProcessed.plusYears(1).withDayOfYear(Math.min(targetDayOfYear, lastProcessed.plusYears(1).lengthOfYear()));
                }
                return yearlyNext;

            default:
                return candidate;
        }
    }

    private RecurringTransaction findByIdAndUserId(UUID id, UUID userId) {
        return recurringTransactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("RecurringTransaction", "id", id));
    }

    private User findUserById(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }

    private Category findCategoryIfPresent(String categoryId) {
        if (categoryId == null || categoryId.isBlank()) {
            return null;
        }
        return categoryRepository.findById(UUID.fromString(categoryId))
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", categoryId));
    }
}
