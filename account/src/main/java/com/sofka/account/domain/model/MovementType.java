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
}
