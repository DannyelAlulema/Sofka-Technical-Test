package com.sofka.account.infrastructure.adapter.out.messaging;

import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.util.Map;

@Slf4j
@Component
public class CustomerEventListener {

    @RabbitListener(queues = "${app.rabbitmq.queue}")
    public void handleCustomerEvent(Map<String, Object> event) {
        log.info("Received customer event: {}", event);

        String eventType = (String) event.get("eventType");
        String clienteId = (String) event.get("clienteId");

        switch (eventType) {
            case "CREATED" -> log.info("Customer created: {}", clienteId);
            case "UPDATED" -> log.info("Customer updated: {}", clienteId);
            case "DELETED" -> handleCustomerDeleted(clienteId);
            default -> log.warn("Unknown event type: {}", eventType);
        }
    }

    private void handleCustomerDeleted(String clienteId) {
        log.info("Customer deleted: {}. Would deactivate related accounts.", clienteId);
    }
}
