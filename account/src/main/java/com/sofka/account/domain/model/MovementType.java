package com.sofka.account.domain.model;

public enum MovementType {
    DEPOSITO("Depósito"),
    RETIRO("Retiro");

    private final String displayName;

    MovementType(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    public static MovementType fromString(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("El tipo de movimiento es obligatorio");
        }
        String normalized = value.toUpperCase()
                .replace("Ó", "O")
                .replace("É", "E");
        for (MovementType type : values()) {
            if (type.name().equals(normalized) || normalized.contains(type.name())) {
                return type;
            }
        }
        throw new IllegalArgumentException("Tipo de movimiento inválido: " + value);
    }
}
