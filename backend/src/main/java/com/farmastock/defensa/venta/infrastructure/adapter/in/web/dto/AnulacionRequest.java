package com.farmastock.defensa.venta.infrastructure.adapter.in.web.dto;
import jakarta.validation.constraints.*;
public record AnulacionRequest(@NotBlank @Size(min=3, max=200) String motivo) {}
