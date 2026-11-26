package com.farmastock.defensa.venta.infrastructure.adapter.in.web;
import com.farmastock.defensa.venta.domain.port.in.VentaUseCase;
import com.farmastock.defensa.venta.infrastructure.adapter.in.web.dto.*;
import com.farmastock.defensa.venta.infrastructure.adapter.in.web.mapper.VentaWebMapper;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import java.util.List;
@RestController @RequestMapping("/api/ventas")
public class VentaController {
    private final VentaUseCase ventas;
    public VentaController(VentaUseCase ventas) { this.ventas = ventas; }
    @GetMapping public List<VentaResponse> listar(@RequestParam(required=false) Long clienteId) { return ventas.listar(clienteId).stream().map(VentaWebMapper::toResponse).toList(); }
    @GetMapping("/{id}") public VentaResponse obtener(@PathVariable Long id) { return VentaWebMapper.toResponse(ventas.obtener(id)); }
    @PostMapping public ResponseEntity<VentaResponse> crear(@Valid @RequestBody VentaRequest r) { return ResponseEntity.status(201).body(VentaWebMapper.toResponse(ventas.registrar(r.clienteId(), r.concepto(), r.total()))); }
    @PutMapping("/{id}") public VentaResponse actualizar(@PathVariable Long id, @Valid @RequestBody VentaRequest r) { return VentaWebMapper.toResponse(ventas.actualizar(id, r.clienteId(), r.concepto(), r.total())); }
    @DeleteMapping("/{id}") public ResponseEntity<Void> eliminar(@PathVariable Long id) { ventas.eliminar(id); return ResponseEntity.noContent().build(); }
    @PostMapping("/{id}/confirmar") public VentaResponse confirmar(@PathVariable Long id) { return VentaWebMapper.toResponse(ventas.confirmar(id)); }
    @PostMapping("/{id}/anular") public VentaResponse anular(@PathVariable Long id, @Valid @RequestBody AnulacionRequest r) { return VentaWebMapper.toResponse(ventas.anular(id, r.motivo())); }
}
