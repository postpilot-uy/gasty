package com.gastos.dto.transaction;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class TransactionSummaryResponse {
    private BigDecimal totalIncome;
    private BigDecimal totalExpenses;
    private BigDecimal balance;
    private int month;
    private int year;
    private List<CategorySummary> expensesByCategory;
    private List<CategorySummary> incomeByCategory;

    @Data
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class CategorySummary {
        private String categoryId;
        private String categoryName;
        private BigDecimal amount;
        private double percentage;
    }
}
