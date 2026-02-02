package com.gastos.dto.recurring;

import com.gastos.model.RecurringFrequency;
import com.gastos.model.TransactionType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecurringTransactionResponse {

    private String id;
    private TransactionType type;
    private BigDecimal amount;
    private String currency;
    private CategoryInfo category;
    private String description;
    private RecurringFrequency frequency;
    private Integer dayOfPeriod;
    private LocalDate startDate;
    private LocalDate endDate;
    private LocalDate lastProcessedDate;
    private LocalDate nextOccurrence;
    private boolean active;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CategoryInfo {
        private String id;
        private String name;
        private String icon;
        private String color;
    }
}
