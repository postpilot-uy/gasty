package com.gastos.dto.transaction;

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
@AllArgsConstructor
@NoArgsConstructor
public class TransactionResponse {

    private String id;
    private TransactionType type;
    private BigDecimal amount;
    private String currency;
    private BigDecimal baseCurrencyAmount;
    private BigDecimal exchangeRateUsed;
    private CategoryDto category;
    private LocalDate date;
    private String description;
    private String receiptUrl;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Data
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class CategoryDto {
        private String id;
        private String name;
        private String icon;
        private String color;
    }
}
