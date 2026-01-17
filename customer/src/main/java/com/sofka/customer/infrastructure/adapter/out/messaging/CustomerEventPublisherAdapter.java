package com.sofka.customer.infrastructure.adapter.out.messaging;

import com.sofka.customer.domain.model.Customer;
import com.sofka.customer.domain.port.out.CustomerEventPublisherPort;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class CustomerEventPublisherAdapter implements CustomerEventPublisherPort {

    private final RabbitTemplate rabbitTemplate;

    @Value("${app.rabbitmq.exchange}")
    private String exchange;

    @Value("${app.rabbitmq.routing-key}")
    private String routingKey;

    @Override
    public void publishCustomerCreated(Customer customer) {
        CustomerEvent event = CustomerEvent.created(
                customer.getCustomerId(),
                customer.getClienteId(),
                customer.getNombre(),
                customer.getIdentificacion(),
                customer.getEstado());
        publishEvent(event);
        log.info("Published CREATED event for customer: {}", customer.getClienteId());
    }

    @Override
    public void publishCustomerUpdated(Customer customer) {
        CustomerEvent event = CustomerEvent.updated(
                customer.getCustomerId(),
                customer.getClienteId(),
                customer.getNombre(),
                customer.getIdentificacion(),
                customer.getEstado());
        publishEvent(event);
        log.info("Published UPDATED event for customer: {}", customer.getClienteId());
    }

    @Override
    public void publishCustomerDeleted(Long customerId, String clienteId) {
        CustomerEvent event = CustomerEvent.deleted(customerId, clienteId);
        publishEvent(event);
        log.info("Published DELETED event for customer: {}", clienteId);
    }

    private void publishEvent(CustomerEvent event) {
        try {
            rabbitTemplate.convertAndSend(exchange, routingKey, event);
        } catch (Exception e) {
            log.error("Failed to publish customer event: {}", e.getMessage(), e);
        }
    }
}
