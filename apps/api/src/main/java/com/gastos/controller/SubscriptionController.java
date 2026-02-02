package com.gastos.controller;

import com.gastos.dto.subscription.CreateSubscriptionRequest;
import com.gastos.dto.subscription.CreateSubscriptionResponse;
import com.gastos.dto.subscription.SubscriptionPlanResponse;
import com.gastos.dto.subscription.SubscriptionResponse;
import com.gastos.security.UserPrincipal;
import com.gastos.service.SubscriptionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/subscriptions")
@RequiredArgsConstructor
@Tag(name = "Subscriptions", description = "Subscription management endpoints")
public class SubscriptionController {

    private final SubscriptionService subscriptionService;

    @GetMapping("/plans")
    @Operation(summary = "Get available subscription plans")
    public ResponseEntity<List<SubscriptionPlanResponse>> getPlans() {
        return ResponseEntity.ok(subscriptionService.getAvailablePlans());
    }

    @PostMapping("/create")
    @Operation(summary = "Create a new subscription and get PayPal approval URL")
    public ResponseEntity<CreateSubscriptionResponse> createSubscription(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateSubscriptionRequest request
    ) {
        CreateSubscriptionResponse response = subscriptionService.createSubscription(
                principal.getId(),
                request.getPlan()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/activate")
    @Operation(summary = "Activate subscription after PayPal approval")
    public ResponseEntity<SubscriptionResponse> activateSubscription(
            @RequestParam String subscriptionId
    ) {
        return ResponseEntity.ok(subscriptionService.activateSubscription(subscriptionId));
    }

    @GetMapping("/current")
    @Operation(summary = "Get current user's subscription")
    public ResponseEntity<SubscriptionResponse> getCurrentSubscription(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        SubscriptionResponse subscription = subscriptionService.getCurrentSubscription(principal.getId());
        if (subscription == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(subscription);
    }

    @PostMapping("/cancel")
    @Operation(summary = "Cancel current subscription")
    public ResponseEntity<Void> cancelSubscription(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        subscriptionService.cancelSubscription(principal.getId());
        return ResponseEntity.noContent().build();
    }
}
