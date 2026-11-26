package com.farmastock.defensa.venta.infrastructure.adapter.out.persistence.repository;
import com.farmastock.defensa.venta.infrastructure.adapter.out.persistence.entity.VentaJpaEntity;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;
import java.util.*;
public interface VentaJpaRepository extends JpaRepository<VentaJpaEntity, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select e from VentaJpaEntity e where e.id = :id")
    Optional<VentaJpaEntity> bloquear(@Param("id") Long id);
        List<VentaJpaEntity> findByCliente_IdOrderByIdDesc(Long clienteId);

}
