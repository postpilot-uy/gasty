package com.gastos.controller;

import com.gastos.dto.recurring.RecurringTransactionRequest;
import com.gastos.dto.recurring.RecurringTransactionResponse;
import com.gastos.security.UserPrincipal;
import com.gastos.service.RecurringTransactionService;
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
@RequestMapping("/api/recurring-transactions")
@RequiredArgsConstructor
@Tag(name = "Recurring Transactions", description = "Recurring transaction management endpoints")
public class RecurringTransactionController {

    private final RecurringTransactionService recurringTransactionService;

    @GetMapping
    @Operation(summary = "List recurring transactions")
    public ResponseEntity<List<RecurringTransactionResponse>> getRecurringTransactions(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) Boolean active
    ) {
        return ResponseEntity.ok(recurringTransactionService.getRecurringTransactions(principal.getId(), active));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get recurring transaction by ID")
    public ResponseEntity<RecurringTransactionResponse> getRecurringTransaction(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ResponseEntity.ok(recurringTransactionService.getRecurringTransaction(principal.getId(), id));
    }

    @PostMapping
    @Operation(summary = "Create a new recurring transaction")
    public ResponseEntity<RecurringTransactionResponse> createRecurringTransaction(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody RecurringTransactionRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(recurringTransactionService.createRecurringTransaction(principal.getId(), request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a recurring transaction")
    public ResponseEntity<RecurringTransactionResponse> updateRecurringTransaction(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody RecurringTransactionRequest request
    ) {
        return ResponseEntity.ok(recurringTransactionService.updateRecurringTransaction(principal.getId(), id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a recurring transaction")
    public ResponseEntity<Void> deleteRecurringTransaction(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        recurringTransactionService.deleteRecurringTransaction(principal.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/skip")
    @Operation(summary = "Skip the next occurrence of a recurring transaction")
    public ResponseEntity<RecurringTransactionResponse> skipNext(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ResponseEntity.ok(recurringTransactionService.skipNext(principal.getId(), id));
    }

    @PatchMapping("/{id}/toggle")
    @Operation(summary = "Toggle active status of a recurring transaction")
    public ResponseEntity<RecurringTransactionResponse> toggleActive(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @RequestParam boolean active
    ) {
        return ResponseEntity.ok(recurringTransactionService.toggleActive(principal.getId(), id, active));
    }
}
