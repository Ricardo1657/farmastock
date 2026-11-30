package com.farmastock.defensa.shared.security;

import com.farmastock.defensa.shared.web.dto.ErrorResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Map;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.AccessDeniedHandler;

/**
 * Seguridad de la API (Guía 11). El token JWT se firma con HS256 y una clave secreta del servidor.
 * Con farmastock.security.required=false la API sigue abierta (frontend web y Guías 08-10).
 * Con true, todo /api exige "Authorization: Bearer <token>" salvo /api/health y /api/auth/login.
 */
@Configuration
public class JwtSecurityConfig {

    @Bean
    public SecretKey jwtSecretKey(@Value("${farmastock.jwt.secret}") String secret) {
        byte[] bytes = secret.getBytes(StandardCharsets.UTF_8);
        if (bytes.length < 32) throw new IllegalArgumentException("FARMASTOCK_JWT_SECRET debe tener al menos 32 bytes");
        return new SecretKeySpec(bytes, "HmacSHA256");
    }

    @Bean
    public JwtEncoder jwtEncoder(SecretKey jwtSecretKey) {
        return new NimbusJwtEncoder(new ImmutableSecret<>(jwtSecretKey));
    }

    @Bean
    public JwtDecoder jwtDecoder(SecretKey jwtSecretKey) {
        return NimbusJwtDecoder.withSecretKey(jwtSecretKey).macAlgorithm(MacAlgorithm.HS256).build();
    }

    @Bean
    public SecurityFilterChain apiSecurity(HttpSecurity http, ObjectMapper mapper,
                                    @Value("${farmastock.security.required}") boolean required) throws Exception {
        AuthenticationEntryPoint noAutenticado = (request, response, e) ->
            escribirError(mapper, request, response, 401, "Inicia sesión: falta el token o no es válido");
        AccessDeniedHandler prohibido = (request, response, e) ->
            escribirError(mapper, request, response, 403, "No tienes permiso para esta operación");

        http.csrf(csrf -> csrf.disable());                 // API REST sin cookies de sesión
        http.cors(Customizer.withDefaults());              // reutiliza la configuración CORS de WebConfig
        http.sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS));
        http.authorizeHttpRequests(auth -> {
            auth.requestMatchers(HttpMethod.OPTIONS, "/**").permitAll();
            auth.requestMatchers("/api/health", "/api/auth/login").permitAll();
            if (required) auth.anyRequest().authenticated();
            else auth.anyRequest().permitAll();
        });
        http.oauth2ResourceServer(oauth -> oauth.jwt(Customizer.withDefaults()).authenticationEntryPoint(noAutenticado));
        http.exceptionHandling(ex -> ex.authenticationEntryPoint(noAutenticado).accessDeniedHandler(prohibido));
        return http.build();
    }

    /** Mismo formato ErrorResponse que ApiExceptionHandler, para que web y móvil lean un único contrato. */
    private static void escribirError(ObjectMapper mapper, HttpServletRequest request, HttpServletResponse response,
                                      int status, String mensaje) throws IOException {
        response.setStatus(status);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        mapper.writeValue(response.getOutputStream(),
            new ErrorResponse(Instant.now(), status, mensaje, request.getRequestURI(), Map.of()));
    }
}
