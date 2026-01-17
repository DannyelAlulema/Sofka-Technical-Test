package com.sofka.customer.infrastructure.adapter.in.rest;

import com.sofka.customer.application.dto.CreateCustomerCommand;
import com.sofka.customer.application.dto.CustomerResponse;
import com.sofka.customer.application.dto.UpdateCustomerCommand;
import com.sofka.customer.application.mapper.CustomerMapper;
import com.sofka.customer.domain.model.Customer;
import com.sofka.customer.domain.port.in.CustomerServicePort;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/clientes")
@RequiredArgsConstructor
@Tag(name = "Clientes", description = "API para gestión de clientes")
public class CustomerController {

        private final CustomerServicePort customerService;
        private final CustomerMapper customerMapper;

        @PostMapping
        @Operation(summary = "Crear un nuevo cliente", description = "Crea un nuevo cliente con sus datos personales")
        @ApiResponses(value = {
                        @ApiResponse(responseCode = "201", description = "Cliente creado exitosamente"),
                        @ApiResponse(responseCode = "400", description = "Datos de cliente inválidos"),
                        @ApiResponse(responseCode = "409", description = "Ya existe un cliente con esa identificación")
        })
        public ResponseEntity<CustomerResponse> createCustomer(
                        @Valid @RequestBody CreateCustomerCommand command) {
                Customer customer = customerMapper.toDomain(command);
                Customer createdCustomer = customerService.createCustomer(customer);
                return ResponseEntity.status(HttpStatus.CREATED)
                                .body(customerMapper.toResponse(createdCustomer));
        }

        @GetMapping
        @Operation(summary = "Obtener todos los clientes", description = "Retorna la lista de todos los clientes")
        @ApiResponse(responseCode = "200", description = "Lista de clientes obtenida exitosamente")
        public ResponseEntity<List<CustomerResponse>> getAllCustomers() {
                List<Customer> customers = customerService.getAllCustomers();
                return ResponseEntity.ok(customerMapper.toResponseList(customers));
        }

        @GetMapping("/{id}")
        @Operation(summary = "Obtener cliente por ID", description = "Retorna un cliente específico por su ID")
        @ApiResponses(value = {
                        @ApiResponse(responseCode = "200", description = "Cliente encontrado"),
                        @ApiResponse(responseCode = "404", description = "Cliente no encontrado")
        })
        public ResponseEntity<CustomerResponse> getCustomerById(
                        @Parameter(description = "ID del cliente") @PathVariable Long id) {
                Customer customer = customerService.getCustomerById(id);
                return ResponseEntity.ok(customerMapper.toResponse(customer));
        }

        @GetMapping("/cliente/{clienteId}")
        @Operation(summary = "Obtener cliente por clienteId", description = "Retorna un cliente específico por su identificador de negocio")
        @ApiResponses(value = {
                        @ApiResponse(responseCode = "200", description = "Cliente encontrado"),
                        @ApiResponse(responseCode = "404", description = "Cliente no encontrado")
        })
        public ResponseEntity<CustomerResponse> getCustomerByClienteId(
                        @Parameter(description = "Identificador de negocio del cliente") @PathVariable String clienteId) {
                Customer customer = customerService.getCustomerByClienteId(clienteId);
                return ResponseEntity.ok(customerMapper.toResponse(customer));
        }

        @PutMapping("/{id}")
        @Operation(summary = "Actualizar cliente", description = "Actualiza todos los datos de un cliente existente")
        @ApiResponses(value = {
                        @ApiResponse(responseCode = "200", description = "Cliente actualizado exitosamente"),
                        @ApiResponse(responseCode = "400", description = "Datos de cliente inválidos"),
                        @ApiResponse(responseCode = "404", description = "Cliente no encontrado"),
                        @ApiResponse(responseCode = "409", description = "Ya existe un cliente con esa identificación")
        })
        public ResponseEntity<CustomerResponse> updateCustomer(
                        @Parameter(description = "ID del cliente") @PathVariable Long id,
                        @Valid @RequestBody UpdateCustomerCommand command) {
                Customer customer = customerMapper.toDomain(command);
                Customer updatedCustomer = customerService.updateCustomer(id, customer);
                return ResponseEntity.ok(customerMapper.toResponse(updatedCustomer));
        }

        @PatchMapping("/{id}")
        @Operation(summary = "Actualizar cliente parcialmente", description = "Actualiza solo los campos enviados de un cliente")
        @ApiResponses(value = {
                        @ApiResponse(responseCode = "200", description = "Cliente actualizado parcialmente"),
                        @ApiResponse(responseCode = "404", description = "Cliente no encontrado"),
                        @ApiResponse(responseCode = "409", description = "Ya existe un cliente con esa identificación")
        })
        public ResponseEntity<CustomerResponse> patchCustomer(
                        @Parameter(description = "ID del cliente") @PathVariable Long id,
                        @RequestBody UpdateCustomerCommand command) {
                Customer customer = customerMapper.toDomain(command);
                Customer patchedCustomer = customerService.patchCustomer(id, customer);
                return ResponseEntity.ok(customerMapper.toResponse(patchedCustomer));
        }

        @DeleteMapping("/{id}")
        @Operation(summary = "Eliminar cliente", description = "Elimina un cliente por su ID")
        @ApiResponses(value = {
                        @ApiResponse(responseCode = "204", description = "Cliente eliminado exitosamente"),
                        @ApiResponse(responseCode = "404", description = "Cliente no encontrado")
        })
        public ResponseEntity<Void> deleteCustomer(
                        @Parameter(description = "ID del cliente") @PathVariable Long id) {
                customerService.deleteCustomer(id);
                return ResponseEntity.noContent().build();
        }
}
