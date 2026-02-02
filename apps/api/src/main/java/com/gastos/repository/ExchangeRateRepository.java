package com.gastos.repository;

import com.gastos.model.ExchangeRate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ExchangeRateRepository extends JpaRepository<ExchangeRate, UUID> {

    /**
     * Find the exact rate for a specific date.
     */
    Optional<ExchangeRate> findByFromCurrencyAndToCurrencyAndRateDate(
            String fromCurrency, String toCurrency, LocalDate rateDate);

    /**
     * Find the most recent rate on or before the given date.
     * Used when exact date rate is not available.
     */
    @Query("SELECT e FROM ExchangeRate e " +
           "WHERE e.fromCurrency = :from AND e.toCurrency = :to " +
           "AND e.rateDate <= :date " +
           "ORDER BY e.rateDate DESC " +
           "LIMIT 1")
    Optional<ExchangeRate> findMostRecentRate(
            @Param("from") String fromCurrency,
            @Param("to") String toCurrency,
            @Param("date") LocalDate date);

    /**
     * Find the latest rate between two currencies.
     */
    @Query("SELECT e FROM ExchangeRate e " +
           "WHERE e.fromCurrency = :from AND e.toCurrency = :to " +
           "ORDER BY e.rateDate DESC " +
           "LIMIT 1")
    Optional<ExchangeRate> findLatestRate(
            @Param("from") String fromCurrency,
            @Param("to") String toCurrency);

    /**
     * Check if rates exist for a given date.
     */
    boolean existsByRateDate(LocalDate rateDate);
}
