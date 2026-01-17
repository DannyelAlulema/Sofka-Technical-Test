package com.sofka.account.domain.port.in;

import com.sofka.account.domain.model.Movement;
import com.sofka.account.domain.model.MovementType;

import java.math.BigDecimal;
import java.util.List;

public interface MovementServicePort {

    Movement registerMovement(String numeroCuenta, MovementType tipo, BigDecimal valor);

    Movement getMovementById(Long id);

    List<Movement> getMovementsByAccountId(Long cuentaId);

    List<Movement> getAllMovements();

    void deleteMovement(Long id);
}
