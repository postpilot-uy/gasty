package com.gastos.service;

import com.gastos.config.TierLimits;
import com.gastos.dto.usage.TrialStatusResponse;
import com.gastos.exception.BusinessException;
import com.gastos.exception.ResourceNotFoundException;
import com.gastos.model.SubscriptionTier;
import com.gastos.model.User;
import com.gastos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class TrialService {

    private final UserRepository userRepository;

    /**
     * Start a 14-day trial for a user.
     * Trial gives PREMIUM tier access.
     */
    @Transactional
    public TrialStatusResponse startTrial(UUID userId) {
        User user = findUserById(userId);

        if (user.isTrialUsed()) {
            throw new BusinessException(
                    "Trial has already been used",
                    HttpStatus.CONFLICT,
                    "TRIAL_ALREADY_USED"
            );
        }

        if (user.getActiveSubscription() != null && user.getActiveSubscription().isActive()) {
            throw new BusinessException(
                    "Cannot start trial with active subscription",
                    HttpStatus.CONFLICT,
                    "ACTIVE_SUBSCRIPTION_EXISTS"
            );
        }

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime trialEnd = now.plusDays(TierLimits.TRIAL_DURATION_DAYS);

        user.setTrialStartedAt(now);
        user.setTrialEndsAt(trialEnd);
        user.setTrialUsed(true);
        user.setSubscriptionTier(TierLimits.TRIAL_TIER);

        userRepository.save(user);

        log.info("Started trial for user {} until {}", userId, trialEnd);

        return buildTrialStatus(user);
    }

    /**
     * Get current trial status for a user
     */
    @Transactional(readOnly = true)
    public TrialStatusResponse getTrialStatus(UUID userId) {
        User user = findUserById(userId);
        return buildTrialStatus(user);
    }

    /**
     * Check if user is currently in active trial
     */
    public boolean isTrialActive(User user) {
        if (user.getTrialEndsAt() == null) {
            return false;
        }
        return user.getTrialEndsAt().isAfter(LocalDateTime.now());
    }

    /**
     * Get the effective tier (considering trial)
     */
    public SubscriptionTier getEffectiveTier(User user) {
        // If user has active subscription, use subscription tier
        if (user.getActiveSubscription() != null && user.getActiveSubscription().isActive()) {
            return user.getSubscriptionTier();
        }

        // If user is in active trial, return trial tier
        if (isTrialActive(user)) {
            return TierLimits.TRIAL_TIER;
        }

        // Otherwise return actual tier (likely FREE)
        return user.getSubscriptionTier();
    }

    /**
     * Expire a user's trial and revert to FREE tier
     */
    @Transactional
    public void expireTrial(User user) {
        if (!isTrialActive(user)) {
            return;
        }

        // Only revert if no active subscription
        if (user.getActiveSubscription() == null || !user.getActiveSubscription().isActive()) {
            user.setSubscriptionTier(SubscriptionTier.FREE);
            userRepository.save(user);
            log.info("Trial expired for user {}, reverted to FREE tier", user.getId());
        }
    }

    private TrialStatusResponse buildTrialStatus(User user) {
        boolean active = isTrialActive(user);
        boolean available = !user.isTrialUsed();
        boolean expired = user.isTrialUsed() && !active;
        int daysRemaining = 0;

        if (active && user.getTrialEndsAt() != null) {
            daysRemaining = (int) ChronoUnit.DAYS.between(LocalDateTime.now(), user.getTrialEndsAt());
            if (daysRemaining < 0) daysRemaining = 0;
        }

        return TrialStatusResponse.builder()
                .active(active)
                .available(available)
                .expired(expired)
                .daysRemaining(daysRemaining)
                .startedAt(user.getTrialStartedAt())
                .endsAt(user.getTrialEndsAt())
                .trialTier(TierLimits.TRIAL_TIER.name())
                .build();
    }

    private User findUserById(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }
}
