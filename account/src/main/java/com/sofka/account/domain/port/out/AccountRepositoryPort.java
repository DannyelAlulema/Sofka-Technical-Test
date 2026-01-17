package com.sofka.account.domain.port.out;

import com.sofka.account.domain.model.Account;

import java.util.List;
import java.util.Optional;

public interface AccountRepositoryPort {

    Account save(Account account);

    Optional<Account> findById(Long id);

    Optional<Account> findByNumeroCuenta(String numeroCuenta);

    List<Account> findAll();

    List<Account> findByClienteId(String clienteId);

    void deleteById(Long id);

    boolean existsByNumeroCuenta(String numeroCuenta);
}
