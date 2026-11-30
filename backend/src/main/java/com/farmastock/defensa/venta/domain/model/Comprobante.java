package com.farmastock.defensa.venta.domain.model;

import com.farmastock.defensa.shared.domain.ReglaNegocioException;

/**
 * Foto del comprobante de una venta (Guía 13). Java puro: valida el contenido real del archivo
 * (firma JPEG o PNG), no la extensión ni el Content-Type que declara el cliente.
 */
public record Comprobante(Long ventaId, byte[] contenido, String extension, String contentType) {
    public static final int MAX_BYTES = 4_000_000;

    public static Comprobante desdeBytes(Long ventaId, byte[] bytes) {
        if (ventaId == null || ventaId <= 0) throw ReglaNegocioException.invalido("Venta inválida");
        if (bytes == null || bytes.length == 0) throw ReglaNegocioException.invalido("La imagen está vacía");
        if (bytes.length > MAX_BYTES) throw ReglaNegocioException.invalido("La imagen supera 4 MB");
        if (esJpeg(bytes)) return new Comprobante(ventaId, bytes, "jpg", "image/jpeg");
        if (esPng(bytes)) return new Comprobante(ventaId, bytes, "png", "image/png");
        throw ReglaNegocioException.invalido("Solo se aceptan imágenes JPEG o PNG");
    }

    public String nombreArchivo() { return "venta_" + ventaId + "." + extension; }

    private static boolean esJpeg(byte[] b) {
        return b.length > 3 && (b[0] & 0xff) == 0xff && (b[1] & 0xff) == 0xd8 && (b[2] & 0xff) == 0xff;
    }

    private static boolean esPng(byte[] b) {
        return b.length > 8 && (b[0] & 0xff) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G'
            && b[4] == 0x0d && b[5] == 0x0a && b[6] == 0x1a && b[7] == 0x0a;
    }
}
