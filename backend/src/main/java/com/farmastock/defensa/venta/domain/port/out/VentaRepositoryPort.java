package com.farmastock.defensa.venta.domain.port.out;
import com.farmastock.defensa.venta.domain.model.Venta;
import java.util.List;
import java.util.Optional;
public interface VentaRepositoryPort {
    List<Venta> listar();
    Optional<Venta> buscar(Long id);
    Optional<Venta> bloquear(Long id);
    Venta guardar(Venta modelo);
    void eliminar(Long id);
    List<Venta> listarPorCliente(Long clienteId);
}
