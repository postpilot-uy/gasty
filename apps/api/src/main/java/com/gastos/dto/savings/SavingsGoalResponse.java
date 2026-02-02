package com.gastos.dto.savings;

import com.gastos.model.SavingsGoalStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class SavingsGoalResponse {

    private String id;
    private String name;
    private String description;
    private BigDecimal targetAmount;
    private BigDecimal currentAmount;
    private String currency;
    private BigDecimal remainingAmount;
    private double percentageComplete;
    private LocalDate targetDate;
    private Long daysRemaining;
    private BigDecimal monthlyContributionNeeded;
    private String iconName;
    private String color;
    private SavingsGoalStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
