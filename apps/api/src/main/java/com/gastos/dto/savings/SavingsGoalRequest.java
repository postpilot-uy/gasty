package com.gastos.dto.savings;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class SavingsGoalRequest {

    @NotBlank(message = "Goal name is required")
    @Size(max = 100, message = "Name must be at most 100 characters")
    private String name;

    @Size(max = 500, message = "Description must be at most 500 characters")
    private String description;

    @NotNull(message = "Target amount is required")
    @DecimalMin(value = "0.01", message = "Target amount must be greater than 0")
    @Digits(integer = 10, fraction = 2, message = "Target amount must have at most 2 decimal places")
    private BigDecimal targetAmount;

    @FutureOrPresent(message = "Target date cannot be in the past")
    private LocalDate targetDate;

    private String iconName;

    private String color;

    @Size(min = 3, max = 3, message = "Currency code must be 3 characters")
    private String currency;  // Optional, defaults to user's baseCurrency
}
