package com.sofka.customer.infrastructure.adapter.out.persistence;

import com.sofka.customer.domain.model.Customer;
import com.sofka.customer.domain.port.out.CustomerRepositoryPort;
import com.sofka.customer.infrastructure.adapter.out.persistence.entity.CustomerJpaEntity;
import com.sofka.customer.infrastructure.adapter.out.persistence.mapper.CustomerPersistenceMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class CustomerRepositoryAdapter implements CustomerRepositoryPort {

    private final CustomerJpaRepository jpaRepository;
    private final CustomerPersistenceMapper mapper;

    @Override
    public Customer save(Customer customer) {
        CustomerJpaEntity entity;
        
        if (customer.getCustomerId() != null) {
            Optional<CustomerJpaEntity> existingEntity = jpaRepository.findById(customer.getCustomerId());
            if (existingEntity.isPresent()) {
                entity = mapper.toEntity(customer);
                entity.getPersona().setId(existingEntity.get().getPersona().getId());
            } else {
                entity = mapper.toEntity(customer);
            }
        } else {
            entity = mapper.toEntity(customer);
        }
        
        CustomerJpaEntity savedEntity = jpaRepository.save(entity);
        return mapper.toDomain(savedEntity);
    }

    @Override
    public Optional<Customer> findById(Long id) {
        return jpaRepository.findById(id)
                .map(mapper::toDomain);
    }

    @Override
    public Optional<Customer> findByClienteId(String clienteId) {
        return jpaRepository.findByClienteId(clienteId)
                .map(mapper::toDomain);
    }

    @Override
    public Optional<Customer> findByIdentificacion(String identificacion) {
        return jpaRepository.findByPersonaIdentificacion(identificacion)
                .map(mapper::toDomain);
    }

    @Override
    public List<Customer> findAll() {
        return mapper.toDomainList(jpaRepository.findAllOrderByNombreAsc());
    }

    @Override
    public List<Customer> findAllActive() {
        return mapper.toDomainList(jpaRepository.findByEstadoTrue());
    }

    @Override
    public void deleteById(Long id) {
        jpaRepository.deleteById(id);
    }

    @Override
    public boolean existsByIdentificacion(String identificacion) {
        return jpaRepository.existsByPersonaIdentificacion(identificacion);
    }

    @Override
    public boolean existsByIdentificacionAndIdNot(String identificacion, Long id) {
        return jpaRepository.existsByPersonaIdentificacionAndIdNot(identificacion, id);
    }

    @Override
    public boolean existsByClienteId(String clienteId) {
        return jpaRepository.existsByClienteId(clienteId);
    }
}
