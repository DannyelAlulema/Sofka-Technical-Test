package com.sofka.account.domain.exception;

public class InsufficientBalanceException extends RuntimeException {

    private static final String MESSAGE = "Saldo no disponible";

    public InsufficientBalanceException() {
        super(MESSAGE);
    }

    public InsufficientBalanceException(String numeroCuenta) {
        super(String.format("%s para la cuenta: %s", MESSAGE, numeroCuenta));
    }
}
