package com.gastos.dto.subscription;

import com.gastos.model.SubscriptionPlan;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class SubscriptionPlanResponse {
    private String id;
    private String name;
    private String tier;
    private BigDecimal price;
    private String billingCycle;
    private boolean annual;
    private List<String> features;

    public static SubscriptionPlanResponse fromEnum(SubscriptionPlan plan) {
        return SubscriptionPlanResponse.builder()
                .id(plan.name())
                .name(plan.getDisplayName())
                .tier(plan.getTier().name())
                .price(plan.getPrice())
                .billingCycle(plan.getBillingCycle())
                .annual(plan.isAnnual())
                .features(getFeaturesForTier(plan.getTier().name()))
                .build();
    }

    private static List<String> getFeaturesForTier(String tier) {
        return switch (tier) {
            case "PREMIUM" -> Arrays.asList(
                    "Unlimited transactions",
                    "Custom categories",
                    "Export to CSV",
                    "Monthly reports"
            );
            case "PRO" -> Arrays.asList(
                    "Everything in Premium",
                    "Multiple accounts",
                    "Budget planning",
                    "Receipt scanning",
                    "Priority support"
            );
            default -> Arrays.asList("Basic tracking", "Default categories");
        };
    }

    public static List<SubscriptionPlanResponse> getAllPlans() {
        return Arrays.stream(SubscriptionPlan.values())
                .map(SubscriptionPlanResponse::fromEnum)
                .toList();
    }
}
