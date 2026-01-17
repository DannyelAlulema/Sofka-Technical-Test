package com.sofka.account.application.usecase;

import com.sofka.account.application.dto.AccountStatementResponse;
import com.sofka.account.domain.model.Account;
import com.sofka.account.domain.model.Movement;
import com.sofka.account.domain.port.in.ReportServicePort;
import com.sofka.account.domain.port.out.AccountRepositoryPort;
import com.sofka.account.domain.port.out.MovementRepositoryPort;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReportUseCase implements ReportServicePort {

        private final AccountRepositoryPort accountRepository;
        private final MovementRepositoryPort movementRepository;

        @Override
        public AccountStatementResponse generateAccountStatement(String clienteId, LocalDate fechaInicio,
                        LocalDate fechaFin) {
                log.info("Generating account statement for client: {} from {} to {}", clienteId, fechaInicio, fechaFin);

                LocalDateTime startDateTime = fechaInicio.atStartOfDay();
                LocalDateTime endDateTime = fechaFin.atTime(23, 59, 59);

                List<Account> accounts = accountRepository.findByClienteId(clienteId);
                List<AccountStatementResponse.AccountDetail> accountDetails = accounts.stream()
                                .map(account -> buildAccountDetail(account, startDateTime, endDateTime))
                                .collect(Collectors.toList());

                return AccountStatementResponse.builder()
                                .clienteId(clienteId)
                                .fechaGeneracion(LocalDateTime.now())
                                .cuentas(accountDetails)
                                .build();
        }

        private AccountStatementResponse.AccountDetail buildAccountDetail(Account account,
                        LocalDateTime startDateTime,
                        LocalDateTime endDateTime) {
                List<Movement> movements = movementRepository.findByCuentaIdAndFechaBetween(
                                account.getId(), startDateTime, endDateTime);

                List<AccountStatementResponse.MovementDetail> movementDetails = movements.stream()
                                .map(this::buildMovementDetail)
                                .collect(Collectors.toList());

                return AccountStatementResponse.AccountDetail.builder()
                                .numeroCuenta(account.getNumeroCuenta())
                                .tipo(account.getTipoCuenta().getDisplayName())
                                .saldoInicial(account.getSaldoInicial())
                                .saldoDisponible(account.getSaldoActual())
                                .estado(account.getEstado())
                                .movimientos(movementDetails)
                                .build();
        }

        private AccountStatementResponse.MovementDetail buildMovementDetail(Movement movement) {
                return AccountStatementResponse.MovementDetail.builder()
                                .fecha(movement.getFecha())
                                .tipoMovimiento(movement.getTipoMovimiento().getDisplayName())
                                .valor(movement.getValor())
                                .saldo(movement.getSaldo())
                                .build();
        }
}
