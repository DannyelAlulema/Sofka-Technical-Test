package com.sofka.account.application.mapper;

import com.sofka.account.application.dto.AccountResponse;
import com.sofka.account.application.dto.CreateAccountCommand;
import com.sofka.account.domain.model.Account;
import com.sofka.account.domain.model.AccountType;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import org.mapstruct.Named;

import java.util.List;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING)
public interface AccountMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "saldoActual", source = "saldoInicial")
    @Mapping(target = "tipoCuenta", source = "tipoCuenta", qualifiedByName = "stringToAccountType")
    Account toDomain(CreateAccountCommand command);

    @Mapping(target = "tipoCuenta", source = "tipoCuenta", qualifiedByName = "accountTypeToString")
    AccountResponse toResponse(Account account);

    List<AccountResponse> toResponseList(List<Account> accounts);

    @Named("stringToAccountType")
    default AccountType stringToAccountType(String tipo) {
        if (tipo == null)
            return null;
        return AccountType.fromString(tipo);
    }

    @Named("accountTypeToString")
    default String accountTypeToString(AccountType tipo) {
        return tipo != null ? tipo.getDisplayName() : null;
    }
}
