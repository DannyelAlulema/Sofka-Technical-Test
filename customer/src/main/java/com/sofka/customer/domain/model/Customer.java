package com.sofka.customer.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;

@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class Customer extends Person {

    private Long customerId;
    private String clienteId;
    private String contrasena;
    @Builder.Default
    private Boolean estado = true;

    public boolean isActive() {
        return Boolean.TRUE.equals(estado);
    }

    public void activate() {
        this.estado = true;
    }

    public void deactivate() {
        this.estado = false;
    }

    @Override
    public boolean isValid() {
        return super.isValid()
                && clienteId != null && !clienteId.isBlank()
                && contrasena != null && !contrasena.isBlank();
    }

    public String getDisplayName() {
        return getNombre();
    }
}
