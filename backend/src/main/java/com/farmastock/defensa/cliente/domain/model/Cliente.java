package com.farmastock.defensa.cliente.domain.model;

import java.util.Locale;
import com.farmastock.defensa.shared.domain.ReglaNegocioException;

/** Java puro: encapsula los datos; no conoce Spring, JPA ni DTO HTTP. */
public final class Cliente {
    private final Long id;
    private final String nombre;
    private final String apellido;
    private final String documento;
    private final String telefono;
    private final String email;
    private final boolean activo;

    public Cliente(Long id, String nombre, String apellido, String documento, String telefono, String email, boolean activo) {
        this.id = id;
        this.nombre = obligatorio(nombre, "Nombre", 80);
        this.apellido = obligatorio(apellido, "Apellido", 80);
        this.documento = obligatorio(documento, "Documento", 30).toUpperCase(Locale.ROOT);
        this.telefono = telefono == null ? "" : telefono.trim();
        if (this.telefono.length() > 30) throw ReglaNegocioException.invalido("Teléfono demasiado largo");
        this.email = email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
        if (this.email.length() > 120 || (!this.email.isEmpty() && !this.email.matches("^[^\\s@]+@[^\\s@]+[.][^\\s@]+$"))) {
            throw ReglaNegocioException.invalido("Email inválido");
        }
        this.activo = activo;
    }
    private static String obligatorio(String valor, String campo, int max) {
        if (valor == null || valor.isBlank() || valor.trim().length() > max) throw ReglaNegocioException.invalido(campo + " es obligatorio y admite hasta " + max + " caracteres");
        return valor.trim();
    }
    public Long getId() { return id; }
    public String getNombre() { return nombre; }
    public String getApellido() { return apellido; }
    public String getDocumento() { return documento; }
    public String getTelefono() { return telefono; }
    public String getEmail() { return email; }
    public boolean isActivo() { return activo; }
    public String getNombreCompleto() { return nombre + " " + apellido; }
}
