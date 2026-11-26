package com.farmastock.defensa.cliente.domain.port.out;
import com.farmastock.defensa.cliente.domain.model.Cliente;
import java.util.List;
import java.util.Optional;
public interface ClienteRepositoryPort {
    List<Cliente> listar();
    Optional<Cliente> buscar(Long id);
    Optional<Cliente> bloquear(Long id);
    Cliente guardar(Cliente modelo);
    void eliminar(Long id);
    boolean existeDocumento(String documento, Long excluirId); boolean tieneVentas(Long id);
}
