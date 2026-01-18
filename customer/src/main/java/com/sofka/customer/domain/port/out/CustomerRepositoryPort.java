package com.sofka.customer.domain.port.out;

import com.sofka.customer.domain.model.Customer;

import java.util.List;
import java.util.Optional;

public interface CustomerRepositoryPort {
    Customer save(Customer customer);

    Optional<Customer> findById(Long id);

    Optional<Customer> findByClienteId(String clienteId);

    Optional<Customer> findByIdentificacion(String identificacion);

    List<Customer> findAll();

    List<Customer> findAllActive();

    void deleteById(Long id);

    boolean existsByIdentificacion(String identificacion);

    boolean existsByIdentificacionAndIdNot(String identificacion, Long id);

    boolean existsByClienteId(String clienteId);
}
