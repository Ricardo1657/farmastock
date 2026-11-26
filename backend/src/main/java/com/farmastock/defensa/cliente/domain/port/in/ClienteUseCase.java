package com.farmastock.defensa.cliente.domain.port.in;
import com.farmastock.defensa.cliente.domain.model.Cliente;
import java.util.List;
public interface ClienteUseCase {
    List<Cliente> listar();
    Cliente obtener(Long id);
    Cliente guardar(Long id, Cliente datos);
    void eliminar(Long id);
    Cliente validarActivo(Long id);
}
