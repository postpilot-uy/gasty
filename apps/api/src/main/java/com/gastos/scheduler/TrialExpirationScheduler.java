package com.gastos.scheduler;

import com.gastos.model.SubscriptionTier;
import com.gastos.model.User;
import com.gastos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Scheduled job to expire trials and revert users to FREE tier.
 * Runs every hour to check for expired trials.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class TrialExpirationScheduler {

    private final UserRepository userRepository;

    /**
     * Check for expired trials every hour.
     * Reverts users with expired trials to FREE tier.
     */
    @Scheduled(fixedRate = 3600000) // Every hour
    @Transactional
    public void expireTrials() {
        log.debug("Running trial expiration check...");

        LocalDateTime now = LocalDateTime.now();
        List<User> expiredTrialUsers = userRepository.findUsersWithExpiredTrials(now);

        if (expiredTrialUsers.isEmpty()) {
            log.debug("No expired trials found");
            return;
        }

        int count = 0;
        for (User user : expiredTrialUsers) {
            // Only revert if no active subscription
            if (user.getActiveSubscription() == null || !user.getActiveSubscription().isActive()) {
                user.setSubscriptionTier(SubscriptionTier.FREE);
                userRepository.save(user);
                count++;
                log.info("Expired trial for user {}", user.getId());
            }
        }

        log.info("Expired {} trials", count);
    }
}
