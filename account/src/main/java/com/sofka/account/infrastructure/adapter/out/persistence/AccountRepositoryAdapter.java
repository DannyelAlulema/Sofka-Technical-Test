package com.sofka.account.infrastructure.adapter.out.persistence;

import com.sofka.account.domain.model.Account;
import com.sofka.account.domain.port.out.AccountRepositoryPort;
import com.sofka.account.infrastructure.adapter.out.persistence.entity.AccountJpaEntity;
import com.sofka.account.infrastructure.adapter.out.persistence.mapper.AccountPersistenceMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class AccountRepositoryAdapter implements AccountRepositoryPort {

    private final AccountJpaRepository jpaRepository;
    private final AccountPersistenceMapper mapper;

    @Override
    public Account save(Account account) {
        AccountJpaEntity entity = mapper.toEntity(account);
        AccountJpaEntity savedEntity = jpaRepository.save(entity);
        return mapper.toDomain(savedEntity);
    }

    @Override
    public Optional<Account> findById(Long id) {
        return jpaRepository.findById(id).map(mapper::toDomain);
    }

    @Override
    public Optional<Account> findByNumeroCuenta(String numeroCuenta) {
        return jpaRepository.findByNumeroCuenta(numeroCuenta).map(mapper::toDomain);
    }

    @Override
    public List<Account> findAll() {
        return mapper.toDomainList(jpaRepository.findAll());
    }

    @Override
    public List<Account> findByClienteId(String clienteId) {
        return mapper.toDomainList(jpaRepository.findByClienteId(clienteId));
    }

    @Override
    public void deleteById(Long id) {
        jpaRepository.deleteById(id);
    }

    @Override
    public boolean existsByNumeroCuenta(String numeroCuenta) {
        return jpaRepository.existsByNumeroCuenta(numeroCuenta);
    }
}
