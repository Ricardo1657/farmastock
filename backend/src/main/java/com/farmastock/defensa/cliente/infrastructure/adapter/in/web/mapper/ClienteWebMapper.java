package com.farmastock.defensa.cliente.infrastructure.adapter.in.web.mapper;
import com.farmastock.defensa.cliente.domain.model.Cliente;
import com.farmastock.defensa.cliente.infrastructure.adapter.in.web.dto.*;
public final class ClienteWebMapper {
    private ClienteWebMapper() {}
    public static Cliente toDomain(ClienteRequest r) { return new Cliente(null, r.nombre(), r.apellido(), r.documento(), r.telefono(), r.email(), r.activo()); }
    public static ClienteResponse toResponse(Cliente c) { return new ClienteResponse(c.getId(), c.getNombre(), c.getApellido(), c.getDocumento(), c.getTelefono(), c.getEmail(), c.isActivo()); }
}
