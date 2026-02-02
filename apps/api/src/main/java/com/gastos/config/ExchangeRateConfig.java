package com.gastos.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "exchange-rate")
@Data
public class ExchangeRateConfig {

    private String apiKey;
    private String baseUrl = "https://v6.exchangerate-api.com/v6";
    private boolean enabled = true;
}
