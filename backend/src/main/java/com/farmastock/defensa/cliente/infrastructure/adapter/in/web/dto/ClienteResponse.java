package com.farmastock.defensa.cliente.infrastructure.adapter.in.web.dto;
public record ClienteResponse(Long id, String nombre, String apellido, String documento, String telefono, String email, boolean activo) {}
