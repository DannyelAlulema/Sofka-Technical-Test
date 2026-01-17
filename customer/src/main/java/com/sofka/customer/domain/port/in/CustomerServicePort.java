package com.sofka.customer.domain.port.in;

import com.sofka.customer.domain.model.Customer;

import java.util.List;

public interface CustomerServicePort {
    Customer createCustomer(Customer customer);

    Customer updateCustomer(Long id, Customer customer);

    Customer patchCustomer(Long id, Customer customer);

    Customer getCustomerById(Long id);

    Customer getCustomerByClienteId(String clienteId);

    List<Customer> getAllCustomers();

    void deleteCustomer(Long id);
}
