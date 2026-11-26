package com.farmastock.defensa.venta.infrastructure.adapter.in.web.mapper;
import com.farmastock.defensa.venta.domain.model.Venta;
import com.farmastock.defensa.venta.infrastructure.adapter.in.web.dto.VentaResponse;
public final class VentaWebMapper {
    private VentaWebMapper() {}
    public static VentaResponse toResponse(Venta v) { return new VentaResponse(v.getId(), v.getClienteId(), v.getConcepto(), v.getTotal(), v.getFecha(), v.getEstado().name(), v.getMotivoAnulacion()); }
}
