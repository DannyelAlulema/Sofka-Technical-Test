package com.sofka.account.domain.service;

import com.sofka.account.domain.exception.InsufficientBalanceException;
import com.sofka.account.domain.model.Account;
import com.sofka.account.domain.model.AccountType;
import com.sofka.account.domain.model.Movement;
import com.sofka.account.domain.model.MovementType;
import com.sofka.account.domain.service.strategy.DepositStrategy;
import com.sofka.account.domain.service.strategy.WithdrawalStrategy;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Unit tests for BalanceCalculator using Strategy Pattern.
 */
@DisplayName("Movement Strategy Tests")
class BalanceCalculatorServiceTest {

    private DepositStrategy depositStrategy;
    private WithdrawalStrategy withdrawalStrategy;

    @BeforeEach
    void setUp() {
        depositStrategy = new DepositStrategy();
        withdrawalStrategy = new WithdrawalStrategy();
    }

    @Test
    @DisplayName("Deposit strategy should increase balance")
    void depositStrategyShouldIncreaseBalance() {
        // Given
        Account account = Account.builder()
                .id(1L)
                .numeroCuenta("478758")
                .tipoCuenta(AccountType.AHORRO)
                .saldoActual(new BigDecimal("2000.00"))
                .estado(true)
                .build();

        // When
        Movement movement = depositStrategy.execute(account, new BigDecimal("600.00"));

        // Then
        assertThat(account.getSaldoActual()).isEqualByComparingTo("2600.00");
        assertThat(movement.getTipoMovimiento()).isEqualTo(MovementType.DEPOSITO);
        assertThat(movement.getValor()).isEqualByComparingTo("600.00");
        assertThat(movement.getSaldo()).isEqualByComparingTo("2600.00");
    }

    @Test
    @DisplayName("Withdrawal strategy should decrease balance")
    void withdrawalStrategyShouldDecreaseBalance() {
        // Given
        Account account = Account.builder()
                .id(1L)
                .numeroCuenta("478758")
                .tipoCuenta(AccountType.AHORRO)
                .saldoActual(new BigDecimal("2000.00"))
                .estado(true)
                .build();

        // When
        Movement movement = withdrawalStrategy.execute(account, new BigDecimal("575.00"));

        // Then
        assertThat(account.getSaldoActual()).isEqualByComparingTo("1425.00");
        assertThat(movement.getTipoMovimiento()).isEqualTo(MovementType.RETIRO);
        assertThat(movement.getValor()).isEqualByComparingTo("-575.00");
        assertThat(movement.getSaldo()).isEqualByComparingTo("1425.00");
    }

    @Test
    @DisplayName("Withdrawal strategy should throw InsufficientBalanceException - F3")
    void withdrawalStrategyShouldThrowInsufficientBalanceException() {
        // Given
        Account account = Account.builder()
                .id(1L)
                .numeroCuenta("495878")
                .tipoCuenta(AccountType.AHORRO)
                .saldoActual(new BigDecimal("0.00"))
                .estado(true)
                .build();

        // Then - F3 requirement
        assertThatThrownBy(() -> withdrawalStrategy.execute(account, new BigDecimal("150.00")))
                .isInstanceOf(InsufficientBalanceException.class)
                .hasMessageContaining("Saldo no disponible");
    }

    @Test
    @DisplayName("Deposit strategy should validate positive amount")
    void depositStrategyShouldValidatePositiveAmount() {
        // Given
        Account account = Account.builder()
                .estado(true)
                .saldoActual(new BigDecimal("1000.00"))
                .build();

        // Then
        assertThat(depositStrategy.validate(account, new BigDecimal("100.00"))).isTrue();
        assertThat(depositStrategy.validate(account, new BigDecimal("-100.00"))).isFalse();
        assertThat(depositStrategy.validate(account, BigDecimal.ZERO)).isFalse();
    }

    @Test
    @DisplayName("Withdrawal strategy should validate balance and amount")
    void withdrawalStrategyShouldValidateBalanceAndAmount() {
        // Given
        Account account = Account.builder()
                .estado(true)
                .saldoActual(new BigDecimal("500.00"))
                .build();

        // Then
        assertThat(withdrawalStrategy.validate(account, new BigDecimal("400.00"))).isTrue();
        assertThat(withdrawalStrategy.validate(account, new BigDecimal("600.00"))).isFalse();
        assertThat(withdrawalStrategy.validate(account, new BigDecimal("-100.00"))).isFalse();
    }

    @Test
    @DisplayName("Strategies should reject inactive accounts")
    void strategiesShouldRejectInactiveAccounts() {
        // Given
        Account inactiveAccount = Account.builder()
                .estado(false)
                .saldoActual(new BigDecimal("1000.00"))
                .build();

        // Then
        assertThat(depositStrategy.validate(inactiveAccount, new BigDecimal("100.00"))).isFalse();
        assertThat(withdrawalStrategy.validate(inactiveAccount, new BigDecimal("100.00"))).isFalse();
    }
}
