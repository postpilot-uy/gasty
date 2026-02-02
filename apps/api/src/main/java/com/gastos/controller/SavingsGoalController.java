package com.gastos.controller;

import com.gastos.dto.savings.SavingsContributionRequest;
import com.gastos.dto.savings.SavingsGoalRequest;
import com.gastos.dto.savings.SavingsGoalResponse;
import com.gastos.model.SavingsGoalStatus;
import com.gastos.security.UserPrincipal;
import com.gastos.service.SavingsGoalService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/savings-goals")
@RequiredArgsConstructor
@Tag(name = "Savings Goals", description = "Savings goal management endpoints (Premium feature)")
public class SavingsGoalController {

    private final SavingsGoalService savingsGoalService;

    @GetMapping
    @Operation(summary = "List all savings goals for the user")
    public ResponseEntity<List<SavingsGoalResponse>> getGoals(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) SavingsGoalStatus status
    ) {
        return ResponseEntity.ok(savingsGoalService.getGoals(principal.getId(), status));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get savings goal by ID")
    public ResponseEntity<SavingsGoalResponse> getGoal(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ResponseEntity.ok(savingsGoalService.getGoal(principal.getId(), id));
    }

    @PostMapping
    @Operation(summary = "Create a new savings goal")
    public ResponseEntity<SavingsGoalResponse> createGoal(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody SavingsGoalRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(savingsGoalService.createGoal(principal.getId(), request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a savings goal")
    public ResponseEntity<SavingsGoalResponse> updateGoal(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody SavingsGoalRequest request
    ) {
        return ResponseEntity.ok(savingsGoalService.updateGoal(principal.getId(), id, request));
    }

    @PostMapping("/{id}/contribute")
    @Operation(summary = "Add a contribution to a savings goal")
    public ResponseEntity<SavingsGoalResponse> addContribution(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody SavingsContributionRequest request
    ) {
        return ResponseEntity.ok(savingsGoalService.addContribution(principal.getId(), id, request));
    }

    @PostMapping("/{id}/withdraw")
    @Operation(summary = "Withdraw from a savings goal")
    public ResponseEntity<SavingsGoalResponse> withdrawContribution(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody SavingsContributionRequest request
    ) {
        return ResponseEntity.ok(savingsGoalService.withdrawContribution(principal.getId(), id, request));
    }

    @PostMapping("/{id}/cancel")
    @Operation(summary = "Cancel a savings goal")
    public ResponseEntity<Void> cancelGoal(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        savingsGoalService.cancelGoal(principal.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a savings goal")
    public ResponseEntity<Void> deleteGoal(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        savingsGoalService.deleteGoal(principal.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
