package com.sofka.customer.application.mapper;

import com.sofka.customer.application.dto.CreateCustomerCommand;
import com.sofka.customer.application.dto.CustomerResponse;
import com.sofka.customer.application.dto.UpdateCustomerCommand;
import com.sofka.customer.domain.model.Customer;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;

import java.util.List;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING)
public interface CustomerMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "customerId", ignore = true)
    @Mapping(target = "clienteId", ignore = true)
    Customer toDomain(CreateCustomerCommand command);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "customerId", ignore = true)
    @Mapping(target = "clienteId", ignore = true)
    Customer toDomain(UpdateCustomerCommand command);

    @Mapping(source = "customerId", target = "id")
    CustomerResponse toResponse(Customer customer);

    List<CustomerResponse> toResponseList(List<Customer> customers);
}
