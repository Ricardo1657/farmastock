package com.farmastock.defensa.venta.infrastructure.adapter.out.persistence;
import com.farmastock.defensa.venta.domain.model.Venta;
import com.farmastock.defensa.venta.domain.port.out.VentaRepositoryPort;
import com.farmastock.defensa.venta.infrastructure.adapter.out.persistence.entity.VentaJpaEntity;
import com.farmastock.defensa.venta.infrastructure.adapter.out.persistence.mapper.VentaPersistenceMapper;
import com.farmastock.defensa.venta.infrastructure.adapter.out.persistence.repository.VentaJpaRepository;
import org.springframework.stereotype.Component;
import org.springframework.data.domain.Sort;
import java.util.*;
@Component
public class VentaPersistenceAdapter implements VentaRepositoryPort {
    private final VentaJpaRepository repository;
    
    @jakarta.persistence.PersistenceContext private jakarta.persistence.EntityManager entityManager;

    public VentaPersistenceAdapter(VentaJpaRepository repository) { this.repository = repository; }
    public List<Venta> listar() { return repository.findAll(Sort.by(Sort.Direction.DESC, "id")).stream().map(VentaPersistenceMapper::toDomain).toList(); }
    public Optional<Venta> buscar(Long id) { return repository.findById(id).map(VentaPersistenceMapper::toDomain); }
    public Optional<Venta> bloquear(Long id) { return repository.bloquear(id).map(VentaPersistenceMapper::toDomain); }
    public Venta guardar(Venta modelo) {
        var e = modelo.getId() == null ? new VentaJpaEntity() : repository.findById(modelo.getId()).orElseThrow();
        e.setCliente(entityManager.getReference(com.farmastock.defensa.cliente.infrastructure.adapter.out.persistence.entity.ClienteJpaEntity.class, modelo.getClienteId()));
        VentaPersistenceMapper.copiar(modelo, e);
        return VentaPersistenceMapper.toDomain(repository.saveAndFlush(e));
    }
    public void eliminar(Long id) { repository.deleteById(id); repository.flush(); }
    public List<Venta> listarPorCliente(Long id) { return repository.findByCliente_IdOrderByIdDesc(id).stream().map(VentaPersistenceMapper::toDomain).toList(); }
}
