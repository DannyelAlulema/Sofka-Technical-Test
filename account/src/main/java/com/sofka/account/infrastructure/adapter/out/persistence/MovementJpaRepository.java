package com.sofka.account.infrastructure.adapter.out.persistence;

import com.sofka.account.infrastructure.adapter.out.persistence.entity.MovementJpaEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface MovementJpaRepository extends JpaRepository<MovementJpaEntity, Long> {

        List<MovementJpaEntity> findByCuentaIdOrderByFechaDesc(Long cuentaId);

        List<MovementJpaEntity> findByCuentaIdAndFechaBetweenOrderByFechaDesc(
                        Long cuentaId, LocalDateTime startDate, LocalDateTime endDate);

        @Query("SELECT m FROM MovementJpaEntity m JOIN AccountJpaEntity a ON m.cuentaId = a.id " +
                        "WHERE a.clienteId = :clienteId AND m.fecha BETWEEN :startDate AND :endDate " +
                        "ORDER BY m.fecha DESC")
        List<MovementJpaEntity> findByClienteIdAndFechaBetween(
                        @Param("clienteId") String clienteId,
                        @Param("startDate") LocalDateTime startDate,
                        @Param("endDate") LocalDateTime endDate);
}
