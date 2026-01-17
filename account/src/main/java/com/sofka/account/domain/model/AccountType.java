package com.sofka.account.domain.model;

public enum AccountType {
    AHORRO("Ahorro"),
    CORRIENTE("Corriente");

    private final String displayName;

    AccountType(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    public static AccountType fromString(String value) {
        if (value == null) {
            return null;
        }
        String normalized = value.toUpperCase().replace("S", "");
        for (AccountType type : values()) {
            if (type.name().equals(normalized) || type.name().equals(value.toUpperCase())) {
                return type;
            }
        }
        return valueOf(value.toUpperCase());
    }
}
