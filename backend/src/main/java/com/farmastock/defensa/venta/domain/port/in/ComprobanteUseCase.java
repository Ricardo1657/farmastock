package com.farmastock.defensa.venta.domain.port.in;
import com.farmastock.defensa.venta.domain.model.Comprobante;
public interface ComprobanteUseCase {
    Comprobante adjuntar(Long ventaId, byte[] contenido);
    Comprobante obtener(Long ventaId);
}
