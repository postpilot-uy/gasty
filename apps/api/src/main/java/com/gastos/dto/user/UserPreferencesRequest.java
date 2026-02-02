package com.gastos.dto.user;

import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserPreferencesRequest {

    @Size(min = 3, max = 3, message = "Currency code must be 3 characters")
    private String baseCurrency;

    @Size(min = 3, max = 3, message = "Currency code must be 3 characters")
    private String displayCurrency;  // Can be null to reset to baseCurrency

    @Size(max = 10, message = "Locale must be at most 10 characters")
    private String locale;
}
