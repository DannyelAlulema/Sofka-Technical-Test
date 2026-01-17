package com.sofka.account.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Movement {

    private Long id;
    private LocalDateTime fecha;
    private MovementType tipoMovimiento;
    private BigDecimal valor;
    private BigDecimal saldo;
    private Long cuentaId;

    public static Movement createDeposit(Long cuentaId, BigDecimal valor, BigDecimal saldoResultante) {
        return Movement.builder()
                .fecha(LocalDateTime.now())
                .tipoMovimiento(MovementType.DEPOSITO)
                .valor(valor)
                .saldo(saldoResultante)
                .cuentaId(cuentaId)
                .build();
    }

    public static Movement createWithdrawal(Long cuentaId, BigDecimal valor, BigDecimal saldoResultante) {
        return Movement.builder()
                .fecha(LocalDateTime.now())
                .tipoMovimiento(MovementType.RETIRO)
                .valor(valor.negate())
                .saldo(saldoResultante)
                .cuentaId(cuentaId)
                .build();
    }

    public boolean isDeposit() {
        return MovementType.DEPOSITO.equals(tipoMovimiento);
    }

    public boolean isWithdrawal() {
        return MovementType.RETIRO.equals(tipoMovimiento);
    }
}
