package com.gastos.service;

import com.gastos.dto.transaction.TransactionRequest;
import com.gastos.dto.transaction.TransactionResponse;
import com.gastos.dto.transaction.TransactionSummaryResponse;
import com.gastos.exception.ResourceNotFoundException;
import com.gastos.mapper.TransactionMapper;
import com.gastos.model.Category;
import com.gastos.model.Transaction;
import com.gastos.model.TransactionType;
import com.gastos.model.User;
import com.gastos.repository.CategoryRepository;
import com.gastos.repository.TransactionRepository;
import com.gastos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final TransactionMapper transactionMapper;
    private final UsageLimitService usageLimitService;
    private final CurrencyService currencyService;
    private final ExchangeRateService exchangeRateService;

    @Transactional(readOnly = true)
    public Page<TransactionResponse> getTransactions(UUID userId, TransactionType type, Pageable pageable) {
        Page<Transaction> transactions;
        if (type != null) {
            transactions = transactionRepository.findByUserIdAndTypeOrderByDateDesc(userId, type, pageable);
        } else {
            transactions = transactionRepository.findByUserIdOrderByDateDesc(userId, pageable);
        }
        return transactions.map(transactionMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public TransactionResponse getTransaction(UUID userId, UUID transactionId) {
        Transaction transaction = findTransactionByIdAndUserId(transactionId, userId);
        return transactionMapper.toResponse(transaction);
    }

    @Transactional
    public TransactionResponse createTransaction(UUID userId, TransactionRequest request) {
        // Check usage limit before creating
        usageLimitService.validateTransactionLimit(userId);

        User user = findUserById(userId);
        Category category = findCategoryIfPresent(request.getCategoryId());

        // Determine currency (use request currency or default to user's baseCurrency)
        String currency = request.getCurrency() != null && !request.getCurrency().isBlank()
                ? request.getCurrency().toUpperCase()
                : user.getBaseCurrency();

        // Validate currency exists
        currencyService.validateCurrencyCode(currency);

        Transaction transaction = transactionMapper.toEntity(request, user, category);
        transaction.setReceiptUrl(request.getReceiptUrl());
        transaction.setCurrency(currency);

        // Calculate base currency amount if different currency
        if (!currency.equals(user.getBaseCurrency())) {
            var conversion = exchangeRateService.convert(
                    request.getAmount(),
                    currency,
                    user.getBaseCurrency(),
                    request.getDate()
            );

            if (conversion.getConvertedAmount() != null) {
                transaction.setBaseCurrencyAmount(conversion.getConvertedAmount());
                transaction.setExchangeRateUsed(conversion.getRate());
            } else {
                // If no rate available, store original amount as base (fallback)
                transaction.setBaseCurrencyAmount(request.getAmount());
            }
        } else {
            // Same currency, baseCurrencyAmount = amount
            transaction.setBaseCurrencyAmount(request.getAmount());
            transaction.setExchangeRateUsed(BigDecimal.ONE);
        }

        transaction = transactionRepository.save(transaction);

        return transactionMapper.toResponse(transaction);
    }

    @Transactional
    public TransactionResponse updateTransaction(UUID userId, UUID transactionId, TransactionRequest request) {
        Transaction transaction = findTransactionByIdAndUserId(transactionId, userId);
        User user = transaction.getUser();
        Category category = findCategoryIfPresent(request.getCategoryId());

        // Determine currency
        String currency = request.getCurrency() != null && !request.getCurrency().isBlank()
                ? request.getCurrency().toUpperCase()
                : transaction.getCurrency();

        currencyService.validateCurrencyCode(currency);

        transactionMapper.updateEntity(transaction, request, category);
        transaction.setReceiptUrl(request.getReceiptUrl());
        transaction.setCurrency(currency);

        // Recalculate base currency amount if needed
        if (!currency.equals(user.getBaseCurrency())) {
            var conversion = exchangeRateService.convert(
                    request.getAmount(),
                    currency,
                    user.getBaseCurrency(),
                    request.getDate()
            );

            if (conversion.getConvertedAmount() != null) {
                transaction.setBaseCurrencyAmount(conversion.getConvertedAmount());
                transaction.setExchangeRateUsed(conversion.getRate());
            } else {
                transaction.setBaseCurrencyAmount(request.getAmount());
            }
        } else {
            transaction.setBaseCurrencyAmount(request.getAmount());
            transaction.setExchangeRateUsed(BigDecimal.ONE);
        }

        transaction = transactionRepository.save(transaction);

        return transactionMapper.toResponse(transaction);
    }

    @Transactional
    public void deleteTransaction(UUID userId, UUID transactionId) {
        findTransactionByIdAndUserId(transactionId, userId);
        transactionRepository.deleteByIdAndUserId(transactionId, userId);
    }

    @Transactional(readOnly = true)
    public TransactionSummaryResponse getSummary(UUID userId, int month, int year) {
        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.plusMonths(1).minusDays(1);

        BigDecimal totalIncome = transactionRepository.sumByUserIdAndTypeAndDateBetween(
                userId, TransactionType.INCOME, startDate, endDate);
        BigDecimal totalExpenses = transactionRepository.sumByUserIdAndTypeAndDateBetween(
                userId, TransactionType.EXPENSE, startDate, endDate);

        List<Object[]> expensesByCategory = transactionRepository.sumByCategory(
                userId, TransactionType.EXPENSE, startDate, endDate);
        List<Object[]> incomeByCategory = transactionRepository.sumByCategory(
                userId, TransactionType.INCOME, startDate, endDate);

        return TransactionSummaryResponse.builder()
                .totalIncome(totalIncome)
                .totalExpenses(totalExpenses)
                .balance(totalIncome.subtract(totalExpenses))
                .month(month)
                .year(year)
                .expensesByCategory(buildCategorySummary(expensesByCategory, totalExpenses))
                .incomeByCategory(buildCategorySummary(incomeByCategory, totalIncome))
                .build();
    }

    private Transaction findTransactionByIdAndUserId(UUID transactionId, UUID userId) {
        return transactionRepository.findByIdAndUserId(transactionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", "id", transactionId));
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

    private List<TransactionSummaryResponse.CategorySummary> buildCategorySummary(
            List<Object[]> categoryData, BigDecimal total) {
        List<TransactionSummaryResponse.CategorySummary> summaries = new ArrayList<>();

        for (Object[] row : categoryData) {
            UUID categoryId = (UUID) row[0];
            String categoryName = (String) row[1];
            BigDecimal amount = (BigDecimal) row[2];

            double percentage = total.compareTo(BigDecimal.ZERO) > 0
                    ? amount.divide(total, 4, RoundingMode.HALF_UP)
                            .multiply(BigDecimal.valueOf(100))
                            .doubleValue()
                    : 0.0;

            summaries.add(TransactionSummaryResponse.CategorySummary.builder()
                    .categoryId(categoryId != null ? categoryId.toString() : null)
                    .categoryName(categoryName != null ? categoryName : "Uncategorized")
                    .amount(amount)
                    .percentage(percentage)
                    .build());
        }

        return summaries;
    }
}
