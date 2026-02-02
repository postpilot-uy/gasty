package com.gastos.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.gastos.config.PayPalConfig;
import com.gastos.model.SubscriptionPlan;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class PayPalService {

    private final WebClient paypalWebClient;
    private final PayPalConfig payPalConfig;
    private final ObjectMapper objectMapper;

    private String cachedAccessToken;
    private long tokenExpiresAt;

    public String getAccessToken() {
        if (cachedAccessToken != null && System.currentTimeMillis() < tokenExpiresAt) {
            return cachedAccessToken;
        }

        String credentials = Base64.getEncoder().encodeToString(
                (payPalConfig.getClientId() + ":" + payPalConfig.getClientSecret())
                        .getBytes(StandardCharsets.UTF_8)
        );

        try {
            String response = paypalWebClient.post()
                    .uri("/v1/oauth2/token")
                    .header("Authorization", "Basic " + credentials)
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .bodyValue("grant_type=client_credentials")
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            JsonNode json = objectMapper.readTree(response);
            cachedAccessToken = json.get("access_token").asText();
            int expiresIn = json.get("expires_in").asInt();
            tokenExpiresAt = System.currentTimeMillis() + (expiresIn - 60) * 1000L;

            return cachedAccessToken;
        } catch (Exception e) {
            log.error("Failed to get PayPal access token", e);
            throw new RuntimeException("Failed to authenticate with PayPal", e);
        }
    }

    public PayPalSubscriptionResult createSubscription(SubscriptionPlan plan) {
        String planId = getPayPalPlanId(plan);
        if (planId == null || planId.isBlank()) {
            throw new IllegalArgumentException("PayPal plan ID not configured for: " + plan);
        }

        Map<String, Object> requestBody = Map.of(
                "plan_id", planId,
                "application_context", Map.of(
                        "return_url", payPalConfig.getReturnUrl(),
                        "cancel_url", payPalConfig.getCancelUrl(),
                        "brand_name", "Gastos",
                        "user_action", "SUBSCRIBE_NOW"
                )
        );

        try {
            String response = paypalWebClient.post()
                    .uri("/v1/billing/subscriptions")
                    .header("Authorization", "Bearer " + getAccessToken())
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            JsonNode json = objectMapper.readTree(response);
            String subscriptionId = json.get("id").asText();
            String approvalUrl = null;

            for (JsonNode link : json.get("links")) {
                if ("approve".equals(link.get("rel").asText())) {
                    approvalUrl = link.get("href").asText();
                    break;
                }
            }

            return new PayPalSubscriptionResult(subscriptionId, approvalUrl);
        } catch (Exception e) {
            log.error("Failed to create PayPal subscription", e);
            throw new RuntimeException("Failed to create subscription with PayPal", e);
        }
    }

    public JsonNode getSubscriptionDetails(String subscriptionId) {
        try {
            String response = paypalWebClient.get()
                    .uri("/v1/billing/subscriptions/" + subscriptionId)
                    .header("Authorization", "Bearer " + getAccessToken())
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            return objectMapper.readTree(response);
        } catch (Exception e) {
            log.error("Failed to get PayPal subscription details", e);
            throw new RuntimeException("Failed to get subscription details", e);
        }
    }

    public void cancelSubscription(String subscriptionId, String reason) {
        try {
            paypalWebClient.post()
                    .uri("/v1/billing/subscriptions/" + subscriptionId + "/cancel")
                    .header("Authorization", "Bearer " + getAccessToken())
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(Map.of("reason", reason))
                    .retrieve()
                    .bodyToMono(Void.class)
                    .block();

            log.info("Cancelled PayPal subscription: {}", subscriptionId);
        } catch (Exception e) {
            log.error("Failed to cancel PayPal subscription", e);
            throw new RuntimeException("Failed to cancel subscription with PayPal", e);
        }
    }

    public boolean verifyWebhookSignature(String webhookId, String transmissionId, String transmissionTime,
                                          String certUrl, String authAlgo, String transmissionSig, String webhookEvent) {
        try {
            Map<String, Object> requestBody = Map.of(
                    "webhook_id", webhookId,
                    "transmission_id", transmissionId,
                    "transmission_time", transmissionTime,
                    "cert_url", certUrl,
                    "auth_algo", authAlgo,
                    "transmission_sig", transmissionSig,
                    "webhook_event", objectMapper.readTree(webhookEvent)
            );

            String response = paypalWebClient.post()
                    .uri("/v1/notifications/verify-webhook-signature")
                    .header("Authorization", "Bearer " + getAccessToken())
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            JsonNode json = objectMapper.readTree(response);
            return "SUCCESS".equals(json.get("verification_status").asText());
        } catch (Exception e) {
            log.error("Failed to verify webhook signature", e);
            return false;
        }
    }

    private String getPayPalPlanId(SubscriptionPlan plan) {
        return switch (plan) {
            case PREMIUM_MONTHLY -> payPalConfig.getPlans().getPremiumMonthly();
            case PREMIUM_ANNUAL -> payPalConfig.getPlans().getPremiumAnnual();
            case PRO_MONTHLY -> payPalConfig.getPlans().getProMonthly();
            case PRO_ANNUAL -> payPalConfig.getPlans().getProAnnual();
        };
    }

    public record PayPalSubscriptionResult(String subscriptionId, String approvalUrl) {}
}
