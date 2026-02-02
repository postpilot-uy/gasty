package com.gastos.integration;

import com.gastos.config.ExchangeRateConfig;
import com.gastos.model.ExchangeRate;
import com.gastos.repository.CurrencyRepository;
import com.gastos.repository.ExchangeRateRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
@Slf4j
public class ExchangeRateApiClient {

    private final WebClient exchangeRateWebClient;
    private final ExchangeRateConfig config;
    private final ExchangeRateRepository exchangeRateRepository;
    private final CurrencyRepository currencyRepository;

    private static final String SOURCE = "exchangerate-api";

    /**
     * Fetches latest exchange rates from the API and stores them.
     * Uses USD as the base currency since most free APIs use USD.
     *
     * @return List of newly stored exchange rates
     */
    public List<ExchangeRate> fetchAndStoreLatestRates() {
        if (!config.isEnabled() || config.getApiKey() == null || config.getApiKey().isBlank()) {
            log.warn("Exchange rate API is disabled or API key not configured");
            return Collections.emptyList();
        }

        try {
            // Fetch rates with USD as base
            ExchangeRateResponse response = exchangeRateWebClient
                    .get()
                    .uri("/{apiKey}/latest/USD", config.getApiKey())
                    .retrieve()
                    .bodyToMono(ExchangeRateResponse.class)
                    .block();

            if (response == null || !"success".equals(response.result)) {
                log.error("Failed to fetch exchange rates: {}",
                    response != null ? response.result : "null response");
                return Collections.emptyList();
            }

            LocalDate rateDate = LocalDate.now();

            // Get list of active currencies we support
            var activeCurrencies = currencyRepository.findByIsActiveTrue()
                    .stream()
                    .map(c -> c.getCode())
                    .collect(Collectors.toSet());

            // Store USD → each currency rate
            List<ExchangeRate> rates = response.conversionRates.entrySet().stream()
                    .filter(entry -> activeCurrencies.contains(entry.getKey()))
                    .filter(entry -> !"USD".equals(entry.getKey())) // Skip USD→USD
                    .map(entry -> createOrUpdateRate("USD", entry.getKey(), entry.getValue(), rateDate))
                    .collect(Collectors.toList());

            // Also store reverse rates (each currency → USD)
            List<ExchangeRate> reverseRates = response.conversionRates.entrySet().stream()
                    .filter(entry -> activeCurrencies.contains(entry.getKey()))
                    .filter(entry -> !"USD".equals(entry.getKey()))
                    .filter(entry -> entry.getValue().compareTo(BigDecimal.ZERO) > 0)
                    .map(entry -> {
                        BigDecimal reverseRate = BigDecimal.ONE.divide(
                            entry.getValue(), 8, java.math.RoundingMode.HALF_UP);
                        return createOrUpdateRate(entry.getKey(), "USD", reverseRate, rateDate);
                    })
                    .collect(Collectors.toList());

            rates.addAll(reverseRates);

            log.info("Successfully fetched and stored {} exchange rates", rates.size());
            return rates;

        } catch (Exception e) {
            log.error("Error fetching exchange rates", e);
            return Collections.emptyList();
        }
    }

    private ExchangeRate createOrUpdateRate(String from, String to, BigDecimal rate, LocalDate date) {
        // Check if rate already exists for this date
        var existing = exchangeRateRepository.findByFromCurrencyAndToCurrencyAndRateDate(from, to, date);

        if (existing.isPresent()) {
            ExchangeRate existingRate = existing.get();
            existingRate.setRate(rate);
            return exchangeRateRepository.save(existingRate);
        }

        ExchangeRate newRate = ExchangeRate.builder()
                .fromCurrency(from)
                .toCurrency(to)
                .rate(rate)
                .rateDate(date)
                .source(SOURCE)
                .build();

        return exchangeRateRepository.save(newRate);
    }

    /**
     * Response DTO for ExchangeRate-API
     */
    private static class ExchangeRateResponse {
        public String result;
        public String base_code;
        public Map<String, BigDecimal> conversionRates;

        // Jackson needs this for snake_case mapping
        public void setConversion_rates(Map<String, BigDecimal> rates) {
            this.conversionRates = rates;
        }
    }
}
