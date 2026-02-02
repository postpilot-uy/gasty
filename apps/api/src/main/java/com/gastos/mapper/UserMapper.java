package com.gastos.mapper;

import com.gastos.dto.auth.AuthResponse;
import com.gastos.model.User;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    public AuthResponse.UserDto toUserDto(User user) {
        if (user == null) {
            return null;
        }

        return AuthResponse.UserDto.builder()
                .id(user.getId().toString())
                .email(user.getEmail())
                .name(user.getName())
                .avatarUrl(user.getAvatarUrl())
                .subscriptionTier(user.getSubscriptionTier().name())
                .baseCurrency(user.getBaseCurrency())
                .displayCurrency(user.getDisplayCurrency())
                .locale(user.getLocale())
                .build();
    }
}
