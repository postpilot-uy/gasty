package com.gastos;

import com.gastos.config.ExchangeRateConfig;
import com.gastos.config.PayPalConfig;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableConfigurationProperties({PayPalConfig.class, ExchangeRateConfig.class})
@EnableScheduling
public class GastosApplication {

    public static void main(String[] args) {
        SpringApplication.run(GastosApplication.class, args);
    }
}
