package com.farmastock.defensa.venta.application.service;

import com.farmastock.defensa.shared.domain.ReglaNegocioException;
import com.farmastock.defensa.venta.domain.model.Comprobante;
import com.farmastock.defensa.venta.domain.port.in.ComprobanteUseCase;
import com.farmastock.defensa.venta.domain.port.in.VentaUseCase;
import com.farmastock.defensa.venta.domain.port.out.ComprobanteStoragePort;
import org.springframework.stereotype.Service;

/** Valida que la venta exista (404) mediante su caso de uso y delega el archivo al puerto de salida. */
@Service
public class ComprobanteService implements ComprobanteUseCase {
    private final VentaUseCase ventas;
    private final ComprobanteStoragePort storage;

    public ComprobanteService(VentaUseCase ventas, ComprobanteStoragePort storage) {
        this.ventas = ventas;
        this.storage = storage;
    }

    @Override
    public Comprobante adjuntar(Long ventaId, byte[] contenido) {
        ventas.obtener(ventaId);
        Comprobante comprobante = Comprobante.desdeBytes(ventaId, contenido);
        storage.guardar(comprobante);
        return comprobante;
    }

    @Override
    public Comprobante obtener(Long ventaId) {
        ventas.obtener(ventaId);
        return storage.buscar(ventaId)
            .orElseThrow(() -> new ReglaNegocioException(404, "La venta #" + ventaId + " no tiene comprobante"));
    }
}
