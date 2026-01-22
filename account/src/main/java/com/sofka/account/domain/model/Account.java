package com.sofka.account.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Account {

    private Long id;
    private String numeroCuenta;
    private AccountType tipoCuenta;
    private BigDecimal saldoInicial;
    private BigDecimal saldoActual;
    @Builder.Default
    private Boolean estado = true;
    private String clienteId;

    public boolean isActive() {
        return Boolean.TRUE.equals(estado);
    }

    public boolean hasSufficientBalance(BigDecimal amount) {
        return saldoActual.compareTo(amount) >= 0;
    }

    public void deposit(BigDecimal amount) {
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("El monto del depósito debe ser positivo");
        }
        this.saldoActual = this.saldoActual.add(amount);
    }

    public void withdraw(BigDecimal amount) {
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("El monto del retiro debe ser positivo");
        }
        if (!hasSufficientBalance(amount)) {
            throw new IllegalStateException("Saldo no disponible");
        }
        this.saldoActual = this.saldoActual.subtract(amount);
    }

    public void activate() {
        this.estado = true;
    }

    public void deactivate() {
        this.estado = false;
    }
}
