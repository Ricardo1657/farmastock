package com.farmastock.defensa.venta.infrastructure.adapter.in.web.dto;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
public record VentaRequest(
    @NotNull @Positive Long clienteId,
    @NotBlank @Size(max=200) String concepto,
    @NotNull @DecimalMin("0.01") @Digits(integer=10, fraction=2) BigDecimal total
) {}
