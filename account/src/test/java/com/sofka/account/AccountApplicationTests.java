package com.sofka.account;

import com.sofka.account.domain.model.Account;
import com.sofka.account.domain.model.AccountType;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Unit tests for Account domain entity.
 */
@DisplayName("Account Domain Tests")
class AccountTest {

	@Nested
	@DisplayName("Account Creation")
	class AccountCreation {

		@Test
		@DisplayName("Should create a valid savings account")
		void shouldCreateValidSavingsAccount() {
			// Given
			Account account = Account.builder()
					.numeroCuenta("478758")
					.tipoCuenta(AccountType.AHORRO)
					.saldoInicial(new BigDecimal("2000.00"))
					.saldoActual(new BigDecimal("2000.00"))
					.estado(true)
					.clienteId("CLI001")
					.build();

			// Then
			assertThat(account.getNumeroCuenta()).isEqualTo("478758");
			assertThat(account.getTipoCuenta()).isEqualTo(AccountType.AHORRO);
			assertThat(account.getSaldoInicial()).isEqualByComparingTo("2000.00");
			assertThat(account.isActive()).isTrue();
		}

		@Test
		@DisplayName("Should create a valid checking account")
		void shouldCreateValidCheckingAccount() {
			// Given
			Account account = Account.builder()
					.numeroCuenta("225487")
					.tipoCuenta(AccountType.CORRIENTE)
					.saldoInicial(new BigDecimal("100.00"))
					.saldoActual(new BigDecimal("100.00"))
					.estado(true)
					.clienteId("CLI002")
					.build();

			// Then
			assertThat(account.getTipoCuenta()).isEqualTo(AccountType.CORRIENTE);
			assertThat(account.getClienteId()).isEqualTo("CLI002");
		}
	}

	@Nested
	@DisplayName("Deposit Operations")
	class DepositOperations {

		@Test
		@DisplayName("Should increase balance on deposit")
		void shouldIncreaseBalanceOnDeposit() {
			// Given
			Account account = Account.builder()
					.numeroCuenta("225487")
					.saldoActual(new BigDecimal("100.00"))
					.build();

			// When
			account.deposit(new BigDecimal("600.00"));

			// Then
			assertThat(account.getSaldoActual()).isEqualByComparingTo("700.00");
		}

		@Test
		@DisplayName("Should throw exception for negative deposit")
		void shouldThrowExceptionForNegativeDeposit() {
			// Given
			Account account = Account.builder()
					.numeroCuenta("478758")
					.saldoActual(new BigDecimal("2000.00"))
					.build();

			// Then
			assertThatThrownBy(() -> account.deposit(new BigDecimal("-100.00")))
					.isInstanceOf(IllegalArgumentException.class)
					.hasMessageContaining("positivo");
		}

		@Test
		@DisplayName("Should throw exception for zero deposit")
		void shouldThrowExceptionForZeroDeposit() {
			// Given
			Account account = Account.builder()
					.numeroCuenta("478758")
					.saldoActual(new BigDecimal("2000.00"))
					.build();

			// Then
			assertThatThrownBy(() -> account.deposit(BigDecimal.ZERO))
					.isInstanceOf(IllegalArgumentException.class);
		}
	}

	@Nested
	@DisplayName("Withdrawal Operations")
	class WithdrawalOperations {

		@Test
		@DisplayName("Should decrease balance on withdrawal")
		void shouldDecreaseBalanceOnWithdrawal() {
			// Given
			Account account = Account.builder()
					.numeroCuenta("478758")
					.saldoActual(new BigDecimal("2000.00"))
					.build();

			// When
			account.withdraw(new BigDecimal("575.00"));

			// Then
			assertThat(account.getSaldoActual()).isEqualByComparingTo("1425.00");
		}

		@Test
		@DisplayName("Should allow withdrawal of exact balance")
		void shouldAllowWithdrawalOfExactBalance() {
			// Given
			Account account = Account.builder()
					.numeroCuenta("496825")
					.saldoActual(new BigDecimal("540.00"))
					.build();

			// When
			account.withdraw(new BigDecimal("540.00"));

			// Then
			assertThat(account.getSaldoActual()).isEqualByComparingTo("0.00");
		}

		@Test
		@DisplayName("Should throw exception for insufficient balance - F3")
		void shouldThrowExceptionForInsufficientBalance() {
			// Given
			Account account = Account.builder()
					.numeroCuenta("495878")
					.saldoActual(new BigDecimal("0.00"))
					.build();

			// Then - F3: Must show "Saldo no disponible"
			assertThatThrownBy(() -> account.withdraw(new BigDecimal("100.00")))
					.isInstanceOf(IllegalStateException.class)
					.hasMessageContaining("Saldo no disponible");
		}

		@Test
		@DisplayName("Should throw exception for withdrawal exceeding balance")
		void shouldThrowExceptionForWithdrawalExceedingBalance() {
			// Given
			Account account = Account.builder()
					.numeroCuenta("225487")
					.saldoActual(new BigDecimal("100.00"))
					.build();

			// Then
			assertThatThrownBy(() -> account.withdraw(new BigDecimal("150.00")))
					.isInstanceOf(IllegalStateException.class)
					.hasMessageContaining("Saldo no disponible");
		}
	}

	@Nested
	@DisplayName("Balance Validation")
	class BalanceValidation {

		@Test
		@DisplayName("Should return true for sufficient balance")
		void shouldReturnTrueForSufficientBalance() {
			// Given
			Account account = Account.builder()
					.saldoActual(new BigDecimal("2000.00"))
					.build();

			// Then
			assertThat(account.hasSufficientBalance(new BigDecimal("1500.00"))).isTrue();
		}

		@Test
		@DisplayName("Should return false for insufficient balance")
		void shouldReturnFalseForInsufficientBalance() {
			// Given
			Account account = Account.builder()
					.saldoActual(new BigDecimal("100.00"))
					.build();

			// Then
			assertThat(account.hasSufficientBalance(new BigDecimal("200.00"))).isFalse();
		}
	}

	@Nested
	@DisplayName("Account Status")
	class AccountStatus {

		@Test
		@DisplayName("Should activate account")
		void shouldActivateAccount() {
			// Given
			Account account = Account.builder()
					.estado(false)
					.build();

			// When
			account.activate();

			// Then
			assertThat(account.isActive()).isTrue();
		}

		@Test
		@DisplayName("Should deactivate account")
		void shouldDeactivateAccount() {
			// Given
			Account account = Account.builder()
					.estado(true)
					.build();

			// When
			account.deactivate();

			// Then
			assertThat(account.isActive()).isFalse();
		}
	}
}
