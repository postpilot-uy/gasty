package com.gastos.dto.usage;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class TierLimitsResponse {

    private String tier;
    private int transactionsPerMonth;    // -1 = unlimited
    private int customCategories;
    private int savingsGoals;
    private int budgets;
    private boolean reportsAccess;
    private boolean bankConnectionAccess;
}
