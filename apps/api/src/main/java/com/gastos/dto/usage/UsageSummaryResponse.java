package com.gastos.dto.usage;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UsageSummaryResponse {

    private ResourceUsage transactions;
    private ResourceUsage customCategories;
    private ResourceUsage savingsGoals;
    private ResourceUsage budgets;
    private String tier;
    private String effectiveTier; // Tier considering trial status

    @Data
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class ResourceUsage {
        private int used;
        private int limit;      // -1 means unlimited
        private boolean unlimited;
        private int remaining;  // -1 if unlimited
        private double percentUsed;
    }
}
