package com.farmastock.defensa.venta.infrastructure.adapter.out.persistence.mapper;
import com.farmastock.defensa.venta.domain.model.Venta;
import com.farmastock.defensa.venta.infrastructure.adapter.out.persistence.entity.VentaJpaEntity;
public final class VentaPersistenceMapper {
    private VentaPersistenceMapper() {}
    public static Venta toDomain(VentaJpaEntity e) { return new Venta(e.getId(), e.getCliente().getId(), e.getConcepto(), e.getTotal(), e.getFecha(), e.getEstado(), e.getMotivoAnulacion()); }
    public static void copiar(Venta m, VentaJpaEntity e) {
        e.setConcepto(m.getConcepto());
        e.setTotal(m.getTotal());
        e.setFecha(m.getFecha());
        e.setEstado(m.getEstado());
        e.setMotivoAnulacion(m.getMotivoAnulacion());
    }
}
