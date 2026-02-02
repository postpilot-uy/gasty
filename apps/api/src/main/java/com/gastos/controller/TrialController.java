package com.gastos.controller;

import com.gastos.dto.usage.TrialStatusResponse;
import com.gastos.security.UserPrincipal;
import com.gastos.service.TrialService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/trial")
@RequiredArgsConstructor
@Tag(name = "Trial", description = "Trial management endpoints")
public class TrialController {

    private final TrialService trialService;

    @PostMapping("/start")
    @Operation(summary = "Start a 14-day Premium trial")
    public ResponseEntity<TrialStatusResponse> startTrial(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        TrialStatusResponse response = trialService.startTrial(principal.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/status")
    @Operation(summary = "Get current trial status")
    public ResponseEntity<TrialStatusResponse> getTrialStatus(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(trialService.getTrialStatus(principal.getId()));
    }
}
