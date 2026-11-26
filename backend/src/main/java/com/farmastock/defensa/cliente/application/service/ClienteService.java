package com.farmastock.defensa.cliente.application.service;
import com.farmastock.defensa.cliente.domain.model.Cliente;
import com.farmastock.defensa.cliente.domain.port.in.ClienteUseCase;
import com.farmastock.defensa.cliente.domain.port.out.ClienteRepositoryPort;
import com.farmastock.defensa.shared.domain.ReglaNegocioException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service @Transactional(readOnly = true)
public class ClienteService implements ClienteUseCase {
    private final ClienteRepositoryPort repository;
    public ClienteService(ClienteRepositoryPort repository) { this.repository = repository; }
    public List<Cliente> listar() { return repository.listar(); }
    public Cliente obtener(Long id) { return repository.buscar(id).orElseThrow(() -> ReglaNegocioException.noExiste("Cliente", id)); }
    @Transactional public Cliente guardar(Long id, Cliente datos) {
        if (id != null) repository.bloquear(id).orElseThrow(() -> ReglaNegocioException.noExiste("Cliente", id));
        if (repository.existeDocumento(datos.getDocumento(), id)) throw ReglaNegocioException.conflicto("El documento ya está registrado");
        return repository.guardar(new Cliente(id, datos.getNombre(), datos.getApellido(), datos.getDocumento(), datos.getTelefono(), datos.getEmail(), datos.isActivo()));
    }
    @Transactional public Cliente validarActivo(Long id) {
        var cliente = repository.bloquear(id).orElseThrow(() -> ReglaNegocioException.noExiste("Cliente", id));
        if (!cliente.isActivo()) throw ReglaNegocioException.conflicto("El cliente debe estar activo");
        return cliente;
    }
    @Transactional public void eliminar(Long id) {
        repository.bloquear(id).orElseThrow(() -> ReglaNegocioException.noExiste("Cliente", id));
        if (repository.tieneVentas(id)) throw ReglaNegocioException.conflicto("El cliente tiene ventas asociadas. Puede inactivarlo, pero no eliminarlo");
        repository.eliminar(id);
    }
}
