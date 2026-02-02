package com.gastos.service;

import com.gastos.dto.currency.ConversionResponse;
import com.gastos.integration.ExchangeRateApiClient;
import com.gastos.model.ExchangeRate;
import com.gastos.repository.ExchangeRateRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class ExchangeRateService {

    private final ExchangeRateRepository exchangeRateRepository;
    private final ExchangeRateApiClient exchangeRateApiClient;

    private static final int RATE_SCALE = 8;
    private static final int AMOUNT_SCALE = 2;

    /**
     * Gets the exchange rate for a specific date.
     * Falls back to the most recent available rate if exact date not found.
     */
    @Transactional(readOnly = true)
    public Optional<BigDecimal> getRate(String from, String to, LocalDate date) {
        if (from.equals(to)) {
            return Optional.of(BigDecimal.ONE);
        }

        // Try exact date first
        Optional<ExchangeRate> exactRate = exchangeRateRepository
                .findByFromCurrencyAndToCurrencyAndRateDate(from, to, date);

        if (exactRate.isPresent()) {
            return Optional.of(exactRate.get().getRate());
        }

        // Fall back to most recent rate on or before the date
        return exchangeRateRepository.findMostRecentRate(from, to, date)
                .map(ExchangeRate::getRate);
    }

    /**
     * Gets the latest available exchange rate.
     */
    @Transactional(readOnly = true)
    public Optional<BigDecimal> getLatestRate(String from, String to) {
        if (from.equals(to)) {
            return Optional.of(BigDecimal.ONE);
        }

        return exchangeRateRepository.findLatestRate(from, to)
                .map(ExchangeRate::getRate);
    }

    /**
     * Converts an amount from one currency to another using the rate for a specific date.
     */
    @Transactional(readOnly = true)
    public ConversionResponse convert(BigDecimal amount, String from, String to, LocalDate date) {
        if (from.equals(to)) {
            return ConversionResponse.builder()
                    .originalAmount(amount)
                    .fromCurrency(from)
                    .convertedAmount(amount)
                    .toCurrency(to)
                    .rate(BigDecimal.ONE)
                    .rateDate(date)
                    .build();
        }

        Optional<BigDecimal> rateOpt = getRate(from, to, date);

        if (rateOpt.isEmpty()) {
            // Try to calculate via USD as intermediary
            rateOpt = calculateCrossRate(from, to, date);
        }

        if (rateOpt.isEmpty()) {
            log.warn("No exchange rate found for {} to {} on {}", from, to, date);
            return ConversionResponse.builder()
                    .originalAmount(amount)
                    .fromCurrency(from)
                    .convertedAmount(null)
                    .toCurrency(to)
                    .rate(null)
                    .rateDate(date)
                    .error("Exchange rate not available")
                    .build();
        }

        BigDecimal rate = rateOpt.get();
        BigDecimal convertedAmount = amount.multiply(rate).setScale(AMOUNT_SCALE, RoundingMode.HALF_UP);

        return ConversionResponse.builder()
                .originalAmount(amount)
                .fromCurrency(from)
                .convertedAmount(convertedAmount)
                .toCurrency(to)
                .rate(rate)
                .rateDate(date)
                .build();
    }

    /**
     * Calculates a cross rate via USD.
     * Example: MXN → BRL = (MXN → USD) × (USD → BRL)
     */
    private Optional<BigDecimal> calculateCrossRate(String from, String to, LocalDate date) {
        if ("USD".equals(from) || "USD".equals(to)) {
            return Optional.empty(); // Already tried direct USD conversion
        }

        Optional<BigDecimal> fromToUsd = getRate(from, "USD", date);
        Optional<BigDecimal> usdToTarget = getRate("USD", to, date);

        if (fromToUsd.isPresent() && usdToTarget.isPresent()) {
            BigDecimal crossRate = fromToUsd.get()
                    .multiply(usdToTarget.get())
                    .setScale(RATE_SCALE, RoundingMode.HALF_UP);
            return Optional.of(crossRate);
        }

        return Optional.empty();
    }

    /**
     * Scheduled task to refresh exchange rates every 6 hours.
     */
    @Scheduled(fixedRate = 6 * 60 * 60 * 1000, initialDelay = 60000)
    public void refreshExchangeRates() {
        log.info("Starting scheduled exchange rate refresh");
        exchangeRateApiClient.fetchAndStoreLatestRates();
        log.info("Completed scheduled exchange rate refresh");
    }

    /**
     * Manual trigger to fetch latest rates.
     */
    @Transactional
    public void fetchLatestRates() {
        exchangeRateApiClient.fetchAndStoreLatestRates();
    }
}
