package com.farmastock.defensa.venta.infrastructure.adapter.out.storage;

import com.farmastock.defensa.venta.domain.model.Comprobante;
import com.farmastock.defensa.venta.domain.port.out.ComprobanteStoragePort;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Adaptador de laboratorio: guarda un archivo por venta (venta_{id}.jpg|png) en una carpeta local.
 * El nombre lo arma el servidor con el id numérico: el cliente no puede elegir rutas.
 */
@Component
public class ComprobanteArchivoAdapter implements ComprobanteStoragePort {
    private static final String[] EXTENSIONES = {"jpg", "png"};
    private final Path directorio;

    public ComprobanteArchivoAdapter(@Value("${farmastock.comprobantes.directorio}") String directorio) {
        this.directorio = Path.of(directorio).toAbsolutePath().normalize();
    }

    @Override
    public void guardar(Comprobante comprobante) {
        try {
            Files.createDirectories(directorio);
            for (String ext : EXTENSIONES) Files.deleteIfExists(archivo(comprobante.ventaId(), ext)); // reemplaza el anterior
            Files.write(directorio.resolve(comprobante.nombreArchivo()), comprobante.contenido());
        } catch (IOException e) {
            throw new UncheckedIOException("No se pudo guardar el comprobante", e);
        }
    }

    @Override
    public Optional<Comprobante> buscar(Long ventaId) {
        try {
            for (String ext : EXTENSIONES) {
                Path ruta = archivo(ventaId, ext);
                if (Files.isRegularFile(ruta)) return Optional.of(Comprobante.desdeBytes(ventaId, Files.readAllBytes(ruta)));
            }
            return Optional.empty();
        } catch (IOException e) {
            throw new UncheckedIOException("No se pudo leer el comprobante", e);
        }
    }

    private Path archivo(Long ventaId, String extension) {
        return directorio.resolve("venta_" + ventaId + "." + extension);
    }
}
