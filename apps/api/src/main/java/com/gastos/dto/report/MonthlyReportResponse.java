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
public class MonthlyReportResponse {

    private int month;
    private int year;
    private BigDecimal totalIncome;
    private BigDecimal totalExpenses;
    private BigDecimal netSavings;
    private double savingsRate;

    private Comparison previousMonth;
    private Comparison previousYear;

    private List<CategoryBreakdown> expensesByCategory;
    private List<CategoryBreakdown> incomeByCategory;
    private List<DailyTrend> dailyTrends;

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
    public static class CategoryBreakdown {
        private String categoryId;
        private String categoryName;
        private String categoryIcon;
        private String categoryColor;
        private BigDecimal amount;
        private double percentage;
        private BigDecimal budgetLimit;
        private boolean overBudget;
    }

    @Data
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class DailyTrend {
        private int day;
        private BigDecimal income;
        private BigDecimal expenses;
    }
}
