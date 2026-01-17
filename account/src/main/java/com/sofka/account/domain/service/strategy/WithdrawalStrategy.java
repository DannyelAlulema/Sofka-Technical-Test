package com.sofka.account.domain.service.strategy;

import com.sofka.account.domain.exception.InsufficientBalanceException;
import com.sofka.account.domain.model.Account;
import com.sofka.account.domain.model.Movement;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class WithdrawalStrategy implements MovementStrategy {

    @Override
    public Movement execute(Account account, BigDecimal amount) {
        if (!validate(account, amount)) {
            throw new InsufficientBalanceException(account.getNumeroCuenta());
        }
        account.withdraw(amount);
        return Movement.createWithdrawal(account.getId(), amount, account.getSaldoActual());
    }

    @Override
    public boolean validate(Account account, BigDecimal amount) {
        return account.isActive()
                && amount.compareTo(BigDecimal.ZERO) > 0
                && account.hasSufficientBalance(amount);
    }
}
