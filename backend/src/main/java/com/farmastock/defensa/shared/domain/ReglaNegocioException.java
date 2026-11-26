package com.farmastock.defensa.shared.domain;
public class ReglaNegocioException extends RuntimeException {
    private final int status;
    public ReglaNegocioException(int status, String message) { super(message); this.status = status; }
    public int getStatus() { return status; }
    public static ReglaNegocioException invalido(String message) { return new ReglaNegocioException(400, message); }
    public static ReglaNegocioException conflicto(String message) { return new ReglaNegocioException(409, message); }
    public static ReglaNegocioException noExiste(String recurso, Long id) { return new ReglaNegocioException(404, recurso + " #" + id + " no existe"); }
}
