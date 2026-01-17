package com.sofka.account.infrastructure.adapter.out.persistence.mapper;

import com.sofka.account.domain.model.Account;
import com.sofka.account.infrastructure.adapter.out.persistence.entity.AccountJpaEntity;
import org.mapstruct.Mapper;
import org.mapstruct.MappingConstants;

import java.util.List;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING)
public interface AccountPersistenceMapper {

    Account toDomain(AccountJpaEntity entity);

    AccountJpaEntity toEntity(Account domain);

    List<Account> toDomainList(List<AccountJpaEntity> entities);
}
