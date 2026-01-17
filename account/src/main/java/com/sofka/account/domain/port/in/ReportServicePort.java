package com.sofka.account.domain.port.in;

import com.sofka.account.application.dto.AccountStatementResponse;

import java.time.LocalDate;

public interface ReportServicePort {
    AccountStatementResponse generateAccountStatement(String clienteId, LocalDate fechaInicio, LocalDate fechaFin);
}
