package com.farmastock.defensa.venta.infrastructure.adapter.in.web.dto;
import java.math.BigDecimal;
import java.time.LocalDate;
public record VentaResponse(Long id, Long clienteId, String concepto, BigDecimal total, LocalDate fecha, String estado, String motivoAnulacion) {}
