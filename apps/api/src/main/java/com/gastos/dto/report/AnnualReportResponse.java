package com.gastos.dto.report;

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
public class AnnualReportResponse {

    private int year;
    private BigDecimal totalIncome;
    private BigDecimal totalExpenses;
    private BigDecimal netSavings;
    private double savingsRate;
    private BigDecimal averageMonthlyIncome;
    private BigDecimal averageMonthlyExpenses;

    private Comparison previousYear;
    private List<MonthlyBreakdown> monthlyBreakdown;
    private List<CategoryBreakdown> topExpenseCategories;
    private List<CategoryBreakdown> topIncomeCategories;

    @Data
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class Comparison {
        private BigDecimal income;
        private BigDecimal expenses;
        private BigDecimal netSavings;
        private double incomeChangePercent;
        private double expensesChangePercent;
        private double savingsChangePercent;
    }

    @Data
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class MonthlyBreakdown {
        private int month;
        private String monthName;
        private BigDecimal income;
        private BigDecimal expenses;
        private BigDecimal netSavings;
    }

    @Data
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class CategoryBreakdown {
        private String categoryId;
        private String categoryName;
        private String categoryIcon;
        private String categoryColor;
        private BigDecimal amount;
        private double percentage;
    }
}
