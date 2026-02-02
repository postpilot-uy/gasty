package com.gastos.repository;

import com.gastos.model.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, UUID> {

    List<Budget> findByUserIdOrderByCreatedAtDesc(UUID userId);

    Optional<Budget> findByIdAndUserId(UUID id, UUID userId);

    Optional<Budget> findByUserIdAndCategoryId(UUID userId, UUID categoryId);

    boolean existsByUserIdAndCategoryId(UUID userId, UUID categoryId);

    @Query("SELECT COUNT(b) FROM Budget b WHERE b.user.id = :userId")
    long countByUserId(@Param("userId") UUID userId);

    void deleteByIdAndUserId(UUID id, UUID userId);
}
