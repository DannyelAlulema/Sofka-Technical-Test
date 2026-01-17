package com.sofka.account.application.usecase;

import com.sofka.account.domain.exception.AccountNotFoundException;
import com.sofka.account.domain.model.Account;
import com.sofka.account.domain.port.in.AccountServicePort;
import com.sofka.account.domain.port.out.AccountRepositoryPort;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class AccountUseCase implements AccountServicePort {

    private final AccountRepositoryPort accountRepository;

    @Override
    public Account createAccount(Account account) {
        log.info("Creating new account: {}", account.getNumeroCuenta());

        if (accountRepository.existsByNumeroCuenta(account.getNumeroCuenta())) {
            throw new IllegalArgumentException("Ya existe una cuenta con el número: " + account.getNumeroCuenta());
        }

        if (account.getEstado() == null) {
            account.setEstado(true);
        }
        if (account.getSaldoActual() == null) {
            account.setSaldoActual(account.getSaldoInicial());
        }

        Account savedAccount = accountRepository.save(account);
        log.info("Account created successfully: {}", savedAccount.getId());
        return savedAccount;
    }

    @Override
    public Account updateAccount(Long id, Account account) {
        log.info("Updating account: {}", id);

        Account existingAccount = accountRepository.findById(id)
                .orElseThrow(() -> new AccountNotFoundException(id));

        existingAccount.setNumeroCuenta(account.getNumeroCuenta());
        existingAccount.setTipoCuenta(account.getTipoCuenta());
        existingAccount.setEstado(account.getEstado());
        existingAccount.setClienteId(account.getClienteId());

        Account updatedAccount = accountRepository.save(existingAccount);
        log.info("Account updated: {}", id);
        return updatedAccount;
    }

    @Override
    public Account patchAccount(Long id, Account account) {
        log.info("Patching account: {}", id);

        Account existingAccount = accountRepository.findById(id)
                .orElseThrow(() -> new AccountNotFoundException(id));

        if (account.getNumeroCuenta() != null) {
            existingAccount.setNumeroCuenta(account.getNumeroCuenta());
        }
        if (account.getTipoCuenta() != null) {
            existingAccount.setTipoCuenta(account.getTipoCuenta());
        }
        if (account.getEstado() != null) {
            existingAccount.setEstado(account.getEstado());
        }
        if (account.getClienteId() != null) {
            existingAccount.setClienteId(account.getClienteId());
        }

        Account patchedAccount = accountRepository.save(existingAccount);
        log.info("Account patched: {}", id);
        return patchedAccount;
    }

    @Override
    @Transactional(readOnly = true)
    public Account getAccountById(Long id) {
        return accountRepository.findById(id)
                .orElseThrow(() -> new AccountNotFoundException(id));
    }

    @Override
    @Transactional(readOnly = true)
    public Account getAccountByNumeroCuenta(String numeroCuenta) {
        return accountRepository.findByNumeroCuenta(numeroCuenta)
                .orElseThrow(() -> new AccountNotFoundException("numeroCuenta", numeroCuenta));
    }

    @Override
    @Transactional(readOnly = true)
    public List<Account> getAllAccounts() {
        return accountRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Account> getAccountsByClienteId(String clienteId) {
        return accountRepository.findByClienteId(clienteId);
    }

    @Override
    public void deleteAccount(Long id) {
        log.info("Deleting account: {}", id);

        if (!accountRepository.findById(id).isPresent()) {
            throw new AccountNotFoundException(id);
        }

        accountRepository.deleteById(id);
        log.info("Account deleted: {}", id);
    }
}
