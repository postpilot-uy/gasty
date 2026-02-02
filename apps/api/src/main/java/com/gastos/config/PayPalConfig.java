package com.gastos.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
@ConfigurationProperties(prefix = "paypal")
@Data
public class PayPalConfig {

    private String clientId;
    private String clientSecret;
    private String mode;
    private String webhookId;
    private String returnUrl;
    private String cancelUrl;
    private Plans plans = new Plans();

    @Data
    public static class Plans {
        private String premiumMonthly;
        private String premiumAnnual;
        private String proMonthly;
        private String proAnnual;
    }

    public String getBaseUrl() {
        return "sandbox".equalsIgnoreCase(mode)
                ? "https://api-m.sandbox.paypal.com"
                : "https://api-m.paypal.com";
    }

    @Bean
    public WebClient paypalWebClient() {
        return WebClient.builder()
                .baseUrl(getBaseUrl())
                .build();
    }
}
