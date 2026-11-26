package com.farmastock.defensa.cliente.infrastructure.adapter.in.web;
import com.farmastock.defensa.cliente.domain.port.in.ClienteUseCase;
import com.farmastock.defensa.cliente.infrastructure.adapter.in.web.dto.*;
import com.farmastock.defensa.cliente.infrastructure.adapter.in.web.mapper.ClienteWebMapper;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import java.util.List;
@RestController @RequestMapping("/api/clientes")
public class ClienteController {
    private final ClienteUseCase clientes;
    public ClienteController(ClienteUseCase clientes) { this.clientes = clientes; }
    @GetMapping public List<ClienteResponse> listar() { return clientes.listar().stream().map(ClienteWebMapper::toResponse).toList(); }
    @GetMapping("/{id}") public ClienteResponse obtener(@PathVariable Long id) { return ClienteWebMapper.toResponse(clientes.obtener(id)); }
    @PostMapping public ResponseEntity<ClienteResponse> crear(@Valid @RequestBody ClienteRequest request) { return ResponseEntity.status(201).body(ClienteWebMapper.toResponse(clientes.guardar(null, ClienteWebMapper.toDomain(request)))); }
    @PutMapping("/{id}") public ClienteResponse actualizar(@PathVariable Long id, @Valid @RequestBody ClienteRequest request) { return ClienteWebMapper.toResponse(clientes.guardar(id, ClienteWebMapper.toDomain(request))); }
    @DeleteMapping("/{id}") public ResponseEntity<Void> eliminar(@PathVariable Long id) { clientes.eliminar(id); return ResponseEntity.noContent().build(); }
}
