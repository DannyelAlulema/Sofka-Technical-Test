package com.sofka.customer.application.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CustomerResponse {

    private Long id;
    private String clienteId;
    private String nombre;
    private String genero;
    private Integer edad;
    private String identificacion;
    private String direccion;
    private String telefono;
    private Boolean estado;

    public static CustomerResponse minimal(Long id, String clienteId, String nombre, Boolean estado) {
        return CustomerResponse.builder()
                .id(id)
                .clienteId(clienteId)
                .nombre(nombre)
                .estado(estado)
                .build();
    }
}
