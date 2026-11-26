package com.farmastock.defensa.cliente.infrastructure.adapter.out.persistence.repository;
import com.farmastock.defensa.cliente.infrastructure.adapter.out.persistence.entity.ClienteJpaEntity;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;
import java.util.*;
public interface ClienteJpaRepository extends JpaRepository<ClienteJpaEntity, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select e from ClienteJpaEntity e where e.id = :id")
    Optional<ClienteJpaEntity> bloquear(@Param("id") Long id);
    
    @Query("select (count(c) > 0) from ClienteJpaEntity c where c.documento = :documento and (:excluirId is null or c.id <> :excluirId)")
    boolean existeDocumento(@Param("documento") String documento, @Param("excluirId") Long excluirId);
    @Query("select (count(v) > 0) from VentaJpaEntity v where v.cliente.id = :id")
    boolean tieneVentas(@Param("id") Long id);

}
