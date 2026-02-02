package com.gastos.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "currencies")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Currency {

    @Id
    @Column(length = 3)
    private String code;  // ISO 4217 code: "USD", "MXN", "ARS"

    @Column(nullable = false, length = 100)
    private String name;  // "US Dollar", "Mexican Peso"

    @Column(nullable = false, length = 10)
    private String symbol;  // "$", "MX$", "€"

    @Column(nullable = false)
    @Builder.Default
    private int decimalPlaces = 2;  // 2 for most, 0 for CLP/COP

    @Column(nullable = false)
    @Builder.Default
    private boolean isActive = true;
}
