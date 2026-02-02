package com.gastos.service;

import com.gastos.dto.report.AnnualReportResponse;
import com.gastos.dto.report.MonthlyReportResponse;
import com.gastos.exception.BusinessException;
import com.gastos.exception.ResourceNotFoundException;
import com.gastos.model.*;
import com.gastos.repository.BudgetRepository;
import com.gastos.repository.TransactionRepository;
import com.gastos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.Month;
import java.time.format.TextStyle;
import java.time.temporal.TemporalAdjusters;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final TransactionRepository transactionRepository;
    private final BudgetRepository budgetRepository;
    private final UserRepository userRepository;
    private final TrialService trialService;

    @Transactional(readOnly = true)
    public MonthlyReportResponse getMonthlyReport(UUID userId, int month, int year) {
        User user = findUserById(userId);
        requirePremiumAccess(user);

        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.with(TemporalAdjusters.lastDayOfMonth());

        BigDecimal totalIncome = getSum(userId, TransactionType.INCOME, startDate, endDate);
        BigDecimal totalExpenses = getSum(userId, TransactionType.EXPENSE, startDate, endDate);
        BigDecimal netSavings = totalIncome.subtract(totalExpenses);
        double savingsRate = calculateSavingsRate(totalIncome, netSavings);

        MonthlyReportResponse.Comparison previousMonth = buildMonthComparison(
                userId, startDate.minusMonths(1), totalIncome, totalExpenses, netSavings);
        MonthlyReportResponse.Comparison previousYear = buildMonthComparison(
                userId, startDate.minusYears(1), totalIncome, totalExpenses, netSavings);

        List<Budget> userBudgets = budgetRepository.findByUserIdOrderByCreatedAtDesc(userId);
        Map<UUID, BigDecimal> budgetLimits = new HashMap<>();
        for (Budget b : userBudgets) {
            budgetLimits.put(b.getCategory().getId(), b.getLimitAmount());
        }

        List<MonthlyReportResponse.CategoryBreakdown> expensesByCategory =
                buildCategoryBreakdown(userId, TransactionType.EXPENSE, startDate, endDate, totalExpenses, budgetLimits);
        List<MonthlyReportResponse.CategoryBreakdown> incomeByCategory =
                buildCategoryBreakdown(userId, TransactionType.INCOME, startDate, endDate, totalIncome, null);

        List<MonthlyReportResponse.DailyTrend> dailyTrends = buildDailyTrends(userId, startDate, endDate);

        return MonthlyReportResponse.builder()
                .month(month)
                .year(year)
                .totalIncome(totalIncome)
                .totalExpenses(totalExpenses)
                .netSavings(netSavings)
                .savingsRate(savingsRate)
                .previousMonth(previousMonth)
                .previousYear(previousYear)
                .expensesByCategory(expensesByCategory)
                .incomeByCategory(incomeByCategory)
                .dailyTrends(dailyTrends)
                .build();
    }

    @Transactional(readOnly = true)
    public AnnualReportResponse getAnnualReport(UUID userId, int year) {
        User user = findUserById(userId);
        requirePremiumAccess(user);

        LocalDate startDate = LocalDate.of(year, 1, 1);
        LocalDate endDate = LocalDate.of(year, 12, 31);

        BigDecimal totalIncome = getSum(userId, TransactionType.INCOME, startDate, endDate);
        BigDecimal totalExpenses = getSum(userId, TransactionType.EXPENSE, startDate, endDate);
        BigDecimal netSavings = totalIncome.subtract(totalExpenses);
        double savingsRate = calculateSavingsRate(totalIncome, netSavings);

        BigDecimal averageMonthlyIncome = totalIncome.divide(BigDecimal.valueOf(12), 2, RoundingMode.HALF_UP);
        BigDecimal averageMonthlyExpenses = totalExpenses.divide(BigDecimal.valueOf(12), 2, RoundingMode.HALF_UP);

        AnnualReportResponse.Comparison previousYear = buildYearComparison(
                userId, year - 1, totalIncome, totalExpenses, netSavings);

        List<AnnualReportResponse.MonthlyBreakdown> monthlyBreakdown = buildMonthlyBreakdown(userId, year);

        List<AnnualReportResponse.CategoryBreakdown> topExpenseCategories =
                buildAnnualCategoryBreakdown(userId, TransactionType.EXPENSE, startDate, endDate, totalExpenses);
        List<AnnualReportResponse.CategoryBreakdown> topIncomeCategories =
                buildAnnualCategoryBreakdown(userId, TransactionType.INCOME, startDate, endDate, totalIncome);

        return AnnualReportResponse.builder()
                .year(year)
                .totalIncome(totalIncome)
                .totalExpenses(totalExpenses)
                .netSavings(netSavings)
                .savingsRate(savingsRate)
                .averageMonthlyIncome(averageMonthlyIncome)
                .averageMonthlyExpenses(averageMonthlyExpenses)
                .previousYear(previousYear)
                .monthlyBreakdown(monthlyBreakdown)
                .topExpenseCategories(topExpenseCategories)
                .topIncomeCategories(topIncomeCategories)
                .build();
    }

    private void requirePremiumAccess(User user) {
        // Check effective tier (considers trial status)
        SubscriptionTier effectiveTier = trialService.getEffectiveTier(user);
        if (effectiveTier == SubscriptionTier.FREE) {
            throw new BusinessException(
                    "Reports are a premium feature. Please upgrade your subscription.",
                    HttpStatus.FORBIDDEN,
                    "PREMIUM_REQUIRED"
            );
        }
    }

    private BigDecimal getSum(UUID userId, TransactionType type, LocalDate startDate, LocalDate endDate) {
        BigDecimal sum = transactionRepository.sumByUserIdAndTypeAndDateBetween(userId, type, startDate, endDate);
        return sum != null ? sum : BigDecimal.ZERO;
    }

    private double calculateSavingsRate(BigDecimal income, BigDecimal savings) {
        if (income.compareTo(BigDecimal.ZERO) <= 0) {
            return 0.0;
        }
        return savings.divide(income, 4, RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100))
                .doubleValue();
    }

    private double calculateChangePercent(BigDecimal current, BigDecimal previous) {
        if (previous.compareTo(BigDecimal.ZERO) == 0) {
            return current.compareTo(BigDecimal.ZERO) > 0 ? 100.0 : 0.0;
        }
        return current.subtract(previous)
                .divide(previous.abs(), 4, RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100))
                .doubleValue();
    }

    private MonthlyReportResponse.Comparison buildMonthComparison(
            UUID userId, LocalDate compareStart,
            BigDecimal currentIncome, BigDecimal currentExpenses, BigDecimal currentSavings) {

        LocalDate compareEnd = compareStart.with(TemporalAdjusters.lastDayOfMonth());

        BigDecimal prevIncome = getSum(userId, TransactionType.INCOME, compareStart, compareEnd);
        BigDecimal prevExpenses = getSum(userId, TransactionType.EXPENSE, compareStart, compareEnd);
        BigDecimal prevSavings = prevIncome.subtract(prevExpenses);

        return MonthlyReportResponse.Comparison.builder()
                .income(prevIncome)
                .expenses(prevExpenses)
                .netSavings(prevSavings)
                .incomeChangePercent(calculateChangePercent(currentIncome, prevIncome))
                .expensesChangePercent(calculateChangePercent(currentExpenses, prevExpenses))
                .savingsChangePercent(calculateChangePercent(currentSavings, prevSavings))
                .build();
    }

    private AnnualReportResponse.Comparison buildYearComparison(
            UUID userId, int previousYear,
            BigDecimal currentIncome, BigDecimal currentExpenses, BigDecimal currentSavings) {

        LocalDate startDate = LocalDate.of(previousYear, 1, 1);
        LocalDate endDate = LocalDate.of(previousYear, 12, 31);

        BigDecimal prevIncome = getSum(userId, TransactionType.INCOME, startDate, endDate);
        BigDecimal prevExpenses = getSum(userId, TransactionType.EXPENSE, startDate, endDate);
        BigDecimal prevSavings = prevIncome.subtract(prevExpenses);

        return AnnualReportResponse.Comparison.builder()
                .income(prevIncome)
                .expenses(prevExpenses)
                .netSavings(prevSavings)
                .incomeChangePercent(calculateChangePercent(currentIncome, prevIncome))
                .expensesChangePercent(calculateChangePercent(currentExpenses, prevExpenses))
                .savingsChangePercent(calculateChangePercent(currentSavings, prevSavings))
                .build();
    }

    private List<MonthlyReportResponse.CategoryBreakdown> buildCategoryBreakdown(
            UUID userId, TransactionType type, LocalDate startDate, LocalDate endDate,
            BigDecimal total, Map<UUID, BigDecimal> budgetLimits) {

        List<Object[]> categoryData = transactionRepository.sumByCategory(userId, type, startDate, endDate);
        List<MonthlyReportResponse.CategoryBreakdown> breakdowns = new ArrayList<>();

        for (Object[] row : categoryData) {
            UUID categoryId = (UUID) row[0];
            String categoryName = (String) row[1];
            BigDecimal amount = (BigDecimal) row[2];

            double percentage = total.compareTo(BigDecimal.ZERO) > 0
                    ? amount.divide(total, 4, RoundingMode.HALF_UP)
                            .multiply(BigDecimal.valueOf(100))
                            .doubleValue()
                    : 0.0;

            BigDecimal budgetLimit = null;
            boolean overBudget = false;
            if (budgetLimits != null && categoryId != null) {
                budgetLimit = budgetLimits.get(categoryId);
                if (budgetLimit != null) {
                    overBudget = amount.compareTo(budgetLimit) > 0;
                }
            }

            breakdowns.add(MonthlyReportResponse.CategoryBreakdown.builder()
                    .categoryId(categoryId != null ? categoryId.toString() : null)
                    .categoryName(categoryName != null ? categoryName : "Uncategorized")
                    .amount(amount)
                    .percentage(percentage)
                    .budgetLimit(budgetLimit)
                    .overBudget(overBudget)
                    .build());
        }

        return breakdowns;
    }

    private List<AnnualReportResponse.CategoryBreakdown> buildAnnualCategoryBreakdown(
            UUID userId, TransactionType type, LocalDate startDate, LocalDate endDate, BigDecimal total) {

        List<Object[]> categoryData = transactionRepository.sumByCategory(userId, type, startDate, endDate);
        List<AnnualReportResponse.CategoryBreakdown> breakdowns = new ArrayList<>();

        int limit = Math.min(categoryData.size(), 10);
        for (int i = 0; i < limit; i++) {
            Object[] row = categoryData.get(i);
            UUID categoryId = (UUID) row[0];
            String categoryName = (String) row[1];
            BigDecimal amount = (BigDecimal) row[2];

            double percentage = total.compareTo(BigDecimal.ZERO) > 0
                    ? amount.divide(total, 4, RoundingMode.HALF_UP)
                            .multiply(BigDecimal.valueOf(100))
                            .doubleValue()
                    : 0.0;

            breakdowns.add(AnnualReportResponse.CategoryBreakdown.builder()
                    .categoryId(categoryId != null ? categoryId.toString() : null)
                    .categoryName(categoryName != null ? categoryName : "Uncategorized")
                    .amount(amount)
                    .percentage(percentage)
                    .build());
        }

        return breakdowns;
    }

    private List<MonthlyReportResponse.DailyTrend> buildDailyTrends(UUID userId, LocalDate startDate, LocalDate endDate) {
        List<Transaction> transactions = transactionRepository.findByUserIdAndDateBetween(userId, startDate, endDate);

        Map<Integer, BigDecimal> dailyIncome = new HashMap<>();
        Map<Integer, BigDecimal> dailyExpenses = new HashMap<>();

        for (Transaction t : transactions) {
            int day = t.getDate().getDayOfMonth();
            if (t.getType() == TransactionType.INCOME) {
                dailyIncome.merge(day, t.getAmount(), BigDecimal::add);
            } else {
                dailyExpenses.merge(day, t.getAmount(), BigDecimal::add);
            }
        }

        List<MonthlyReportResponse.DailyTrend> trends = new ArrayList<>();
        int daysInMonth = endDate.getDayOfMonth();

        for (int day = 1; day <= daysInMonth; day++) {
            trends.add(MonthlyReportResponse.DailyTrend.builder()
                    .day(day)
                    .income(dailyIncome.getOrDefault(day, BigDecimal.ZERO))
                    .expenses(dailyExpenses.getOrDefault(day, BigDecimal.ZERO))
                    .build());
        }

        return trends;
    }

    private List<AnnualReportResponse.MonthlyBreakdown> buildMonthlyBreakdown(UUID userId, int year) {
        List<AnnualReportResponse.MonthlyBreakdown> breakdown = new ArrayList<>();

        for (int month = 1; month <= 12; month++) {
            LocalDate startDate = LocalDate.of(year, month, 1);
            LocalDate endDate = startDate.with(TemporalAdjusters.lastDayOfMonth());

            BigDecimal income = getSum(userId, TransactionType.INCOME, startDate, endDate);
            BigDecimal expenses = getSum(userId, TransactionType.EXPENSE, startDate, endDate);

            String monthName = Month.of(month).getDisplayName(TextStyle.SHORT, Locale.ENGLISH);

            breakdown.add(AnnualReportResponse.MonthlyBreakdown.builder()
                    .month(month)
                    .monthName(monthName)
                    .income(income)
                    .expenses(expenses)
                    .netSavings(income.subtract(expenses))
                    .build());
        }

        return breakdown;
    }

    private User findUserById(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }
}
