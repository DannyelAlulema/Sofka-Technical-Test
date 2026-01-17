package com.sofka.customer.infrastructure.adapter.out.persistence.mapper;

import com.sofka.customer.domain.model.Customer;
import com.sofka.customer.infrastructure.adapter.out.persistence.entity.CustomerJpaEntity;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;

import java.util.List;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING)
public interface CustomerPersistenceMapper {

    @Mapping(source = "id", target = "customerId")
    @Mapping(source = "persona.nombre", target = "nombre")
    @Mapping(source = "persona.genero", target = "genero")
    @Mapping(source = "persona.edad", target = "edad")
    @Mapping(source = "persona.identificacion", target = "identificacion")
    @Mapping(source = "persona.direccion", target = "direccion")
    @Mapping(source = "persona.telefono", target = "telefono")
    Customer toDomain(CustomerJpaEntity entity);

    @Mapping(source = "customerId", target = "id")
    @Mapping(source = "nombre", target = "persona.nombre")
    @Mapping(source = "genero", target = "persona.genero")
    @Mapping(source = "edad", target = "persona.edad")
    @Mapping(source = "identificacion", target = "persona.identificacion")
    @Mapping(source = "direccion", target = "persona.direccion")
    @Mapping(source = "telefono", target = "persona.telefono")
    @Mapping(target = "persona.id", ignore = true)
    @Mapping(target = "persona.createdAt", ignore = true)
    @Mapping(target = "persona.updatedAt", ignore = true)
    CustomerJpaEntity toEntity(Customer domain);

    List<Customer> toDomainList(List<CustomerJpaEntity> entities);
}
