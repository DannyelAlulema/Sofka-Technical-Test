package com.sofka.account.infrastructure.adapter.out.persistence;

import com.sofka.account.infrastructure.adapter.out.persistence.entity.AccountJpaEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AccountJpaRepository extends JpaRepository<AccountJpaEntity, Long> {

    Optional<AccountJpaEntity> findByNumeroCuenta(String numeroCuenta);

    List<AccountJpaEntity> findByClienteId(String clienteId);

    boolean existsByNumeroCuenta(String numeroCuenta);

    List<AccountJpaEntity> findByEstadoTrue();
}
