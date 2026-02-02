package com.gastos.mapper;

import com.gastos.dto.budget.BudgetRequest;
import com.gastos.dto.budget.BudgetResponse;
import com.gastos.model.Budget;
import com.gastos.model.Category;
import com.gastos.model.User;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Component
public class BudgetMapper {

    public BudgetResponse toResponse(Budget budget, BigDecimal spentAmount) {
        if (budget == null) {
            return null;
        }

        BigDecimal spent = spentAmount != null ? spentAmount : BigDecimal.ZERO;
        BigDecimal remaining = budget.getLimitAmount().subtract(spent);
        double percentageUsed = budget.getLimitAmount().compareTo(BigDecimal.ZERO) > 0
                ? spent.divide(budget.getLimitAmount(), 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100))
                    .doubleValue()
                : 0.0;

        BudgetResponse.CategoryDto categoryDto = null;
        if (budget.getCategory() != null) {
            categoryDto = BudgetResponse.CategoryDto.builder()
                    .id(budget.getCategory().getId().toString())
                    .name(budget.getCategory().getName())
                    .icon(budget.getCategory().getIcon())
                    .color(budget.getCategory().getColor())
                    .build();
        }

        return BudgetResponse.builder()
                .id(budget.getId().toString())
                .category(categoryDto)
                .limitAmount(budget.getLimitAmount())
                .spentAmount(spent)
                .remainingAmount(remaining)
                .percentageUsed(percentageUsed)
                .periodType(budget.getPeriodType())
                .alertEnabled(budget.isAlertEnabled())
                .alertThreshold(budget.getAlertThreshold())
                .overBudget(spent.compareTo(budget.getLimitAmount()) > 0)
                .nearLimit(percentageUsed >= budget.getAlertThreshold() && percentageUsed < 100)
                .createdAt(budget.getCreatedAt())
                .updatedAt(budget.getUpdatedAt())
                .build();
    }

    public List<BudgetResponse> toResponseList(List<Budget> budgets, java.util.Map<java.util.UUID, BigDecimal> spentAmounts) {
        if (budgets == null) {
            return List.of();
        }

        return budgets.stream()
                .map(budget -> toResponse(budget, spentAmounts.getOrDefault(budget.getCategory().getId(), BigDecimal.ZERO)))
                .toList();
    }

    public Budget toEntity(BudgetRequest request, User user, Category category) {
        return Budget.builder()
                .user(user)
                .category(category)
                .limitAmount(request.getLimitAmount())
                .periodType(request.getPeriodType())
                .alertEnabled(request.isAlertEnabled())
                .alertThreshold(request.getAlertThreshold())
                .build();
    }

    public void updateEntity(Budget budget, BudgetRequest request, Category category) {
        budget.setCategory(category);
        budget.setLimitAmount(request.getLimitAmount());
        budget.setPeriodType(request.getPeriodType());
        budget.setAlertEnabled(request.isAlertEnabled());
        budget.setAlertThreshold(request.getAlertThreshold());
    }
}
