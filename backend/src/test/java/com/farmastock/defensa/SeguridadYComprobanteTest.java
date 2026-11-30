package com.farmastock.defensa;

import com.farmastock.defensa.shared.domain.ReglaNegocioException;
import com.farmastock.defensa.shared.security.JwtSecurityConfig;
import com.farmastock.defensa.shared.web.AuthController;
import com.farmastock.defensa.shared.web.dto.LoginRequest;
import com.farmastock.defensa.venta.application.service.ComprobanteService;
import com.farmastock.defensa.venta.domain.model.*;
import com.farmastock.defensa.venta.domain.port.in.VentaUseCase;
import com.farmastock.defensa.venta.domain.port.out.ComprobanteStoragePort;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.Jwt;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;
import java.util.*;
import javax.crypto.SecretKey;
import static org.assertj.core.api.Assertions.*;

/** Pruebas unitarias SIN base de datos: login JWT (Guía 11) y comprobantes (Guía 13). */
class SeguridadYComprobanteTest {
    private final JwtSecurityConfig config = new JwtSecurityConfig();
    private final SecretKey clave = config.jwtSecretKey("clave-de-prueba-unitaria-con-mas-de-32-bytes");
    private final AuthController auth = new AuthController(config.jwtEncoder(clave), Clock.systemUTC(), "profesor", "Clave123!", 60);

    @Test void loginCorrectoEntregaUnJwtValido() {
        var respuesta = auth.login(new LoginRequest(" profesor ", "Clave123!"));
        assertThat(respuesta.tokenType()).isEqualTo("Bearer");
        assertThat(respuesta.expiresIn()).isEqualTo(3600);
        Jwt jwt = config.jwtDecoder(clave).decode(respuesta.accessToken());
        assertThat(jwt.getSubject()).isEqualTo("profesor");
        assertThat(jwt.getExpiresAt()).isAfter(jwt.getIssuedAt());
    }

    @Test void loginIncorrectoResponde401() {
        assertThatThrownBy(() -> auth.login(new LoginRequest("profesor", "otra")))
            .isInstanceOf(ReglaNegocioException.class)
            .satisfies(e -> assertThat(((ReglaNegocioException) e).getStatus()).isEqualTo(401));
        assertThatThrownBy(() -> auth.login(new LoginRequest("alguien", "Clave123!"))).isInstanceOf(ReglaNegocioException.class);
    }

    @Test void tokenFirmadoConOtraClaveSeRechaza() {
        var otraClave = config.jwtSecretKey("otra-clave-distinta-tambien-de-32-bytes-o-mas");
        String token = new AuthController(config.jwtEncoder(otraClave), Clock.systemUTC(), "profesor", "Clave123!", 60)
            .login(new LoginRequest("profesor", "Clave123!")).accessToken();
        assertThatThrownBy(() -> config.jwtDecoder(clave).decode(token)).isInstanceOf(Exception.class);
    }

    @Test void secretoCortoNoArranca() {
        assertThatThrownBy(() -> config.jwtSecretKey("corto")).isInstanceOf(IllegalArgumentException.class);
    }

    private static final byte[] JPEG = {(byte) 0xff, (byte) 0xd8, (byte) 0xff, (byte) 0xe0, 0, 0x10};
    private static final byte[] PNG = {(byte) 0x89, 'P', 'N', 'G', 0x0d, 0x0a, 0x1a, 0x0a, 0, 0};

    @Test void comprobanteReconoceJpegYPngPorSuContenido() {
        assertThat(Comprobante.desdeBytes(7L, JPEG).nombreArchivo()).isEqualTo("venta_7.jpg");
        assertThat(Comprobante.desdeBytes(7L, PNG).contentType()).isEqualTo("image/png");
        assertThatThrownBy(() -> Comprobante.desdeBytes(7L, "no soy imagen".getBytes())).isInstanceOf(ReglaNegocioException.class);
        assertThatThrownBy(() -> Comprobante.desdeBytes(7L, new byte[0])).isInstanceOf(ReglaNegocioException.class);
        assertThatThrownBy(() -> Comprobante.desdeBytes(7L, new byte[Comprobante.MAX_BYTES + 1])).isInstanceOf(ReglaNegocioException.class);
    }

    @Test void servicioExigeVentaExistenteYGuardaElArchivo() {
        Map<Long, Comprobante> disco = new HashMap<>();
        ComprobanteStoragePort storage = new ComprobanteStoragePort() {
            public void guardar(Comprobante c) { disco.put(c.ventaId(), c); }
            public Optional<Comprobante> buscar(Long id) { return Optional.ofNullable(disco.get(id)); }
        };
        var servicio = new ComprobanteService(new VentasDePrueba(), storage);
        assertThatThrownBy(() -> servicio.obtener(1L)).isInstanceOf(ReglaNegocioException.class); // sin comprobante: 404
        servicio.adjuntar(1L, JPEG);
        assertThat(servicio.obtener(1L).extension()).isEqualTo("jpg");
        assertThatThrownBy(() -> servicio.adjuntar(99L, JPEG))
            .satisfies(e -> assertThat(((ReglaNegocioException) e).getStatus()).isEqualTo(404));
    }

    /** Solo existe la venta #1. */
    private static class VentasDePrueba implements VentaUseCase {
        public Venta obtener(Long id) {
            if (id != 1L) throw ReglaNegocioException.noExiste("Venta", id);
            return new Venta(1L, 1L, "Prueba", new BigDecimal("10.00"), LocalDate.of(2026, 11, 28), EstadoVenta.CONFIRMADA, null);
        }
        public List<Venta> listar(Long clienteId) { return List.of(); }
        public Venta registrar(Long clienteId, String concepto, BigDecimal total) { throw new UnsupportedOperationException(); }
        public Venta actualizar(Long id, Long clienteId, String concepto, BigDecimal total) { throw new UnsupportedOperationException(); }
        public void eliminar(Long id) { throw new UnsupportedOperationException(); }
        public Venta confirmar(Long id) { throw new UnsupportedOperationException(); }
        public Venta anular(Long id, String motivo) { throw new UnsupportedOperationException(); }
    }
}
