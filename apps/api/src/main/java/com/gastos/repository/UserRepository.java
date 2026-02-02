package com.gastos.repository;

import com.gastos.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);

    /**
     * Find users with expired trials that haven't been reverted to FREE yet.
     * These are users whose trial has ended but still have a non-FREE subscription tier.
     */
    @Query("SELECT u FROM User u WHERE u.trialEndsAt IS NOT NULL " +
           "AND u.trialEndsAt < :now " +
           "AND u.subscriptionTier != 'FREE' " +
           "AND (u.activeSubscription IS NULL OR u.activeSubscription.status != 'ACTIVE')")
    List<User> findUsersWithExpiredTrials(@Param("now") LocalDateTime now);
}
