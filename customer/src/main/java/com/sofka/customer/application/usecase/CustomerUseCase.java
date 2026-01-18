package com.sofka.customer.application.usecase;

import com.sofka.customer.domain.exception.CustomerNotFoundException;
import com.sofka.customer.domain.exception.DuplicateIdentificationException;
import com.sofka.customer.domain.model.Customer;
import com.sofka.customer.domain.port.in.CustomerServicePort;
import com.sofka.customer.domain.port.out.CustomerEventPublisherPort;
import com.sofka.customer.domain.port.out.CustomerRepositoryPort;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class CustomerUseCase implements CustomerServicePort {

    private final CustomerRepositoryPort customerRepository;
    private final CustomerEventPublisherPort eventPublisher;

    @Override
    public Customer createCustomer(Customer customer) {
        log.info("Creating new customer with identification: {}", customer.getIdentificacion());

        if (customerRepository.existsByIdentificacion(customer.getIdentificacion())) {
            throw new DuplicateIdentificationException(customer.getIdentificacion());
        }

        if (customer.getClienteId() == null || customer.getClienteId().isBlank()) {
            customer.setClienteId(generateClienteId());
        }

        if (customer.getEstado() == null) {
            customer.setEstado(true);
        }

        Customer savedCustomer = customerRepository.save(customer);

        eventPublisher.publishCustomerCreated(savedCustomer);

        log.info("Customer created successfully with ID: {}", savedCustomer.getCustomerId());
        return savedCustomer;
    }

    @Override
    public Customer updateCustomer(Long id, Customer customer) {
        log.info("Updating customer with ID: {}", id);

        Customer existingCustomer = customerRepository.findById(id)
                .orElseThrow(() -> new CustomerNotFoundException(id));

        if (!existingCustomer.getIdentificacion().equals(customer.getIdentificacion())
                && customerRepository.existsByIdentificacionAndIdNot(customer.getIdentificacion(), id)) {
            throw new DuplicateIdentificationException(customer.getIdentificacion());
        }

        existingCustomer.setNombre(customer.getNombre());
        existingCustomer.setGenero(customer.getGenero());
        existingCustomer.setEdad(customer.getEdad());
        existingCustomer.setIdentificacion(customer.getIdentificacion());
        existingCustomer.setDireccion(customer.getDireccion());
        existingCustomer.setTelefono(customer.getTelefono());
        existingCustomer.setContrasena(customer.getContrasena());
        existingCustomer.setEstado(customer.getEstado());

        Customer updatedCustomer = customerRepository.save(existingCustomer);

        eventPublisher.publishCustomerUpdated(updatedCustomer);

        log.info("Customer updated successfully with ID: {}", id);
        return updatedCustomer;
    }

    @Override
    public Customer patchCustomer(Long id, Customer customer) {
        log.info("Patching customer with ID: {}", id);

        Customer existingCustomer = customerRepository.findById(id)
                .orElseThrow(() -> new CustomerNotFoundException(id));

        if (customer.getNombre() != null) {
            existingCustomer.setNombre(customer.getNombre());
        }
        if (customer.getGenero() != null) {
            existingCustomer.setGenero(customer.getGenero());
        }
        if (customer.getEdad() != null) {
            existingCustomer.setEdad(customer.getEdad());
        }
        if (customer.getIdentificacion() != null) {
            if (!existingCustomer.getIdentificacion().equals(customer.getIdentificacion())
                    && customerRepository.existsByIdentificacionAndIdNot(customer.getIdentificacion(), id)) {
                throw new DuplicateIdentificationException(customer.getIdentificacion());
            }
            existingCustomer.setIdentificacion(customer.getIdentificacion());
        }
        if (customer.getDireccion() != null) {
            existingCustomer.setDireccion(customer.getDireccion());
        }
        if (customer.getTelefono() != null) {
            existingCustomer.setTelefono(customer.getTelefono());
        }
        if (customer.getContrasena() != null) {
            existingCustomer.setContrasena(customer.getContrasena());
        }
        if (customer.getEstado() != null) {
            existingCustomer.setEstado(customer.getEstado());
        }

        Customer patchedCustomer = customerRepository.save(existingCustomer);

        eventPublisher.publishCustomerUpdated(patchedCustomer);

        log.info("Customer patched successfully with ID: {}", id);
        return patchedCustomer;
    }

    @Override
    @Transactional(readOnly = true)
    public Customer getCustomerById(Long id) {
        log.debug("Fetching customer with ID: {}", id);
        return customerRepository.findById(id)
                .orElseThrow(() -> new CustomerNotFoundException(id));
    }

    @Override
    @Transactional(readOnly = true)
    public Customer getCustomerByClienteId(String clienteId) {
        log.debug("Fetching customer with clienteId: {}", clienteId);
        return customerRepository.findByClienteId(clienteId)
                .orElseThrow(() -> new CustomerNotFoundException("clienteId", clienteId));
    }

    @Override
    @Transactional(readOnly = true)
    public List<Customer> getAllCustomers() {
        log.debug("Fetching all customers");
        return customerRepository.findAll();
    }

    @Override
    public void deleteCustomer(Long id) {
        log.info("Deleting customer with ID: {}", id);

        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new CustomerNotFoundException(id));

        customerRepository.deleteById(id);

        eventPublisher.publishCustomerDeleted(id, customer.getClienteId());

        log.info("Customer deleted successfully with ID: {}", id);
    }

    private String generateClienteId() {
        return "CLI" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
}
