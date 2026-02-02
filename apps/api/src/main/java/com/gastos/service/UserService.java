package com.gastos.service;

import com.gastos.dto.user.UserPreferencesRequest;
import com.gastos.dto.user.UserPreferencesResponse;
import com.gastos.exception.ResourceNotFoundException;
import com.gastos.model.User;
import com.gastos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final CurrencyService currencyService;

    @Transactional(readOnly = true)
    public UserPreferencesResponse getPreferences(UUID userId) {
        User user = findUserById(userId);

        return UserPreferencesResponse.builder()
                .baseCurrency(user.getBaseCurrency())
                .displayCurrency(user.getDisplayCurrency())
                .locale(user.getLocale())
                .build();
    }

    @Transactional
    public UserPreferencesResponse updatePreferences(UUID userId, UserPreferencesRequest request) {
        User user = findUserById(userId);

        if (request.getBaseCurrency() != null) {
            currencyService.validateCurrencyCode(request.getBaseCurrency().toUpperCase());
            user.setBaseCurrency(request.getBaseCurrency().toUpperCase());
        }

        if (request.getDisplayCurrency() != null) {
            if (request.getDisplayCurrency().isBlank()) {
                // Allow resetting to null (use baseCurrency)
                user.setDisplayCurrency(null);
            } else {
                currencyService.validateCurrencyCode(request.getDisplayCurrency().toUpperCase());
                user.setDisplayCurrency(request.getDisplayCurrency().toUpperCase());
            }
        }

        if (request.getLocale() != null) {
            user.setLocale(request.getLocale());
        }

        user = userRepository.save(user);

        return UserPreferencesResponse.builder()
                .baseCurrency(user.getBaseCurrency())
                .displayCurrency(user.getDisplayCurrency())
                .locale(user.getLocale())
                .build();
    }

    @Transactional(readOnly = true)
    public User getUserById(UUID userId) {
        return findUserById(userId);
    }

    private User findUserById(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }
}
