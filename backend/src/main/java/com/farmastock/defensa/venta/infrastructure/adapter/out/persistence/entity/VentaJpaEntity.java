package com.farmastock.defensa.venta.infrastructure.adapter.out.persistence.entity;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import com.farmastock.defensa.venta.domain.model.EstadoVenta;
import com.farmastock.defensa.cliente.infrastructure.adapter.out.persistence.entity.ClienteJpaEntity;
@Entity @Table(name="venta")
public class VentaJpaEntity {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch=FetchType.LAZY, optional=false)
    @JoinColumn(name="cliente_id", nullable=false)
    private ClienteJpaEntity cliente;
    private String concepto;
    @Column(precision=12, scale=2, nullable=false)
    private BigDecimal total;
    private LocalDate fecha;
    @Enumerated(EnumType.STRING)
    private EstadoVenta estado;
    @Column(name="motivo_anulacion")
    private String motivoAnulacion;
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public ClienteJpaEntity getCliente() { return cliente; }
    public void setCliente(ClienteJpaEntity cliente) { this.cliente = cliente; }
    public String getConcepto() { return concepto; }
    public void setConcepto(String concepto) { this.concepto = concepto; }
    public BigDecimal getTotal() { return total; }
    public void setTotal(BigDecimal total) { this.total = total; }
    public LocalDate getFecha() { return fecha; }
    public void setFecha(LocalDate fecha) { this.fecha = fecha; }
    public EstadoVenta getEstado() { return estado; }
    public void setEstado(EstadoVenta estado) { this.estado = estado; }
    public String getMotivoAnulacion() { return motivoAnulacion; }
    public void setMotivoAnulacion(String motivoAnulacion) { this.motivoAnulacion = motivoAnulacion; }
}
