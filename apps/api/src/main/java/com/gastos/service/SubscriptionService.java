package com.gastos.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.gastos.dto.subscription.CreateSubscriptionResponse;
import com.gastos.dto.subscription.SubscriptionPlanResponse;
import com.gastos.dto.subscription.SubscriptionResponse;
import com.gastos.exception.BusinessException;
import com.gastos.exception.ResourceNotFoundException;
import com.gastos.mapper.SubscriptionMapper;
import com.gastos.model.*;
import com.gastos.repository.SubscriptionRepository;
import com.gastos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class SubscriptionService {

    private final SubscriptionRepository subscriptionRepository;
    private final UserRepository userRepository;
    private final PayPalService payPalService;
    private final SubscriptionMapper subscriptionMapper;

    public List<SubscriptionPlanResponse> getAvailablePlans() {
        return SubscriptionPlanResponse.getAllPlans();
    }

    @Transactional
    public CreateSubscriptionResponse createSubscription(UUID userId, SubscriptionPlan plan) {
        User user = findUserById(userId);

        validateNoActiveSubscription(user);

        PayPalService.PayPalSubscriptionResult result = payPalService.createSubscription(plan);

        Subscription subscription = Subscription.builder()
                .user(user)
                .paypalSubscriptionId(result.subscriptionId())
                .plan(plan)
                .status(SubscriptionStatus.PENDING)
                .build();

        subscription = subscriptionRepository.save(subscription);

        log.info("Created pending subscription {} for user {}", subscription.getId(), userId);

        return CreateSubscriptionResponse.builder()
                .subscriptionId(subscription.getId().toString())
                .approvalUrl(result.approvalUrl())
                .build();
    }

    @Transactional
    public SubscriptionResponse activateSubscription(String paypalSubscriptionId) {
        Subscription subscription = findByPaypalSubscriptionId(paypalSubscriptionId);

        if (subscription.getStatus() != SubscriptionStatus.PENDING) {
            log.warn("Attempted to activate non-pending subscription: {}", subscription.getId());
            return subscriptionMapper.toResponse(subscription);
        }

        JsonNode details = payPalService.getSubscriptionDetails(paypalSubscriptionId);
        String status = details.get("status").asText();

        if ("ACTIVE".equals(status)) {
            activateSubscriptionInternal(subscription);
        }

        return subscriptionMapper.toResponse(subscription);
    }

    @Transactional(readOnly = true)
    public SubscriptionResponse getCurrentSubscription(UUID userId) {
        User user = findUserById(userId);
        Subscription subscription = user.getActiveSubscription();

        if (subscription == null) {
            return null;
        }

        return subscriptionMapper.toResponse(subscription);
    }

    @Transactional
    public void cancelSubscription(UUID userId) {
        User user = findUserById(userId);
        Subscription subscription = user.getActiveSubscription();

        if (subscription == null || !subscription.isActive()) {
            throw new BusinessException("No active subscription to cancel", "NO_ACTIVE_SUBSCRIPTION");
        }

        payPalService.cancelSubscription(subscription.getPaypalSubscriptionId(), "User requested cancellation");

        subscription.setStatus(SubscriptionStatus.CANCELLED);
        subscription.setCancelledAt(LocalDateTime.now());
        subscriptionRepository.save(subscription);

        log.info("Cancelled subscription {} for user {}", subscription.getId(), userId);
    }

    @Transactional
    public void handleWebhookEvent(String eventType, JsonNode resource) {
        String paypalSubscriptionId = extractPaypalSubscriptionId(resource);

        if (paypalSubscriptionId == null) {
            log.warn("No subscription ID found in webhook event: {}", eventType);
            return;
        }

        Subscription subscription = subscriptionRepository.findByPaypalSubscriptionId(paypalSubscriptionId)
                .orElse(null);

        if (subscription == null) {
            log.warn("Subscription not found for PayPal ID: {}", paypalSubscriptionId);
            return;
        }

        processWebhookEvent(eventType, subscription);
    }

    private void activateSubscriptionInternal(Subscription subscription) {
        subscription.setStatus(SubscriptionStatus.ACTIVE);
        subscription.setStartDate(LocalDateTime.now());
        subscription.setEndDate(calculateEndDate(subscription.getPlan()));

        User user = subscription.getUser();
        user.setSubscriptionTier(subscription.getPlan().getTier());
        user.setActiveSubscription(subscription);

        userRepository.save(user);
        subscriptionRepository.save(subscription);

        log.info("Activated subscription {} for user {}", subscription.getId(), user.getId());
    }

    private LocalDateTime calculateEndDate(SubscriptionPlan plan) {
        return plan.isAnnual()
                ? LocalDateTime.now().plusYears(1)
                : LocalDateTime.now().plusMonths(1);
    }

    private String extractPaypalSubscriptionId(JsonNode resource) {
        if (resource.has("id")) {
            return resource.get("id").asText();
        }
        if (resource.has("billing_agreement_id")) {
            return resource.get("billing_agreement_id").asText();
        }
        return null;
    }

    private void processWebhookEvent(String eventType, Subscription subscription) {
        switch (eventType) {
            case "BILLING.SUBSCRIPTION.ACTIVATED" -> {
                if (subscription.getStatus() == SubscriptionStatus.PENDING) {
                    activateSubscriptionInternal(subscription);
                }
            }
            case "BILLING.SUBSCRIPTION.CANCELLED" -> handleCancellation(subscription);
            case "BILLING.SUBSCRIPTION.EXPIRED", "BILLING.SUBSCRIPTION.SUSPENDED" -> handleExpiration(subscription);
            case "PAYMENT.SALE.COMPLETED" -> extendSubscription(subscription);
            default -> log.debug("Unhandled webhook event type: {}", eventType);
        }
    }

    private void handleCancellation(Subscription subscription) {
        subscription.setStatus(SubscriptionStatus.CANCELLED);
        subscription.setCancelledAt(LocalDateTime.now());
        subscriptionRepository.save(subscription);
        log.info("Subscription {} cancelled via webhook", subscription.getId());
    }

    private void handleExpiration(Subscription subscription) {
        subscription.setStatus(SubscriptionStatus.EXPIRED);

        User user = subscription.getUser();
        user.setSubscriptionTier(SubscriptionTier.FREE);
        user.setActiveSubscription(null);

        userRepository.save(user);
        subscriptionRepository.save(subscription);

        log.info("Subscription {} expired/suspended, user {} reverted to FREE", subscription.getId(), user.getId());
    }

    private void extendSubscription(Subscription subscription) {
        LocalDateTime newEndDate = subscription.getPlan().isAnnual()
                ? subscription.getEndDate().plusYears(1)
                : subscription.getEndDate().plusMonths(1);

        subscription.setEndDate(newEndDate);
        subscriptionRepository.save(subscription);

        log.info("Extended subscription {} after payment", subscription.getId());
    }

    private User findUserById(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }

    private Subscription findByPaypalSubscriptionId(String paypalSubscriptionId) {
        return subscriptionRepository.findByPaypalSubscriptionId(paypalSubscriptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Subscription", "paypalSubscriptionId", paypalSubscriptionId));
    }

    private void validateNoActiveSubscription(User user) {
        if (user.getActiveSubscription() != null && user.getActiveSubscription().isActive()) {
            throw new BusinessException(
                    "User already has an active subscription",
                    HttpStatus.CONFLICT,
                    "ACTIVE_SUBSCRIPTION_EXISTS"
            );
        }
    }
}
