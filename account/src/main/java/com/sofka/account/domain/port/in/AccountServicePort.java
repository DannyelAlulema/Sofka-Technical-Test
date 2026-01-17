package com.sofka.account.domain.port.in;

import com.sofka.account.domain.model.Account;

import java.util.List;

public interface AccountServicePort {

    Account createAccount(Account account);

    Account updateAccount(Long id, Account account);

    Account patchAccount(Long id, Account account);

    Account getAccountById(Long id);

    Account getAccountByNumeroCuenta(String numeroCuenta);

    List<Account> getAllAccounts();

    List<Account> getAccountsByClienteId(String clienteId);

    void deleteAccount(Long id);
}
