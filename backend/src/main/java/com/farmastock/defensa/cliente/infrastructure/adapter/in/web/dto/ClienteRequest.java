package com.farmastock.defensa.cliente.infrastructure.adapter.in.web.dto;
import jakarta.validation.constraints.*;
public record ClienteRequest(
    @NotBlank @Size(max=80) String nombre,
    @NotBlank @Size(max=80) String apellido,
    @NotBlank @Size(max=30) String documento,
    @Size(max=30) String telefono,
    @Email @Size(max=120) String email,
    @NotNull Boolean activo
) {}
