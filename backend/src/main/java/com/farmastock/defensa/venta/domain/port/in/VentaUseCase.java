package com.farmastock.defensa.venta.domain.port.in;
import com.farmastock.defensa.venta.domain.model.Venta;
import java.math.BigDecimal;
import java.util.List;
public interface VentaUseCase {
    List<Venta> listar(Long clienteId);
    Venta obtener(Long id);
    Venta registrar(Long clienteId, String concepto, BigDecimal total);
    Venta actualizar(Long id, Long clienteId, String concepto, BigDecimal total);
    void eliminar(Long id);
    Venta confirmar(Long id);
    Venta anular(Long id, String motivo);
}
