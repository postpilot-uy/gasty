package com.gastos.controller;

import com.gastos.dto.user.UserPreferencesRequest;
import com.gastos.dto.user.UserPreferencesResponse;
import com.gastos.security.UserPrincipal;
import com.gastos.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "Users", description = "User profile and preferences endpoints")
public class UserController {

    private final UserService userService;

    @GetMapping("/me/preferences")
    @Operation(summary = "Get current user's preferences")
    public ResponseEntity<UserPreferencesResponse> getPreferences(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(userService.getPreferences(principal.getId()));
    }

    @PutMapping("/me/preferences")
    @Operation(summary = "Update current user's preferences")
    public ResponseEntity<UserPreferencesResponse> updatePreferences(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UserPreferencesRequest request
    ) {
        return ResponseEntity.ok(userService.updatePreferences(principal.getId(), request));
    }
}
