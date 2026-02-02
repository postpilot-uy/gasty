package com.gastos.dto.budget;

import com.gastos.model.BudgetPeriodType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class BudgetResponse {

    private String id;
    private CategoryDto category;
    private BigDecimal limitAmount;
    private String currency;
    private BigDecimal spentAmount;
    private BigDecimal remainingAmount;
    private double percentageUsed;
    private BudgetPeriodType periodType;
    private boolean alertEnabled;
    private int alertThreshold;
    private boolean overBudget;
    private boolean nearLimit;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Data
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class CategoryDto {
        private String id;
        private String name;
        private String icon;
        private String color;
    }
}
