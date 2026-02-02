package com.gastos.dto.recurring;

import com.gastos.model.RecurringFrequency;
import com.gastos.model.TransactionType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecurringTransactionRequest {

    @NotNull(message = "Transaction type is required")
    private TransactionType type;

    @NotNull(message = "Amount is required")
    @Positive(message = "Amount must be positive")
    private BigDecimal amount;

    private String currency;

    private String categoryId;

    private String description;

    @NotNull(message = "Frequency is required")
    private RecurringFrequency frequency;

    // For WEEKLY: 1-7 (Monday-Sunday), for MONTHLY: 1-31, for YEARLY: 1-366
    private Integer dayOfPeriod;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    private LocalDate endDate;
}
