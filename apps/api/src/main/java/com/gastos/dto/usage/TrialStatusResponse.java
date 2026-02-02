package com.gastos.dto.usage;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class TrialStatusResponse {

    private boolean active;
    private boolean available;    // true if user hasn't used trial yet
    private boolean expired;
    private int daysRemaining;
    private LocalDateTime startedAt;
    private LocalDateTime endsAt;
    private String trialTier;     // The tier granted during trial (PREMIUM)
}
