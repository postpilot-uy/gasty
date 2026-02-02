package com.gastos.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.gastos.config.PayPalConfig;
import com.gastos.service.PayPalService;
import com.gastos.service.SubscriptionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/webhooks")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Webhooks", description = "External webhook handlers")
public class WebhookController {

    private final PayPalService payPalService;
    private final SubscriptionService subscriptionService;
    private final PayPalConfig payPalConfig;
    private final ObjectMapper objectMapper;

    @PostMapping("/paypal")
    @Operation(summary = "Handle PayPal webhook events")
    public ResponseEntity<Void> handlePayPalWebhook(
            @RequestBody String payload,
            @RequestHeader(value = "PayPal-Transmission-Id", required = false) String transmissionId,
            @RequestHeader(value = "PayPal-Transmission-Time", required = false) String transmissionTime,
            @RequestHeader(value = "PayPal-Cert-Url", required = false) String certUrl,
            @RequestHeader(value = "PayPal-Auth-Algo", required = false) String authAlgo,
            @RequestHeader(value = "PayPal-Transmission-Sig", required = false) String transmissionSig
    ) {
        try {
            // Verify webhook signature in production
            if (payPalConfig.getWebhookId() != null && !payPalConfig.getWebhookId().isBlank()) {
                boolean verified = payPalService.verifyWebhookSignature(
                        payPalConfig.getWebhookId(),
                        transmissionId,
                        transmissionTime,
                        certUrl,
                        authAlgo,
                        transmissionSig,
                        payload
                );

                if (!verified) {
                    log.warn("PayPal webhook signature verification failed");
                    return ResponseEntity.badRequest().build();
                }
            }

            JsonNode event = objectMapper.readTree(payload);
            String eventType = event.get("event_type").asText();
            JsonNode resource = event.get("resource");

            log.info("Received PayPal webhook: {}", eventType);

            subscriptionService.handleWebhookEvent(eventType, resource);

            return ResponseEntity.ok().build();
        } catch (Exception e) {
            log.error("Error processing PayPal webhook", e);
            return ResponseEntity.internalServerError().build();
        }
    }
}
