package com.gastos.mapper;

import com.gastos.dto.savings.SavingsGoalRequest;
import com.gastos.dto.savings.SavingsGoalResponse;
import com.gastos.model.SavingsGoal;
import com.gastos.model.User;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Component
public class SavingsGoalMapper {

    public SavingsGoalResponse toResponse(SavingsGoal goal) {
        if (goal == null) {
            return null;
        }

        BigDecimal remaining = goal.getTargetAmount().subtract(goal.getCurrentAmount());
        if (remaining.compareTo(BigDecimal.ZERO) < 0) {
            remaining = BigDecimal.ZERO;
        }

        double percentageComplete = goal.getTargetAmount().compareTo(BigDecimal.ZERO) > 0
                ? goal.getCurrentAmount().divide(goal.getTargetAmount(), 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100))
                    .doubleValue()
                : 0.0;
        if (percentageComplete > 100) {
            percentageComplete = 100.0;
        }

        Long daysRemaining = null;
        BigDecimal monthlyContributionNeeded = null;

        if (goal.getTargetDate() != null) {
            LocalDate today = LocalDate.now();
            daysRemaining = ChronoUnit.DAYS.between(today, goal.getTargetDate());
            if (daysRemaining < 0) {
                daysRemaining = 0L;
            }

            if (remaining.compareTo(BigDecimal.ZERO) > 0 && daysRemaining > 0) {
                long monthsRemaining = ChronoUnit.MONTHS.between(today, goal.getTargetDate());
                if (monthsRemaining > 0) {
                    monthlyContributionNeeded = remaining.divide(
                            BigDecimal.valueOf(monthsRemaining), 2, RoundingMode.CEILING);
                } else {
                    monthlyContributionNeeded = remaining;
                }
            }
        }

        return SavingsGoalResponse.builder()
                .id(goal.getId().toString())
                .name(goal.getName())
                .description(goal.getDescription())
                .targetAmount(goal.getTargetAmount())
                .currentAmount(goal.getCurrentAmount())
                .remainingAmount(remaining)
                .percentageComplete(percentageComplete)
                .targetDate(goal.getTargetDate())
                .daysRemaining(daysRemaining)
                .monthlyContributionNeeded(monthlyContributionNeeded)
                .iconName(goal.getIconName())
                .color(goal.getColor())
                .status(goal.getStatus())
                .createdAt(goal.getCreatedAt())
                .updatedAt(goal.getUpdatedAt())
                .build();
    }

    public List<SavingsGoalResponse> toResponseList(List<SavingsGoal> goals) {
        if (goals == null) {
            return List.of();
        }

        return goals.stream()
                .map(this::toResponse)
                .toList();
    }

    public SavingsGoal toEntity(SavingsGoalRequest request, User user) {
        return SavingsGoal.builder()
                .user(user)
                .name(request.getName())
                .description(request.getDescription())
                .targetAmount(request.getTargetAmount())
                .targetDate(request.getTargetDate())
                .iconName(request.getIconName())
                .color(request.getColor())
                .build();
    }

    public void updateEntity(SavingsGoal goal, SavingsGoalRequest request) {
        goal.setName(request.getName());
        goal.setDescription(request.getDescription());
        goal.setTargetAmount(request.getTargetAmount());
        goal.setTargetDate(request.getTargetDate());
        goal.setIconName(request.getIconName());
        goal.setColor(request.getColor());
    }
}
