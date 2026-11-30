package com.farmastock.defensa.venta.infrastructure.adapter.in.web;

import com.farmastock.defensa.venta.domain.model.Comprobante;
import com.farmastock.defensa.venta.domain.port.in.ComprobanteUseCase;
import com.farmastock.defensa.venta.infrastructure.adapter.in.web.dto.ComprobanteResponse;
import java.io.IOException;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/** Foto del comprobante de una venta (Guía 13): multipart con el campo "foto", JPEG o PNG de hasta 4 MB. */
@RestController
@RequestMapping("/api/ventas/{id}/comprobante")
public class ComprobanteController {
    private final ComprobanteUseCase comprobantes;

    public ComprobanteController(ComprobanteUseCase comprobantes) { this.comprobantes = comprobantes; }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ComprobanteResponse subir(@PathVariable Long id, @RequestParam("foto") MultipartFile foto) throws IOException {
        Comprobante guardado = comprobantes.adjuntar(id, foto.getBytes());
        return new ComprobanteResponse(guardado.nombreArchivo(), guardado.contenido().length, id, guardado.contentType());
    }

    @GetMapping
    public ResponseEntity<byte[]> ver(@PathVariable Long id) {
        Comprobante comprobante = comprobantes.obtener(id);
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType(comprobante.contentType()))
            .cacheControl(CacheControl.noStore())
            .body(comprobante.contenido());
    }
}
