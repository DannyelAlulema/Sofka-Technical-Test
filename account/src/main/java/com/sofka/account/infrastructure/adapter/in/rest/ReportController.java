package com.sofka.account.infrastructure.adapter.in.rest;

import com.sofka.account.application.dto.AccountStatementResponse;
import com.sofka.account.domain.port.in.ReportServicePort;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/reportes")
@RequiredArgsConstructor
@Tag(name = "Reportes", description = "API para generación de reportes")
public class ReportController {

    private final ReportServicePort reportService;

    @GetMapping
    @Operation(summary = "Generar estado de cuenta", description = "Genera un reporte de estado de cuenta para un cliente en un rango de fechas")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Reporte generado exitosamente"),
            @ApiResponse(responseCode = "400", description = "Parámetros de fecha inválidos")
    })
    public ResponseEntity<AccountStatementResponse> generateAccountStatement(
            @Parameter(description = "ID del cliente", required = true) @RequestParam String clienteId,

            @Parameter(description = "Fecha de inicio (formato: yyyy-MM-dd)", required = true) @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaInicio,

            @Parameter(description = "Fecha de fin (formato: yyyy-MM-dd)", required = true) @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaFin) {

        if (fechaInicio.isAfter(fechaFin)) {
            throw new IllegalArgumentException("La fecha de inicio no puede ser posterior a la fecha de fin");
        }

        AccountStatementResponse report = reportService.generateAccountStatement(clienteId, fechaInicio, fechaFin);
        return ResponseEntity.ok(report);
    }
}
