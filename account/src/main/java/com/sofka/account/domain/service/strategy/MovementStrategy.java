package com.sofka.account.domain.service.strategy;

import com.sofka.account.domain.model.Account;
import com.sofka.account.domain.model.Movement;

import java.math.BigDecimal;

public interface MovementStrategy {
    Movement execute(Account account, BigDecimal amount);

    boolean validate(Account account, BigDecimal amount);
}
