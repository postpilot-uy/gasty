package com.gastos.repository;

import com.gastos.model.RecurringTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface RecurringTransactionRepository extends JpaRepository<RecurringTransaction, UUID> {

    List<RecurringTransaction> findByUserIdOrderByNextOccurrenceAsc(UUID userId);

    List<RecurringTransaction> findByUserIdAndActiveOrderByNextOccurrenceAsc(UUID userId, boolean active);

    Optional<RecurringTransaction> findByIdAndUserId(UUID id, UUID userId);

    @Query("SELECT rt FROM RecurringTransaction rt WHERE rt.active = true " +
           "AND rt.nextOccurrence <= :today " +
           "AND (rt.endDate IS NULL OR rt.endDate >= :today)")
    List<RecurringTransaction> findDueRecurringTransactions(@Param("today") LocalDate today);

    void deleteByIdAndUserId(UUID id, UUID userId);
}
