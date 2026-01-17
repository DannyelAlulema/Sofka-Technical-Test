package com.sofka.account.infrastructure.adapter.out.persistence;

import com.sofka.account.domain.model.Movement;
import com.sofka.account.domain.port.out.MovementRepositoryPort;
import com.sofka.account.infrastructure.adapter.out.persistence.entity.MovementJpaEntity;
import com.sofka.account.infrastructure.adapter.out.persistence.mapper.MovementPersistenceMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class MovementRepositoryAdapter implements MovementRepositoryPort {

    private final MovementJpaRepository jpaRepository;
    private final MovementPersistenceMapper mapper;

    @Override
    public Movement save(Movement movement) {
        MovementJpaEntity entity = mapper.toEntity(movement);
        MovementJpaEntity savedEntity = jpaRepository.save(entity);
        return mapper.toDomain(savedEntity);
    }

    @Override
    public Optional<Movement> findById(Long id) {
        return jpaRepository.findById(id).map(mapper::toDomain);
    }

    @Override
    public List<Movement> findByCuentaId(Long cuentaId) {
        if (cuentaId == null) {
            return Collections.emptyList();
        }
        return mapper.toDomainList(jpaRepository.findByCuentaIdOrderByFechaDesc(cuentaId));
    }

    @Override
    public List<Movement> findByCuentaIdAndFechaBetween(Long cuentaId, LocalDateTime startDate, LocalDateTime endDate) {
        return mapper.toDomainList(
                jpaRepository.findByCuentaIdAndFechaBetweenOrderByFechaDesc(cuentaId, startDate, endDate));
    }

    @Override
    public List<Movement> findByClienteIdAndFechaBetween(String clienteId, LocalDateTime startDate,
            LocalDateTime endDate) {
        return mapper.toDomainList(
                jpaRepository.findByClienteIdAndFechaBetween(clienteId, startDate, endDate));
    }

    @Override
    public void deleteById(Long id) {
        jpaRepository.deleteById(id);
    }
}
