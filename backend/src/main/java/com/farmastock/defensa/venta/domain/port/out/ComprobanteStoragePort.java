package com.farmastock.defensa.venta.domain.port.out;
import com.farmastock.defensa.venta.domain.model.Comprobante;
import java.util.Optional;
/** Contrato de almacenamiento: hoy es una carpeta local; mañana podría ser un bucket. */
public interface ComprobanteStoragePort {
    void guardar(Comprobante comprobante);
    Optional<Comprobante> buscar(Long ventaId);
}
