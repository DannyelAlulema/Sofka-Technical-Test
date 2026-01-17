package com.sofka.customer.domain.port.out;

import com.sofka.customer.domain.model.Customer;

public interface CustomerEventPublisherPort {
    void publishCustomerCreated(Customer customer);

    void publishCustomerUpdated(Customer customer);

    void publishCustomerDeleted(Long customerId, String clienteId);
}
