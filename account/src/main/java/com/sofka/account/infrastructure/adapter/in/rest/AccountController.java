package com.sofka.account.infrastructure.adapter.in.rest;

import com.sofka.account.application.dto.AccountResponse;
import com.sofka.account.application.dto.CreateAccountCommand;
import com.sofka.account.application.mapper.AccountMapper;
import com.sofka.account.domain.model.Account;
import com.sofka.account.domain.port.in.AccountServicePort;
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
@RequestMapping("/cuentas")
@RequiredArgsConstructor
@Tag(name = "Cuentas", description = "API para gestión de cuentas bancarias")
public class AccountController {

        private final AccountServicePort accountService;
        private final AccountMapper accountMapper;

        @PostMapping
        @Operation(summary = "Crear una nueva cuenta", description = "Crea una nueva cuenta bancaria para un cliente")
        @ApiResponses(value = {
                        @ApiResponse(responseCode = "201", description = "Cuenta creada exitosamente"),
                        @ApiResponse(responseCode = "400", description = "Datos de cuenta inválidos"),
                        @ApiResponse(responseCode = "409", description = "Ya existe una cuenta con ese número")
        })
        public ResponseEntity<AccountResponse> createAccount(@Valid @RequestBody CreateAccountCommand command) {
                Account account = accountMapper.toDomain(command);
                Account createdAccount = accountService.createAccount(account);
                return ResponseEntity.status(HttpStatus.CREATED)
                                .body(accountMapper.toResponse(createdAccount));
        }

        @GetMapping
        @Operation(summary = "Obtener todas las cuentas", description = "Retorna la lista de todas las cuentas")
        @ApiResponse(responseCode = "200", description = "Lista de cuentas obtenida exitosamente")
        public ResponseEntity<List<AccountResponse>> getAllAccounts() {
                List<Account> accounts = accountService.getAllAccounts();
                return ResponseEntity.ok(accountMapper.toResponseList(accounts));
        }

        @GetMapping("/{id}")
        @Operation(summary = "Obtener cuenta por ID", description = "Retorna una cuenta específica por su ID")
        @ApiResponses(value = {
                        @ApiResponse(responseCode = "200", description = "Cuenta encontrada"),
                        @ApiResponse(responseCode = "404", description = "Cuenta no encontrada")
        })
        public ResponseEntity<AccountResponse> getAccountById(
                        @Parameter(description = "ID de la cuenta") @PathVariable Long id) {
                Account account = accountService.getAccountById(id);
                return ResponseEntity.ok(accountMapper.toResponse(account));
        }

        @GetMapping("/numero/{numeroCuenta}")
        @Operation(summary = "Obtener cuenta por número", description = "Retorna una cuenta por su número")
        @ApiResponses(value = {
                        @ApiResponse(responseCode = "200", description = "Cuenta encontrada"),
                        @ApiResponse(responseCode = "404", description = "Cuenta no encontrada")
        })
        public ResponseEntity<AccountResponse> getAccountByNumeroCuenta(
                        @Parameter(description = "Número de cuenta") @PathVariable String numeroCuenta) {
                Account account = accountService.getAccountByNumeroCuenta(numeroCuenta);
                return ResponseEntity.ok(accountMapper.toResponse(account));
        }

        @GetMapping("/cliente/{clienteId}")
        @Operation(summary = "Obtener cuentas por cliente", description = "Retorna todas las cuentas de un cliente")
        @ApiResponse(responseCode = "200", description = "Lista de cuentas del cliente")
        public ResponseEntity<List<AccountResponse>> getAccountsByClienteId(
                        @Parameter(description = "ID del cliente") @PathVariable String clienteId) {
                List<Account> accounts = accountService.getAccountsByClienteId(clienteId);
                return ResponseEntity.ok(accountMapper.toResponseList(accounts));
        }

        @PutMapping("/{id}")
        @Operation(summary = "Actualizar cuenta", description = "Actualiza los datos de una cuenta existente")
        @ApiResponses(value = {
                        @ApiResponse(responseCode = "200", description = "Cuenta actualizada exitosamente"),
                        @ApiResponse(responseCode = "404", description = "Cuenta no encontrada")
        })
        public ResponseEntity<AccountResponse> updateAccount(
                        @Parameter(description = "ID de la cuenta") @PathVariable Long id,
                        @Valid @RequestBody CreateAccountCommand command) {
                Account account = accountMapper.toDomain(command);
                Account updatedAccount = accountService.updateAccount(id, account);
                return ResponseEntity.ok(accountMapper.toResponse(updatedAccount));
        }

        @DeleteMapping("/{id}")
        @Operation(summary = "Eliminar cuenta", description = "Elimina una cuenta por su ID")
        @ApiResponses(value = {
                        @ApiResponse(responseCode = "204", description = "Cuenta eliminada exitosamente"),
                        @ApiResponse(responseCode = "404", description = "Cuenta no encontrada")
        })
        public ResponseEntity<Void> deleteAccount(
                        @Parameter(description = "ID de la cuenta") @PathVariable Long id) {
                accountService.deleteAccount(id);
                return ResponseEntity.noContent().build();
        }
}
