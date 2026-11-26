package com.farmastock.defensa.venta.domain.model;

import java.math.BigDecimal;
import java.time.LocalDate;
import com.farmastock.defensa.shared.domain.ReglaNegocioException;

/** La referencia al padre es un identificador, sin anotaciones de persistencia. */
public final class Venta {
    private final Long id;
    private final Long clienteId;
    private final String concepto;
    private final BigDecimal total;
    private final LocalDate fecha;
    private final EstadoVenta estado;
    private final String motivoAnulacion;

    public Venta(Long id, Long clienteId, String concepto, BigDecimal total, LocalDate fecha, EstadoVenta estado, String motivoAnulacion) {
        if (clienteId == null || clienteId <= 0) throw ReglaNegocioException.invalido("Seleccione un cliente válido");
        if (concepto == null || concepto.isBlank() || concepto.trim().length() > 200) throw ReglaNegocioException.invalido("Concepto obligatorio de hasta 200 caracteres");
        if (total == null || total.signum() <= 0 || total.scale() > 2 || total.compareTo(new BigDecimal("9999999999.99")) > 0) throw ReglaNegocioException.invalido("Total positivo de hasta dos decimales requerido");
        if (fecha == null || estado == null) throw ReglaNegocioException.invalido("Fecha y estado son obligatorios");
        if (estado == EstadoVenta.ANULADA && (motivoAnulacion == null || motivoAnulacion.trim().length() < 3 || motivoAnulacion.trim().length() > 200)) throw ReglaNegocioException.invalido("Anular requiere un motivo de 3 a 200 caracteres");
        if (estado != EstadoVenta.ANULADA && motivoAnulacion != null) throw ReglaNegocioException.invalido("Solo una venta anulada tiene motivo de anulación");
        this.id = id; this.clienteId = clienteId; this.concepto = concepto.trim(); this.total = total.setScale(2);
        this.fecha = fecha; this.estado = estado; this.motivoAnulacion = motivoAnulacion == null ? null : motivoAnulacion.trim();
    }
    public Venta actualizar(Long clienteId, String concepto, BigDecimal total) {
        exigirBorrador();
        return new Venta(id, clienteId, concepto, total, fecha, estado, null);
    }
    public Venta confirmar() {
        exigirBorrador();
        return new Venta(id, clienteId, concepto, total, fecha, EstadoVenta.CONFIRMADA, null);
    }
    public Venta anular(String motivo) {
        if (estado != EstadoVenta.CONFIRMADA) throw ReglaNegocioException.conflicto("Solo puede anular una venta confirmada");
        return new Venta(id, clienteId, concepto, total, fecha, EstadoVenta.ANULADA, motivo);
    }
    public void exigirBorrador() {
        if (estado != EstadoVenta.BORRADOR) throw ReglaNegocioException.conflicto("La venta ya no es borrador: no se permite editarla, eliminarla ni confirmarla nuevamente");
    }
    public Long getId() { return id; }
    public Long getClienteId() { return clienteId; }
    public String getConcepto() { return concepto; }
    public BigDecimal getTotal() { return total; }
    public LocalDate getFecha() { return fecha; }
    public EstadoVenta getEstado() { return estado; }
    public String getMotivoAnulacion() { return motivoAnulacion; }
}
