package com.gastos.repository;

import com.gastos.model.SavingsGoal;
import com.gastos.model.SavingsGoalStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SavingsGoalRepository extends JpaRepository<SavingsGoal, UUID> {

    List<SavingsGoal> findByUserIdOrderByCreatedAtDesc(UUID userId);

    List<SavingsGoal> findByUserIdAndStatusOrderByCreatedAtDesc(UUID userId, SavingsGoalStatus status);

    Optional<SavingsGoal> findByIdAndUserId(UUID id, UUID userId);

    @Query("SELECT COUNT(g) FROM SavingsGoal g WHERE g.user.id = :userId AND g.status = :status")
    long countByUserIdAndStatus(@Param("userId") UUID userId, @Param("status") SavingsGoalStatus status);

    @Query("SELECT COALESCE(SUM(g.currentAmount), 0) FROM SavingsGoal g WHERE g.user.id = :userId AND g.status = :status")
    BigDecimal sumCurrentAmountByUserIdAndStatus(@Param("userId") UUID userId, @Param("status") SavingsGoalStatus status);

    void deleteByIdAndUserId(UUID id, UUID userId);
}
