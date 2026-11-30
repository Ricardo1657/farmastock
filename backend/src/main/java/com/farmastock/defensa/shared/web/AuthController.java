package com.farmastock.defensa.shared.web;

import com.farmastock.defensa.shared.domain.ReglaNegocioException;
import com.farmastock.defensa.shared.web.dto.LoginRequest;
import com.farmastock.defensa.shared.web.dto.LoginResponse;
import jakarta.validation.Valid;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.web.bind.annotation.*;

/**
 * POST /api/auth/login con {"username","password"} devuelve un JWT de corta duración.
 * Cuenta ÚNICA de laboratorio, configurable por variables de entorno; no es un sistema de usuarios.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final JwtEncoder encoder;
    private final Clock clock;
    private final String usuario;
    private final String contrasena;
    private final long minutos;

    public AuthController(JwtEncoder encoder, Clock clock,
                          @Value("${farmastock.demo.user}") String usuario,
                          @Value("${farmastock.demo.password}") String contrasena,
                          @Value("${farmastock.jwt.minutos:60}") long minutos) {
        this.encoder = encoder;
        this.clock = clock;
        this.usuario = usuario;
        this.contrasena = contrasena;
        this.minutos = minutos;
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest login) {
        // Se comparan ambos campos siempre y en tiempo constante: no se revela cuál falló.
        boolean usuarioOk = iguales(usuario, login.username().trim());
        boolean claveOk = iguales(contrasena, login.password());
        if (!(usuarioOk & claveOk)) throw new ReglaNegocioException(401, "Usuario o contraseña incorrectos");

        Instant ahora = clock.instant();
        JwtClaimsSet claims = JwtClaimsSet.builder()
            .issuer("farmastock-defensa")
            .subject(usuario)
            .issuedAt(ahora)
            .expiresAt(ahora.plus(minutos, ChronoUnit.MINUTES))
            .claim("scope", "farmastock")
            .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
        return new LoginResponse(token, "Bearer", minutos * 60);
    }

    private static boolean iguales(String esperado, String recibido) {
        return MessageDigest.isEqual(esperado.getBytes(StandardCharsets.UTF_8), recibido.getBytes(StandardCharsets.UTF_8));
    }
}
