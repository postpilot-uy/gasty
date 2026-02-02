package com.gastos.controller;

import com.gastos.dto.usage.TierLimitsResponse;
import com.gastos.dto.usage.UsageSummaryResponse;
import com.gastos.security.UserPrincipal;
import com.gastos.service.UsageLimitService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/usage")
@RequiredArgsConstructor
@Tag(name = "Usage", description = "Usage tracking and limits endpoints")
public class UsageController {

    private final UsageLimitService usageLimitService;

    @GetMapping
    @Operation(summary = "Get current usage summary")
    public ResponseEntity<UsageSummaryResponse> getUsageSummary(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(usageLimitService.getUsageSummary(principal.getId()));
    }

    @GetMapping("/limits")
    @Operation(summary = "Get limits for current tier")
    public ResponseEntity<TierLimitsResponse> getTierLimits(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(usageLimitService.getTierLimits(principal.getId()));
    }
}
