package com.gastos.service;

import com.gastos.dto.budget.BudgetRequest;
import com.gastos.dto.budget.BudgetResponse;
import com.gastos.exception.BusinessException;
import com.gastos.exception.ResourceNotFoundException;
import com.gastos.mapper.BudgetMapper;
import com.gastos.model.*;
import com.gastos.repository.BudgetRepository;
import com.gastos.repository.CategoryRepository;
import com.gastos.repository.TransactionRepository;
import com.gastos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.*;

@Service
@RequiredArgsConstructor
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final BudgetMapper budgetMapper;
    private final TrialService trialService;
    private final UsageLimitService usageLimitService;

    @Transactional(readOnly = true)
    public List<BudgetResponse> getBudgets(UUID userId) {
        User user = findUserById(userId);
        requirePremiumAccess(user);

        List<Budget> budgets = budgetRepository.findByUserIdOrderByCreatedAtDesc(userId);
        Map<UUID, BigDecimal> spentAmounts = calculateSpentAmounts(userId, budgets);
        return budgetMapper.toResponseList(budgets, spentAmounts);
    }

    @Transactional(readOnly = true)
    public BudgetResponse getBudget(UUID userId, UUID budgetId) {
        User user = findUserById(userId);
        requirePremiumAccess(user);

        Budget budget = findBudgetByIdAndUserId(budgetId, userId);
        BigDecimal spent = calculateSpentForBudget(userId, budget);
        return budgetMapper.toResponse(budget, spent);
    }

    @Transactional
    public BudgetResponse createBudget(UUID userId, BudgetRequest request) {
        User user = findUserById(userId);
        requirePremiumAccess(user);

        // Check usage limit before creating
        usageLimitService.validateBudgetLimit(userId);

        Category category = findCategoryById(request.getCategoryId());

        if (budgetRepository.existsByUserIdAndCategoryId(userId, category.getId())) {
            throw new BusinessException(
                    "A budget already exists for this category",
                    HttpStatus.CONFLICT,
                    "BUDGET_EXISTS"
            );
        }

        Budget budget = budgetMapper.toEntity(request, user, category);
        budget = budgetRepository.save(budget);

        BigDecimal spent = calculateSpentForBudget(userId, budget);
        return budgetMapper.toResponse(budget, spent);
    }

    @Transactional
    public BudgetResponse updateBudget(UUID userId, UUID budgetId, BudgetRequest request) {
        User user = findUserById(userId);
        requirePremiumAccess(user);

        Budget budget = findBudgetByIdAndUserId(budgetId, userId);
        Category category = findCategoryById(request.getCategoryId());

        if (!budget.getCategory().getId().equals(category.getId())) {
            if (budgetRepository.existsByUserIdAndCategoryId(userId, category.getId())) {
                throw new BusinessException(
                        "A budget already exists for the selected category",
                        HttpStatus.CONFLICT,
                        "BUDGET_EXISTS"
                );
            }
        }

        budgetMapper.updateEntity(budget, request, category);
        budget = budgetRepository.save(budget);

        BigDecimal spent = calculateSpentForBudget(userId, budget);
        return budgetMapper.toResponse(budget, spent);
    }

    @Transactional
    public void deleteBudget(UUID userId, UUID budgetId) {
        User user = findUserById(userId);
        requirePremiumAccess(user);

        findBudgetByIdAndUserId(budgetId, userId);
        budgetRepository.deleteByIdAndUserId(budgetId, userId);
    }

    private void requirePremiumAccess(User user) {
        // Check effective tier (considers trial status)
        SubscriptionTier effectiveTier = trialService.getEffectiveTier(user);
        if (effectiveTier == SubscriptionTier.FREE) {
            throw new BusinessException(
                    "Budgets are a premium feature. Please upgrade your subscription.",
                    HttpStatus.FORBIDDEN,
                    "PREMIUM_REQUIRED"
            );
        }
    }

    private Map<UUID, BigDecimal> calculateSpentAmounts(UUID userId, List<Budget> budgets) {
        Map<UUID, BigDecimal> spentMap = new HashMap<>();

        for (Budget budget : budgets) {
            BigDecimal spent = calculateSpentForBudget(userId, budget);
            spentMap.put(budget.getCategory().getId(), spent);
        }

        return spentMap;
    }

    private BigDecimal calculateSpentForBudget(UUID userId, Budget budget) {
        LocalDate[] dateRange = getDateRangeForPeriod(budget.getPeriodType());
        return transactionRepository.sumByUserIdAndTypeAndCategoryAndDateBetween(
                userId,
                TransactionType.EXPENSE,
                budget.getCategory().getId(),
                dateRange[0],
                dateRange[1]
        );
    }

    private LocalDate[] getDateRangeForPeriod(BudgetPeriodType periodType) {
        LocalDate today = LocalDate.now();
        LocalDate startDate;
        LocalDate endDate;

        switch (periodType) {
            case WEEKLY:
                startDate = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
                endDate = startDate.plusDays(6);
                break;
            case YEARLY:
                startDate = today.withDayOfYear(1);
                endDate = today.with(TemporalAdjusters.lastDayOfYear());
                break;
            case MONTHLY:
            default:
                startDate = today.withDayOfMonth(1);
                endDate = today.with(TemporalAdjusters.lastDayOfMonth());
                break;
        }

        return new LocalDate[]{startDate, endDate};
    }

    private User findUserById(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }

    private Budget findBudgetByIdAndUserId(UUID budgetId, UUID userId) {
        return budgetRepository.findByIdAndUserId(budgetId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget", "id", budgetId));
    }

    private Category findCategoryById(String categoryId) {
        return categoryRepository.findById(UUID.fromString(categoryId))
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", categoryId));
    }
}
