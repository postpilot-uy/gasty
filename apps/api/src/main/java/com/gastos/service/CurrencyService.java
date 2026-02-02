package com.gastos.service;

import com.gastos.dto.currency.CurrencyResponse;
import com.gastos.exception.ResourceNotFoundException;
import com.gastos.model.Currency;
import com.gastos.repository.CurrencyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CurrencyService {

    private final CurrencyRepository currencyRepository;

    @Transactional(readOnly = true)
    public List<CurrencyResponse> getActiveCurrencies() {
        return currencyRepository.findByIsActiveTrue()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CurrencyResponse> getAllCurrencies() {
        return currencyRepository.findAll()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CurrencyResponse getCurrency(String code) {
        Currency currency = findCurrencyByCode(code);
        return toResponse(currency);
    }

    @Transactional(readOnly = true)
    public boolean isValidCurrency(String code) {
        return currencyRepository.existsByCode(code);
    }

    public void validateCurrencyCode(String code) {
        if (!isValidCurrency(code)) {
            throw new ResourceNotFoundException("Currency", "code", code);
        }
    }

    private Currency findCurrencyByCode(String code) {
        return currencyRepository.findById(code)
                .orElseThrow(() -> new ResourceNotFoundException("Currency", "code", code));
    }

    private CurrencyResponse toResponse(Currency currency) {
        return CurrencyResponse.builder()
                .code(currency.getCode())
                .name(currency.getName())
                .symbol(currency.getSymbol())
                .decimalPlaces(currency.getDecimalPlaces())
                .isActive(currency.isActive())
                .build();
    }
}
