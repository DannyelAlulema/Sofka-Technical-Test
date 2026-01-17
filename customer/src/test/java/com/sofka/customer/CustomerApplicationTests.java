package com.sofka.customer;

import com.sofka.customer.domain.model.Customer;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Unit tests for Customer domain entity (F5).
 */
@DisplayName("Customer Domain Tests")
class CustomerTest {

	@Nested
	@DisplayName("Customer Creation")
	class CustomerCreation {

		@Test
		@DisplayName("Should create a valid customer with all required fields")
		void shouldCreateValidCustomer() {
			// Given
			Customer customer = Customer.builder()
					.nombre("Jose Lema")
					.identificacion("1234567890")
					.clienteId("CLI001")
					.contrasena("1234")
					.estado(true)
					.genero("MASCULINO")
					.edad(35)
					.direccion("Otavalo sn y principal")
					.telefono("098254785")
					.build();

			// Then
			assertThat(customer.getNombre()).isEqualTo("Jose Lema");
			assertThat(customer.getIdentificacion()).isEqualTo("1234567890");
			assertThat(customer.getClienteId()).isEqualTo("CLI001");
			assertThat(customer.isValid()).isTrue();
		}

		@Test
		@DisplayName("Should inherit Person properties")
		void shouldInheritPersonProperties() {
			// Given
			Customer customer = Customer.builder()
					.nombre("Marianela Montalvo")
					.genero("FEMENINO")
					.edad(28)
					.identificacion("0987654321")
					.direccion("Amazonas y NNUU")
					.telefono("097548965")
					.clienteId("CLI002")
					.contrasena("5678")
					.estado(true)
					.build();

			// Then - Person properties
			assertThat(customer.getNombre()).isEqualTo("Marianela Montalvo");
			assertThat(customer.getGenero()).isEqualTo("FEMENINO");
			assertThat(customer.getEdad()).isEqualTo(28);

			// Then - Customer properties
			assertThat(customer.getClienteId()).isEqualTo("CLI002");
			assertThat(customer.isActive()).isTrue();
		}
	}

	@Nested
	@DisplayName("Customer Validation")
	class CustomerValidation {

		@Test
		@DisplayName("Should return false for customer without name")
		void shouldReturnFalseForCustomerWithoutName() {
			// Given
			Customer customer = Customer.builder()
					.identificacion("1234567890")
					.clienteId("CLI001")
					.contrasena("1234")
					.build();

			// Then
			assertThat(customer.isValid()).isFalse();
		}

		@Test
		@DisplayName("Should return false for customer without identification")
		void shouldReturnFalseForCustomerWithoutIdentification() {
			// Given
			Customer customer = Customer.builder()
					.nombre("Jose Lema")
					.clienteId("CLI001")
					.contrasena("1234")
					.build();

			// Then
			assertThat(customer.isValid()).isFalse();
		}

		@Test
		@DisplayName("Should return false for customer without clienteId")
		void shouldReturnFalseForCustomerWithoutClienteId() {
			// Given
			Customer customer = Customer.builder()
					.nombre("Jose Lema")
					.identificacion("1234567890")
					.contrasena("1234")
					.build();

			// Then
			assertThat(customer.isValid()).isFalse();
		}

		@Test
		@DisplayName("Should return false for customer without password")
		void shouldReturnFalseForCustomerWithoutPassword() {
			// Given
			Customer customer = Customer.builder()
					.nombre("Jose Lema")
					.identificacion("1234567890")
					.clienteId("CLI001")
					.build();

			// Then
			assertThat(customer.isValid()).isFalse();
		}
	}

	@Nested
	@DisplayName("Customer Status")
	class CustomerStatus {

		@Test
		@DisplayName("Should activate customer")
		void shouldActivateCustomer() {
			// Given
			Customer customer = Customer.builder()
					.nombre("Juan Osorio")
					.identificacion("1122334455")
					.clienteId("CLI003")
					.contrasena("1245")
					.estado(false)
					.build();

			// When
			customer.activate();

			// Then
			assertThat(customer.isActive()).isTrue();
		}

		@Test
		@DisplayName("Should deactivate customer")
		void shouldDeactivateCustomer() {
			// Given
			Customer customer = Customer.builder()
					.nombre("Juan Osorio")
					.identificacion("1122334455")
					.clienteId("CLI003")
					.contrasena("1245")
					.estado(true)
					.build();

			// When
			customer.deactivate();

			// Then
			assertThat(customer.isActive()).isFalse();
		}

		@Test
		@DisplayName("Should return display name")
		void shouldReturnDisplayName() {
			// Given
			Customer customer = Customer.builder()
					.nombre("Jose Lema")
					.build();

			// Then
			assertThat(customer.getDisplayName()).isEqualTo("Jose Lema");
		}
	}
}
