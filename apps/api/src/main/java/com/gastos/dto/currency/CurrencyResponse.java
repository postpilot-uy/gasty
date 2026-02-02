package com.gastos.dto.currency;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CurrencyResponse {

    private String code;
    private String name;
    private String symbol;
    private int decimalPlaces;
    private boolean isActive;
}
