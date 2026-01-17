package com.sofka.customer.domain.exception;

public class CustomerNotFoundException extends RuntimeException {

    private static final String DEFAULT_MESSAGE = "Cliente no encontrado";

    public CustomerNotFoundException() {
        super(DEFAULT_MESSAGE);
    }

    public CustomerNotFoundException(String message) {
        super(message);
    }

    public CustomerNotFoundException(Long id) {
        super(String.format("Cliente con ID %d no encontrado", id));
    }

    public CustomerNotFoundException(String field, String value) {
        super(String.format("Cliente con %s '%s' no encontrado", field, value));
    }
}
