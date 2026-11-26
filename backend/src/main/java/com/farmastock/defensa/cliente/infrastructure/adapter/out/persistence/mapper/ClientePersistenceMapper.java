package com.farmastock.defensa.cliente.infrastructure.adapter.out.persistence.mapper;
import com.farmastock.defensa.cliente.domain.model.Cliente;
import com.farmastock.defensa.cliente.infrastructure.adapter.out.persistence.entity.ClienteJpaEntity;
public final class ClientePersistenceMapper {
    private ClientePersistenceMapper() {}
    public static Cliente toDomain(ClienteJpaEntity e) { return new Cliente(e.getId(), e.getNombre(), e.getApellido(), e.getDocumento(), e.getTelefono(), e.getEmail(), e.isActivo()); }
    public static void copiar(Cliente m, ClienteJpaEntity e) {
        e.setNombre(m.getNombre());
        e.setApellido(m.getApellido());
        e.setDocumento(m.getDocumento());
        e.setTelefono(m.getTelefono());
        e.setEmail(m.getEmail());
        e.setActivo(m.isActivo());
    }
}
