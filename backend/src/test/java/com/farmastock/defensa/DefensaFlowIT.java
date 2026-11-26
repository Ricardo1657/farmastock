package com.farmastock.defensa;

import com.fasterxml.jackson.databind.*;
import com.farmastock.defensa.venta.domain.port.in.VentaUseCase;
import com.farmastock.defensa.shared.domain.ReglaNegocioException;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.MediaType;
import java.util.*;
import java.util.concurrent.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.assertj.core.api.Assertions.*;

@SpringBootTest @AutoConfigureMockMvc @ActiveProfiles("test")
class DefensaFlowIT {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @Autowired JdbcTemplate jdbc;
    @Autowired VentaUseCase ventas;

    @BeforeEach void limpiarSoloBaseDePrueba() throws Exception {
        try (var connection=jdbc.getDataSource().getConnection()) {
            if (!connection.getMetaData().getURL().matches(".*/farmastock_defensa_test(?:[?].*)?")) throw new IllegalStateException("Se requiere la base aislada farmastock_defensa_test");
        }
        jdbc.execute("TRUNCATE farmastock.venta,farmastock.cliente RESTART IDENTITY");
    }
    private JsonNode call(String method,String path,Object body,int expected) throws Exception {
        var request=switch(method){case "POST"->post(path);case "PUT"->put(path);case "DELETE"->delete(path);default->get(path);};
        if(body!=null)request.contentType(MediaType.APPLICATION_JSON).content(mapper.writeValueAsString(body));
        var response=mvc.perform(request).andReturn().getResponse();
        assertThat(response.getStatus()).withFailMessage("%s %s: expected %s, got %s: %s",method,path,expected,response.getStatus(),response.getContentAsString()).isEqualTo(expected);
        return response.getContentAsByteArray().length==0?mapper.nullNode():mapper.readTree(response.getContentAsByteArray());
    }
    private Map<String,Object> clienteBody(String doc,boolean activo){return Map.of("nombre","Ana","apellido","Rojas","documento",doc,"telefono","","email","ana@demo.local","activo",activo);}
    private long cliente(String doc) throws Exception {return call("POST","/api/clientes",clienteBody(doc,true),201).path("id").asLong();}
    private Map<String,Object> ventaBody(long cid){return Map.of("clienteId",cid,"concepto","Venta prueba","total",25.50);}
    private long venta(long cid) throws Exception{return call("POST","/api/ventas",ventaBody(cid),201).path("id").asLong();}

    @Test void clienteCrudCompletoYDocumentoUnico() throws Exception {
        long id=cliente(" ci-01 ");
        assertThat(call("GET","/api/clientes/"+id,null,200).path("documento").asText()).isEqualTo("CI-01");
        call("POST","/api/clientes",clienteBody("CI-01",true),409);
        call("PUT","/api/clientes/"+id,clienteBody("CI-02",false),200);
        assertThat(call("GET","/api/clientes",null,200).get(0).path("activo").asBoolean()).isFalse();
        call("DELETE","/api/clientes/"+id,null,204); call("GET","/api/clientes/"+id,null,404);
    }
    @Test void ventaBorradorCrudYCambioDePadre() throws Exception {
        long a=cliente("A"),b=cliente("B"),id=venta(a);
        call("PUT","/api/ventas/"+id,ventaBody(b),200);
        assertThat(call("GET","/api/ventas/"+id,null,200).path("clienteId").asLong()).isEqualTo(b);
        assertThat(call("GET","/api/ventas?clienteId="+a,null,200)).isEmpty();
        assertThat(call("GET","/api/ventas?clienteId="+b,null,200).size()).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT cliente_id FROM farmastock.venta WHERE id=?",Long.class,id)).isEqualTo(b);
        call("DELETE","/api/ventas/"+id,null,204);call("GET","/api/ventas/"+id,null,404);
    }
    @Test void clienteConVentasNoSeEliminaPeroSePuedeInactivar() throws Exception {
        long id=cliente("C");venta(id);call("DELETE","/api/clientes/"+id,null,409);
        call("PUT","/api/clientes/"+id,clienteBody("C",false),200);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM farmastock.venta",Long.class)).isEqualTo(1);
    }
    @Test void ventaRequiereClienteExistenteYActivo() throws Exception {
        call("POST","/api/ventas",ventaBody(999L),404);
        long id=cliente("D"),sale=venta(id);call("PUT","/api/clientes/"+id,clienteBody("D",false),200);
        call("POST","/api/ventas",ventaBody(id),409);call("POST","/api/ventas/"+sale+"/confirmar",null,409);
        assertThat(call("GET","/api/ventas/"+sale,null,200).path("estado").asText()).isEqualTo("BORRADOR");
    }
    @Test void ventaConfirmadaConservaHistorialYAnulacion() throws Exception {
        long id=venta(cliente("E"));call("POST","/api/ventas/"+id+"/confirmar",null,200);
        call("PUT","/api/ventas/"+id,ventaBody(1),409);call("DELETE","/api/ventas/"+id,null,409);
        call("POST","/api/ventas/"+id+"/confirmar",null,409);
        call("POST","/api/ventas/"+id+"/anular",Map.of("motivo",""),400);
        var cancelled=call("POST","/api/ventas/"+id+"/anular",Map.of("motivo","Error de registro"),200);
        assertThat(cancelled.path("estado").asText()).isEqualTo("ANULADA");
        assertThat(cancelled.path("motivoAnulacion").asText()).isEqualTo("Error de registro");
        call("DELETE","/api/ventas/"+id,null,409);call("POST","/api/ventas/"+id+"/anular",Map.of("motivo","Repetición"),409);
    }
    @Test void erroresControladosYExactamenteDosTablasDeNegocio() throws Exception {
        var error=call("POST","/api/clientes",Map.of("nombre",""),400);
        assertThat(error.path("fieldErrors").has("documento")).isTrue();
        call("POST","/api/ventas",Map.of("clienteId",1,"concepto","Prueba","total",0),400);
        call("GET","/api/ventas/999999",null,404);
        var malformed=mvc.perform(post("/api/ventas").contentType(MediaType.APPLICATION_JSON).content("{")).andReturn().getResponse();
        assertThat(malformed.getStatus()).isEqualTo(400);
        var tables=jdbc.queryForList("SELECT table_name FROM information_schema.tables WHERE table_schema='farmastock' AND table_name<>'flyway_schema_history' ORDER BY table_name",String.class);
        assertThat(tables).containsExactly("cliente","venta");
    }
    @Test void corsPermiteFrontendYRechazaOrigenAjeno() throws Exception {
        var allowed=mvc.perform(options("/api/clientes").header("Origin","http://localhost:5174").header("Access-Control-Request-Method","DELETE")).andReturn().getResponse();
        assertThat(allowed.getStatus()).isEqualTo(200);
        assertThat(allowed.getHeader("Access-Control-Allow-Origin")).isEqualTo("http://localhost:5174");
        var denied=mvc.perform(options("/api/clientes").header("Origin","https://ajeno.example").header("Access-Control-Request-Method","POST")).andReturn().getResponse();
        assertThat(denied.getStatus()).isEqualTo(403);
    }
    @Test void dosConfirmacionesConcurrentesSoloPermitenUna() throws Exception {
        long id=venta(cliente("F"));var start=new CountDownLatch(1);
        try(var executor=Executors.newFixedThreadPool(2)){
            Callable<Integer> action=()->{start.await();try{ventas.confirmar(id);return 200;}catch(ReglaNegocioException e){return e.getStatus();}};
            var a=executor.submit(action);var b=executor.submit(action);start.countDown();
            assertThat(List.of(a.get(10,TimeUnit.SECONDS),b.get(10,TimeUnit.SECONDS))).containsExactlyInAnyOrder(200,409);
        }
        assertThat(jdbc.queryForObject("SELECT estado FROM farmastock.venta WHERE id=?",String.class,id)).isEqualTo("CONFIRMADA");
    }
}
