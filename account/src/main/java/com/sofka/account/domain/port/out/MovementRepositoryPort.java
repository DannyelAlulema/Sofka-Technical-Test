package com.sofka.account.domain.port.out;

import com.sofka.account.domain.model.Movement;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface MovementRepositoryPort {

    Movement save(Movement movement);

    Optional<Movement> findById(Long id);

    List<Movement> findByCuentaId(Long cuentaId);

    List<Movement> findByCuentaIdAndFechaBetween(Long cuentaId, LocalDateTime startDate, LocalDateTime endDate);

    List<Movement> findByClienteIdAndFechaBetween(String clienteId, LocalDateTime startDate, LocalDateTime endDate);

    void deleteById(Long id);
}
