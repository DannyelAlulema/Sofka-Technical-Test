package com.sofka.account.domain.exception;

public class MovementNotFoundException extends RuntimeException {

    private static final String DEFAULT_MESSAGE = "Movimiento no encontrado";

    public MovementNotFoundException() {
        super(DEFAULT_MESSAGE);
    }

    public MovementNotFoundException(Long id) {
        super(String.format("Movimiento con ID %d no encontrado", id));
    }
}
