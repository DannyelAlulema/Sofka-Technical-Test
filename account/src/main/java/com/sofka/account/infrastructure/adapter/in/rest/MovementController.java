package com.sofka.account.infrastructure.adapter.in.rest;

import com.sofka.account.application.dto.CreateMovementCommand;
import com.sofka.account.application.dto.MovementResponse;
import com.sofka.account.application.mapper.MovementMapper;
import com.sofka.account.domain.model.Movement;
import com.sofka.account.domain.model.MovementType;
import com.sofka.account.domain.port.in.MovementServicePort;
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
@RequestMapping("/movimientos")
@RequiredArgsConstructor
@Tag(name = "Movimientos", description = "API para gestión de movimientos bancarios")
public class MovementController {

    private final MovementServicePort movementService;
    private final MovementMapper movementMapper;

    @PostMapping
    @Operation(summary = "Registrar un movimiento", description = "Registra un nuevo movimiento (depósito o retiro) en una cuenta")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Movimiento registrado exitosamente"),
            @ApiResponse(responseCode = "400", description = "Datos de movimiento inválidos"),
            @ApiResponse(responseCode = "404", description = "Cuenta no encontrada"),
            @ApiResponse(responseCode = "409", description = "Saldo no disponible")
    })
    public ResponseEntity<MovementResponse> registerMovement(
            @Valid @RequestBody CreateMovementCommand command) {

        MovementType tipo = parseMovementType(command.getTipoMovimiento());

        Movement movement = movementService.registerMovement(
                command.getNumeroCuenta(),
                tipo,
                command.getValor());

        MovementResponse response = movementMapper.toResponse(movement);
        response.setNumeroCuenta(command.getNumeroCuenta());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener movimiento por ID", description = "Retorna un movimiento específico")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Movimiento encontrado"),
            @ApiResponse(responseCode = "404", description = "Movimiento no encontrado")
    })
    public ResponseEntity<MovementResponse> getMovementById(
            @Parameter(description = "ID del movimiento") @PathVariable Long id) {
        Movement movement = movementService.getMovementById(id);
        return ResponseEntity.ok(movementMapper.toResponse(movement));
    }

    @GetMapping("/cuenta/{cuentaId}")
    @Operation(summary = "Obtener movimientos por cuenta", description = "Retorna todos los movimientos de una cuenta")
    @ApiResponse(responseCode = "200", description = "Lista de movimientos obtenida")
    public ResponseEntity<List<MovementResponse>> getMovementsByAccountId(
            @Parameter(description = "ID de la cuenta") @PathVariable Long cuentaId) {
        List<Movement> movements = movementService.getMovementsByAccountId(cuentaId);
        return ResponseEntity.ok(movementMapper.toResponseList(movements));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar movimiento", description = "Elimina un movimiento por su ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Movimiento eliminado exitosamente"),
            @ApiResponse(responseCode = "404", description = "Movimiento no encontrado")
    })
    public ResponseEntity<Void> deleteMovement(
            @Parameter(description = "ID del movimiento") @PathVariable Long id) {
        movementService.deleteMovement(id);
        return ResponseEntity.noContent().build();
    }

    private MovementType parseMovementType(String tipo) {
        if (tipo == null) {
            throw new IllegalArgumentException("El tipo de movimiento es obligatorio");
        }
        String upperTipo = tipo.toUpperCase();
        if (upperTipo.contains("DEPOSITO") || upperTipo.contains("DEPÓSITO")) {
            return MovementType.DEPOSITO;
        }
        if (upperTipo.contains("RETIRO")) {
            return MovementType.RETIRO;
        }
        throw new IllegalArgumentException("Tipo de movimiento inválido: " + tipo);
    }
}
