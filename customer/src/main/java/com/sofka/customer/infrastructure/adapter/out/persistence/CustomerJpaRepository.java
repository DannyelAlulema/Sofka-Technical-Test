package com.sofka.customer.infrastructure.adapter.out.persistence;

import com.sofka.customer.infrastructure.adapter.out.persistence.entity.CustomerJpaEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CustomerJpaRepository extends JpaRepository<CustomerJpaEntity, Long> {

    Optional<CustomerJpaEntity> findByClienteId(String clienteId);

    Optional<CustomerJpaEntity> findByPersonaIdentificacion(String identificacion);

    List<CustomerJpaEntity> findByEstadoTrue();

    boolean existsByPersonaIdentificacion(String identificacion);

    boolean existsByPersonaIdentificacionAndIdNot(String identificacion, Long id);

    boolean existsByClienteId(String clienteId);

    @Query("SELECT c FROM CustomerJpaEntity c ORDER BY c.persona.nombre ASC")
    List<CustomerJpaEntity> findAllOrderByNombreAsc();
}
