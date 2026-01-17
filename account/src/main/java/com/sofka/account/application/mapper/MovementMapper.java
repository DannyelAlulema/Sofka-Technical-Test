package com.sofka.account.application.mapper;

import com.sofka.account.application.dto.MovementResponse;
import com.sofka.account.domain.model.Movement;
import com.sofka.account.domain.model.MovementType;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import org.mapstruct.Named;

import java.util.List;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING)
public interface MovementMapper {

    @Mapping(target = "tipoMovimiento", source = "tipoMovimiento", qualifiedByName = "movementTypeToString")
    @Mapping(target = "numeroCuenta", ignore = true)
    MovementResponse toResponse(Movement movement);

    List<MovementResponse> toResponseList(List<Movement> movements);

    @Named("movementTypeToString")
    default String movementTypeToString(MovementType tipo) {
        return tipo != null ? tipo.getDisplayName() : null;
    }

    @Named("stringToMovementType")
    default MovementType stringToMovementType(String tipo) {
        if (tipo == null)
            return null;
        if (tipo.toUpperCase().contains("DEPOSITO") || tipo.toUpperCase().contains("DEPÓSITO")) {
            return MovementType.DEPOSITO;
        }
        return MovementType.RETIRO;
    }
}
