package com.gastos.controller;

import com.gastos.dto.currency.ConversionResponse;
import com.gastos.dto.currency.CurrencyResponse;
import com.gastos.service.CurrencyService;
import com.gastos.service.ExchangeRateService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Currencies", description = "Currency and exchange rate endpoints")
public class CurrencyController {

    private final CurrencyService currencyService;
    private final ExchangeRateService exchangeRateService;

    @GetMapping("/currencies")
    @Operation(summary = "List all active currencies")
    public ResponseEntity<List<CurrencyResponse>> getCurrencies() {
        return ResponseEntity.ok(currencyService.getActiveCurrencies());
    }

    @GetMapping("/currencies/{code}")
    @Operation(summary = "Get currency by code")
    public ResponseEntity<CurrencyResponse> getCurrency(@PathVariable String code) {
        return ResponseEntity.ok(currencyService.getCurrency(code.toUpperCase()));
    }

    @GetMapping("/exchange-rates/convert")
    @Operation(summary = "Convert amount between currencies")
    public ResponseEntity<ConversionResponse> convert(
            @RequestParam String from,
            @RequestParam String to,
            @RequestParam BigDecimal amount,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        // Default to today if no date provided
        LocalDate conversionDate = date != null ? date : LocalDate.now();

        return ResponseEntity.ok(exchangeRateService.convert(
                amount,
                from.toUpperCase(),
                to.toUpperCase(),
                conversionDate
        ));
    }

    @GetMapping("/exchange-rates/rate")
    @Operation(summary = "Get exchange rate between currencies")
    public ResponseEntity<ConversionResponse> getRate(
            @RequestParam String from,
            @RequestParam String to,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        LocalDate rateDate = date != null ? date : LocalDate.now();

        // Use convert with amount=1 to get the rate
        return ResponseEntity.ok(exchangeRateService.convert(
                BigDecimal.ONE,
                from.toUpperCase(),
                to.toUpperCase(),
                rateDate
        ));
    }
}
