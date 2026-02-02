package com.gastos.model;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

import java.math.BigDecimal;

@Getter
@RequiredArgsConstructor
public enum SubscriptionPlan {
    PREMIUM_MONTHLY("Premium Monthly", SubscriptionTier.PREMIUM, BigDecimal.valueOf(2.99), "month"),
    PREMIUM_ANNUAL("Premium Annual", SubscriptionTier.PREMIUM, BigDecimal.valueOf(29.90), "year"),
    PRO_MONTHLY("Pro Monthly", SubscriptionTier.PRO, BigDecimal.valueOf(5.99), "month"),
    PRO_ANNUAL("Pro Annual", SubscriptionTier.PRO, BigDecimal.valueOf(59.90), "year");

    private final String displayName;
    private final SubscriptionTier tier;
    private final BigDecimal price;
    private final String billingCycle;

    public boolean isAnnual() {
        return "year".equals(billingCycle);
    }
}
