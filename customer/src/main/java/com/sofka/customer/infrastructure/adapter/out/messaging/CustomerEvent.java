package com.sofka.customer.infrastructure.adapter.out.messaging;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerEvent {

    public enum EventType {
        CREATED,
        UPDATED,
        DELETED
    }

    private EventType eventType;
    private Long customerId;
    private String clienteId;
    private String nombre;
    private String identificacion;
    private Boolean estado;
    private LocalDateTime timestamp;

    public static CustomerEvent created(Long customerId, String clienteId, String nombre,
            String identificacion, Boolean estado) {
        return CustomerEvent.builder()
                .eventType(EventType.CREATED)
                .customerId(customerId)
                .clienteId(clienteId)
                .nombre(nombre)
                .identificacion(identificacion)
                .estado(estado)
                .timestamp(LocalDateTime.now())
                .build();
    }

    public static CustomerEvent updated(Long customerId, String clienteId, String nombre,
            String identificacion, Boolean estado) {
        return CustomerEvent.builder()
                .eventType(EventType.UPDATED)
                .customerId(customerId)
                .clienteId(clienteId)
                .nombre(nombre)
                .identificacion(identificacion)
                .estado(estado)
                .timestamp(LocalDateTime.now())
                .build();
    }

    public static CustomerEvent deleted(Long customerId, String clienteId) {
        return CustomerEvent.builder()
                .eventType(EventType.DELETED)
                .customerId(customerId)
                .clienteId(clienteId)
                .timestamp(LocalDateTime.now())
                .build();
    }
}
