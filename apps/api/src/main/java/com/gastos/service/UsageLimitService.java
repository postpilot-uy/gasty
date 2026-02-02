package com.gastos.service;

import com.gastos.config.TierLimits;
import com.gastos.dto.usage.TierLimitsResponse;
import com.gastos.dto.usage.UsageSummaryResponse;
import com.gastos.dto.usage.UsageSummaryResponse.ResourceUsage;
import com.gastos.exception.BusinessException;
import com.gastos.exception.ResourceNotFoundException;
import com.gastos.model.SavingsGoalStatus;
import com.gastos.model.SubscriptionTier;
import com.gastos.model.User;
import com.gastos.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class UsageLimitService {

    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;
    private final SavingsGoalRepository savingsGoalRepository;
    private final BudgetRepository budgetRepository;
    private final TrialService trialService;

    /**
     * Get usage summary for a user
     */
    @Transactional(readOnly = true)
    public UsageSummaryResponse getUsageSummary(UUID userId) {
        User user = findUserById(userId);
        SubscriptionTier effectiveTier = trialService.getEffectiveTier(user);
        TierLimits limits = TierLimits.forTier(effectiveTier);

        return UsageSummaryResponse.builder()
                .transactions(buildTransactionUsage(userId, limits))
                .customCategories(buildCategoryUsage(userId, limits))
                .savingsGoals(buildSavingsGoalUsage(userId, limits))
                .budgets(buildBudgetUsage(userId, limits))
                .tier(user.getSubscriptionTier().name())
                .effectiveTier(effectiveTier.name())
                .build();
    }

    /**
     * Get tier limits for a user (considering trial)
     */
    @Transactional(readOnly = true)
    public TierLimitsResponse getTierLimits(UUID userId) {
        User user = findUserById(userId);
        SubscriptionTier effectiveTier = trialService.getEffectiveTier(user);
        TierLimits limits = TierLimits.forTier(effectiveTier);

        return TierLimitsResponse.builder()
                .tier(effectiveTier.name())
                .transactionsPerMonth(limits.getTransactionsPerMonth())
                .customCategories(limits.getCustomCategories())
                .savingsGoals(limits.getSavingsGoals())
                .budgets(limits.getBudgets())
                .reportsAccess(limits.isReportsAccess())
                .bankConnectionAccess(limits.isBankConnectionAccess())
                .build();
    }

    /**
     * Check if user can create a new transaction this month
     */
    public void validateTransactionLimit(UUID userId) {
        User user = findUserById(userId);
        SubscriptionTier effectiveTier = trialService.getEffectiveTier(user);
        TierLimits limits = TierLimits.forTier(effectiveTier);

        if (limits.isUnlimited(limits.getTransactionsPerMonth())) {
            return;
        }

        long currentCount = countTransactionsThisMonth(userId);
        if (currentCount >= limits.getTransactionsPerMonth()) {
            throw new BusinessException(
                    String.format("Monthly transaction limit reached (%d/%d). Upgrade to add more.",
                            currentCount, limits.getTransactionsPerMonth()),
                    HttpStatus.PAYMENT_REQUIRED,
                    "TRANSACTION_LIMIT_REACHED"
            );
        }
    }

    /**
     * Check if user can create a new custom category
     */
    public void validateCategoryLimit(UUID userId) {
        User user = findUserById(userId);
        SubscriptionTier effectiveTier = trialService.getEffectiveTier(user);
        TierLimits limits = TierLimits.forTier(effectiveTier);

        if (limits.isUnlimited(limits.getCustomCategories())) {
            return;
        }

        long currentCount = categoryRepository.countByUserId(userId);
        if (currentCount >= limits.getCustomCategories()) {
            throw new BusinessException(
                    String.format("Custom category limit reached (%d/%d). Upgrade to add more.",
                            currentCount, limits.getCustomCategories()),
                    HttpStatus.PAYMENT_REQUIRED,
                    "CATEGORY_LIMIT_REACHED"
            );
        }
    }

    /**
     * Check if user can create a new savings goal
     */
    public void validateSavingsGoalLimit(UUID userId) {
        User user = findUserById(userId);
        SubscriptionTier effectiveTier = trialService.getEffectiveTier(user);
        TierLimits limits = TierLimits.forTier(effectiveTier);

        if (limits.isUnlimited(limits.getSavingsGoals())) {
            return;
        }

        long currentCount = savingsGoalRepository.countByUserIdAndStatus(userId, SavingsGoalStatus.ACTIVE);
        if (currentCount >= limits.getSavingsGoals()) {
            throw new BusinessException(
                    String.format("Savings goal limit reached (%d/%d). Upgrade to add more.",
                            currentCount, limits.getSavingsGoals()),
                    HttpStatus.PAYMENT_REQUIRED,
                    "SAVINGS_GOAL_LIMIT_REACHED"
            );
        }
    }

    /**
     * Check if user can create a new budget
     */
    public void validateBudgetLimit(UUID userId) {
        User user = findUserById(userId);
        SubscriptionTier effectiveTier = trialService.getEffectiveTier(user);
        TierLimits limits = TierLimits.forTier(effectiveTier);

        if (limits.isUnlimited(limits.getBudgets())) {
            return;
        }

        long currentCount = budgetRepository.countByUserId(userId);
        if (currentCount >= limits.getBudgets()) {
            throw new BusinessException(
                    String.format("Budget limit reached (%d/%d). Upgrade to add more.",
                            currentCount, limits.getBudgets()),
                    HttpStatus.PAYMENT_REQUIRED,
                    "BUDGET_LIMIT_REACHED"
            );
        }
    }

    /**
     * Check if user has access to reports
     */
    public void validateReportsAccess(UUID userId) {
        User user = findUserById(userId);
        SubscriptionTier effectiveTier = trialService.getEffectiveTier(user);
        TierLimits limits = TierLimits.forTier(effectiveTier);

        if (!limits.isReportsAccess()) {
            throw new BusinessException(
                    "Reports are not available on your current plan. Upgrade to access reports.",
                    HttpStatus.PAYMENT_REQUIRED,
                    "REPORTS_ACCESS_DENIED"
            );
        }
    }

    private ResourceUsage buildTransactionUsage(UUID userId, TierLimits limits) {
        int used = (int) countTransactionsThisMonth(userId);
        int limit = limits.getTransactionsPerMonth();
        return buildResourceUsage(used, limit);
    }

    private ResourceUsage buildCategoryUsage(UUID userId, TierLimits limits) {
        int used = (int) categoryRepository.countByUserId(userId);
        int limit = limits.getCustomCategories();
        return buildResourceUsage(used, limit);
    }

    private ResourceUsage buildSavingsGoalUsage(UUID userId, TierLimits limits) {
        int used = (int) savingsGoalRepository.countByUserIdAndStatus(userId, SavingsGoalStatus.ACTIVE);
        int limit = limits.getSavingsGoals();
        return buildResourceUsage(used, limit);
    }

    private ResourceUsage buildBudgetUsage(UUID userId, TierLimits limits) {
        int used = (int) budgetRepository.countByUserId(userId);
        int limit = limits.getBudgets();
        return buildResourceUsage(used, limit);
    }

    private ResourceUsage buildResourceUsage(int used, int limit) {
        boolean unlimited = limit == -1;
        int remaining = unlimited ? -1 : Math.max(0, limit - used);
        double percentUsed = unlimited ? 0 : (limit > 0 ? (double) used / limit * 100 : 100);

        return ResourceUsage.builder()
                .used(used)
                .limit(limit)
                .unlimited(unlimited)
                .remaining(remaining)
                .percentUsed(Math.min(100, percentUsed))
                .build();
    }

    private long countTransactionsThisMonth(UUID userId) {
        YearMonth currentMonth = YearMonth.now();
        LocalDate startOfMonth = currentMonth.atDay(1);
        LocalDate endOfMonth = currentMonth.atEndOfMonth();
        return transactionRepository.countByUserIdAndDateBetween(userId, startOfMonth, endOfMonth);
    }

    private User findUserById(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }
}
