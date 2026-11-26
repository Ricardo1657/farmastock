package com.farmastock.defensa.venta.application.service;
import com.farmastock.defensa.venta.domain.model.*;
import com.farmastock.defensa.venta.domain.port.in.VentaUseCase;
import com.farmastock.defensa.venta.domain.port.out.VentaRepositoryPort;
import com.farmastock.defensa.cliente.domain.port.in.ClienteUseCase;
import com.farmastock.defensa.shared.domain.ReglaNegocioException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.*;
import java.util.List;

@Service @Transactional(readOnly = true)
public class VentaService implements VentaUseCase {
    private final VentaRepositoryPort repository;
    private final ClienteUseCase clientes;
    private final Clock clock;
    public VentaService(VentaRepositoryPort repository, ClienteUseCase clientes, Clock clock) { this.repository = repository; this.clientes = clientes; this.clock = clock; }
    public List<Venta> listar(Long clienteId) { return clienteId == null ? repository.listar() : repository.listarPorCliente(clienteId); }
    public Venta obtener(Long id) { return repository.buscar(id).orElseThrow(() -> ReglaNegocioException.noExiste("Venta", id)); }
    private Venta bloquear(Long id) { return repository.bloquear(id).orElseThrow(() -> ReglaNegocioException.noExiste("Venta", id)); }
    @Transactional public Venta registrar(Long clienteId, String concepto, BigDecimal total) {
        clientes.validarActivo(clienteId);
        return repository.guardar(new Venta(null, clienteId, concepto, total, LocalDate.now(clock), EstadoVenta.BORRADOR, null));
    }
    @Transactional public Venta actualizar(Long id, Long clienteId, String concepto, BigDecimal total) {
        var venta = bloquear(id);
        venta.exigirBorrador();
        clientes.validarActivo(clienteId);
        return repository.guardar(venta.actualizar(clienteId, concepto, total));
    }
    @Transactional public void eliminar(Long id) { var venta = bloquear(id); venta.exigirBorrador(); repository.eliminar(id); }
    @Transactional public Venta confirmar(Long id) {
        var venta = bloquear(id); venta.exigirBorrador(); clientes.validarActivo(venta.getClienteId());
        return repository.guardar(venta.confirmar());
    }
    @Transactional public Venta anular(Long id, String motivo) { return repository.guardar(bloquear(id).anular(motivo)); }
}
