package com.farmastock.defensa;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import static org.assertj.core.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

/** Con FARMASTOCK_AUTH_REQUIRED=true: sin token 401, con token 200 (Guía 11). Usa la base de pruebas. */
@SpringBootTest(properties = {"farmastock.security.required=true", "farmastock.demo.user=profesor", "farmastock.demo.password=Clave123!"})
@AutoConfigureMockMvc @ActiveProfiles("test")
class SeguridadIT {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;

    @Test void healthYLoginSonPublicosYElRestoExigeToken() throws Exception {
        assertThat(mvc.perform(get("/api/health")).andReturn().getResponse().getStatus()).isEqualTo(200);
        var sinToken = mvc.perform(get("/api/clientes")).andReturn().getResponse();
        assertThat(sinToken.getStatus()).isEqualTo(401);
        assertThat(mapper.readTree(sinToken.getContentAsByteArray()).path("message").asText()).isNotBlank();

        var malo = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
            .content("{\"username\":\"profesor\",\"password\":\"incorrecta\"}")).andReturn().getResponse();
        assertThat(malo.getStatus()).isEqualTo(401);

        var bueno = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
            .content("{\"username\":\"profesor\",\"password\":\"Clave123!\"}")).andReturn().getResponse();
        assertThat(bueno.getStatus()).isEqualTo(200);
        String token = mapper.readTree(bueno.getContentAsByteArray()).path("accessToken").asText();

        assertThat(mvc.perform(get("/api/clientes").header("Authorization", "Bearer " + token))
            .andReturn().getResponse().getStatus()).isEqualTo(200);
        assertThat(mvc.perform(get("/api/clientes").header("Authorization", "Bearer token-falso"))
            .andReturn().getResponse().getStatus()).isEqualTo(401);
    }
}
