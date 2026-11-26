package com.farmastock.defensa;

import com.farmastock.defensa.cliente.domain.model.Cliente;
import com.farmastock.defensa.venta.domain.model.*;
import com.farmastock.defensa.shared.domain.ReglaNegocioException;
import org.junit.jupiter.api.Test;
import java.math.BigDecimal;
import java.time.LocalDate;
import static org.assertj.core.api.Assertions.*;

class DomainRulesTest {
    private Venta borrador() { return new Venta(1L, 1L, "Insumos", new BigDecimal("25.50"), LocalDate.of(2026,10,29), EstadoVenta.BORRADOR, null); }
    @Test void clienteValidaYNormalizaSinSpring() {
        var c = new Cliente(null," Ana "," Rojas "," ci-001 ",null," ANA@DEMO.LOCAL ",true);
        assertThat(c.getNombreCompleto()).isEqualTo("Ana Rojas");
        assertThat(c.getDocumento()).isEqualTo("CI-001");
        assertThat(c.getEmail()).isEqualTo("ana@demo.local");
        assertThatThrownBy(() -> new Cliente(null,"","Rojas","CI1","","",true)).isInstanceOf(ReglaNegocioException.class);
        assertThatThrownBy(() -> new Cliente(null,"Ana","Rojas","CI1","","incorrecto",true)).isInstanceOf(ReglaNegocioException.class);
    }
    @Test void ventaRechazaImportesInvalidos() {
        for (String amount : new String[]{"0","-1","1.234","10000000000.00"}) {
            assertThatThrownBy(() -> new Venta(null,1L,"Prueba",new BigDecimal(amount),LocalDate.now(),EstadoVenta.BORRADOR,null)).isInstanceOf(ReglaNegocioException.class);
        }
    }
    @Test void borradorSePuedeReasignarSinMutarOriginal() {
        var original = borrador(); var cambiado = original.actualizar(2L,"Otro concepto",new BigDecimal("30.00"));
        assertThat(cambiado.getClienteId()).isEqualTo(2L);
        assertThat(original.getClienteId()).isEqualTo(1L);
    }
    @Test void confirmarProtegeElHistorial() {
        var confirmed = borrador().confirmar();
        assertThatThrownBy(confirmed::confirmar).isInstanceOf(ReglaNegocioException.class);
        assertThatThrownBy(confirmed::exigirBorrador).isInstanceOf(ReglaNegocioException.class);
        assertThatThrownBy(() -> confirmed.actualizar(2L,"Cambio",BigDecimal.TEN)).isInstanceOf(ReglaNegocioException.class);
    }
    @Test void anularRequiereConfirmacionYMotivo() {
        assertThatThrownBy(() -> borrador().anular("Prueba")).isInstanceOf(ReglaNegocioException.class);
        var confirmed = borrador().confirmar();
        assertThatThrownBy(() -> confirmed.anular(" ")).isInstanceOf(ReglaNegocioException.class);
        var cancelled = confirmed.anular("Error de registro");
        assertThat(cancelled.getEstado()).isEqualTo(EstadoVenta.ANULADA);
        assertThat(cancelled.getTotal()).isEqualByComparingTo(confirmed.getTotal());
        assertThatThrownBy(() -> cancelled.anular("Segundo intento")).isInstanceOf(ReglaNegocioException.class);
    }
}
