package com.sofka.account.application.usecase;

import com.sofka.account.domain.exception.AccountNotFoundException;
import com.sofka.account.domain.exception.MovementNotFoundException;
import com.sofka.account.domain.model.Account;
import com.sofka.account.domain.model.Movement;
import com.sofka.account.domain.model.MovementType;
import com.sofka.account.domain.port.in.MovementServicePort;
import com.sofka.account.domain.port.out.AccountRepositoryPort;
import com.sofka.account.domain.port.out.MovementRepositoryPort;
import com.sofka.account.domain.service.strategy.DepositStrategy;
import com.sofka.account.domain.service.strategy.MovementStrategy;
import com.sofka.account.domain.service.strategy.WithdrawalStrategy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class MovementUseCase implements MovementServicePort {

    private final MovementRepositoryPort movementRepository;
    private final AccountRepositoryPort accountRepository;
    private final DepositStrategy depositStrategy;
    private final WithdrawalStrategy withdrawalStrategy;

    @Override
    public Movement registerMovement(String numeroCuenta, MovementType tipo, BigDecimal valor) {
        log.info("Registering {} movement for account: {}, amount: {}", tipo, numeroCuenta, valor);

        Account account = accountRepository.findByNumeroCuenta(numeroCuenta)
                .orElseThrow(() -> new AccountNotFoundException("numeroCuenta", numeroCuenta));

        if (!account.isActive()) {
            throw new IllegalStateException("La cuenta no está activa");
        }

        MovementStrategy strategy = selectStrategy(tipo);

        Movement movement = strategy.execute(account, valor);

        accountRepository.save(account);

        Movement savedMovement = movementRepository.save(movement);
        log.info("Movement registered successfully: {} for account: {}", savedMovement.getId(), numeroCuenta);

        return savedMovement;
    }

    @Override
    @Transactional(readOnly = true)
    public Movement getMovementById(Long id) {
        return movementRepository.findById(id)
                .orElseThrow(() -> new MovementNotFoundException(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<Movement> getMovementsByAccountId(Long cuentaId) {
        return movementRepository.findByCuentaId(cuentaId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Movement> getAllMovements() {
        return movementRepository.findByCuentaId(null);
    }

    @Override
    public void deleteMovement(Long id) {
        log.info("Deleting movement: {}", id);

        if (!movementRepository.findById(id).isPresent()) {
            throw new MovementNotFoundException(id);
        }

        movementRepository.deleteById(id);
        log.info("Movement deleted: {}", id);
    }

    private MovementStrategy selectStrategy(MovementType tipo) {
        return switch (tipo) {
            case DEPOSITO -> depositStrategy;
            case RETIRO -> withdrawalStrategy;
        };
    }
}
