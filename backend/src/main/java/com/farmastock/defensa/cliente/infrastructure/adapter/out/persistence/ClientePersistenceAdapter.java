package com.farmastock.defensa.cliente.infrastructure.adapter.out.persistence;
import com.farmastock.defensa.cliente.domain.model.Cliente;
import com.farmastock.defensa.cliente.domain.port.out.ClienteRepositoryPort;
import com.farmastock.defensa.cliente.infrastructure.adapter.out.persistence.entity.ClienteJpaEntity;
import com.farmastock.defensa.cliente.infrastructure.adapter.out.persistence.mapper.ClientePersistenceMapper;
import com.farmastock.defensa.cliente.infrastructure.adapter.out.persistence.repository.ClienteJpaRepository;
import org.springframework.stereotype.Component;
import org.springframework.data.domain.Sort;
import java.util.*;
@Component
public class ClientePersistenceAdapter implements ClienteRepositoryPort {
    private final ClienteJpaRepository repository;
    
    public ClientePersistenceAdapter(ClienteJpaRepository repository) { this.repository = repository; }
    public List<Cliente> listar() { return repository.findAll(Sort.by(Sort.Direction.ASC, "id")).stream().map(ClientePersistenceMapper::toDomain).toList(); }
    public Optional<Cliente> buscar(Long id) { return repository.findById(id).map(ClientePersistenceMapper::toDomain); }
    public Optional<Cliente> bloquear(Long id) { return repository.bloquear(id).map(ClientePersistenceMapper::toDomain); }
    public Cliente guardar(Cliente modelo) {
        var e = modelo.getId() == null ? new ClienteJpaEntity() : repository.findById(modelo.getId()).orElseThrow();
        
        ClientePersistenceMapper.copiar(modelo, e);
        return ClientePersistenceMapper.toDomain(repository.saveAndFlush(e));
    }
    public void eliminar(Long id) { repository.deleteById(id); repository.flush(); }
    public boolean existeDocumento(String documento, Long excluirId) { return repository.existeDocumento(documento, excluirId); }
    public boolean tieneVentas(Long id) { return repository.tieneVentas(id); }
}
