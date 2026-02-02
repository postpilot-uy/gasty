package com.gastos.dto.budget;

import com.gastos.model.BudgetPeriodType;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class BudgetRequest {

    @NotBlank(message = "Category ID is required")
    private String categoryId;

    @NotNull(message = "Limit amount is required")
    @DecimalMin(value = "0.01", message = "Limit amount must be greater than 0")
    @Digits(integer = 10, fraction = 2, message = "Limit amount must have at most 2 decimal places")
    private BigDecimal limitAmount;

    @NotNull(message = "Period type is required")
    private BudgetPeriodType periodType;

    @Builder.Default
    private boolean alertEnabled = true;

    @Min(value = 1, message = "Alert threshold must be at least 1%")
    @Max(value = 100, message = "Alert threshold cannot exceed 100%")
    @Builder.Default
    private int alertThreshold = 80;

    @Size(min = 3, max = 3, message = "Currency code must be 3 characters")
    private String currency;  // Optional, defaults to user's baseCurrency
}
