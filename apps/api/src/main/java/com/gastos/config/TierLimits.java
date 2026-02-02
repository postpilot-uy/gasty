package com.gastos.config;

import com.gastos.model.SubscriptionTier;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * Defines usage limits for each subscription tier.
 * These limits are enforced when users create resources.
 */
@Getter
@RequiredArgsConstructor
public enum TierLimits {

    FREE(
        50,     // transactions per month
        5,      // custom categories
        0,      // savings goals
        0,      // budgets
        false,  // reports access
        false   // bank connection
    ),

    PREMIUM(
        500,    // transactions per month
        20,     // custom categories
        5,      // savings goals
        -1,     // unlimited budgets (-1 = unlimited)
        true,   // reports access
        false   // bank connection
    ),

    PRO(
        -1,     // unlimited transactions
        -1,     // unlimited custom categories
        -1,     // unlimited savings goals
        -1,     // unlimited budgets
        true,   // reports access
        true    // bank connection
    );

    private final int transactionsPerMonth;
    private final int customCategories;
    private final int savingsGoals;
    private final int budgets;
    private final boolean reportsAccess;
    private final boolean bankConnectionAccess;

    /**
     * Get limits for a specific subscription tier
     */
    public static TierLimits forTier(SubscriptionTier tier) {
        return switch (tier) {
            case FREE -> FREE;
            case PREMIUM -> PREMIUM;
            case PRO -> PRO;
        };
    }

    /**
     * Check if a limit is unlimited (-1)
     */
    public boolean isUnlimited(int limit) {
        return limit == -1;
    }

    /**
     * Check if the user can create more of a resource given current count
     */
    public boolean canCreate(int limit, int currentCount) {
        return isUnlimited(limit) || currentCount < limit;
    }

    /**
     * Trial duration in days
     */
    public static final int TRIAL_DURATION_DAYS = 14;

    /**
     * Trial gives access to PREMIUM tier features
     */
    public static final SubscriptionTier TRIAL_TIER = SubscriptionTier.PREMIUM;
}
