package com.gastos.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "exchange_rates", indexes = {
    @Index(name = "idx_rate_lookup", columnList = "from_currency, to_currency, rate_date DESC")
}, uniqueConstraints = {
    @UniqueConstraint(name = "uk_exchange_rate", columnNames = {"from_currency", "to_currency", "rate_date"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExchangeRate {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "from_currency", length = 3, nullable = false)
    private String fromCurrency;

    @Column(name = "to_currency", length = 3, nullable = false)
    private String toCurrency;

    @Column(precision = 18, scale = 8, nullable = false)
    private BigDecimal rate;

    @Column(name = "rate_date", nullable = false)
    private LocalDate rateDate;

    @Column(length = 50)
    private String source;  // e.g., "exchangerate-api"

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
