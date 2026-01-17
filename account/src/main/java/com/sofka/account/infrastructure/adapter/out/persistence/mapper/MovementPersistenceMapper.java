package com.sofka.account.infrastructure.adapter.out.persistence.mapper;

import com.sofka.account.domain.model.Movement;
import com.sofka.account.infrastructure.adapter.out.persistence.entity.MovementJpaEntity;
import org.mapstruct.Mapper;
import org.mapstruct.MappingConstants;

import java.util.List;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING)
public interface MovementPersistenceMapper {

    Movement toDomain(MovementJpaEntity entity);

    MovementJpaEntity toEntity(Movement domain);

    List<Movement> toDomainList(List<MovementJpaEntity> entities);
}
