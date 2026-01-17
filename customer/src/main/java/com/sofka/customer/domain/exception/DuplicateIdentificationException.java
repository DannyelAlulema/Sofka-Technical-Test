package com.sofka.customer.domain.exception;

public class DuplicateIdentificationException extends RuntimeException {

    private static final String DEFAULT_MESSAGE = "Ya existe un cliente con esta identificación";

    public DuplicateIdentificationException() {
        super(DEFAULT_MESSAGE);
    }

    public DuplicateIdentificationException(String identificacion) {
        super(String.format("Ya existe un cliente con la identificación: %s", identificacion));
    }
}
