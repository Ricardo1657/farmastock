package com.farmastock.defensa.shared.web.dto;
import jakarta.validation.constraints.*;
public record LoginRequest(@NotBlank @Size(max=80) String username, @NotBlank @Size(max=120) String password) {}
