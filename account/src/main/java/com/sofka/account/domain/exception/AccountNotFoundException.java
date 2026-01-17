package com.sofka.account.domain.exception;

public class AccountNotFoundException extends RuntimeException {

    private static final String DEFAULT_MESSAGE = "Cuenta no encontrada";

    public AccountNotFoundException() {
        super(DEFAULT_MESSAGE);
    }

    public AccountNotFoundException(String message) {
        super(message);
    }

    public AccountNotFoundException(Long id) {
        super(String.format("Cuenta con ID %d no encontrada", id));
    }

    public AccountNotFoundException(String field, String value) {
        super(String.format("Cuenta con %s '%s' no encontrada", field, value));
    }
}
