package com.farmastock.defensa.shared.web;
import com.farmastock.defensa.shared.domain.ReglaNegocioException;
import com.farmastock.defensa.shared.web.dto.ErrorResponse;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.servlet.resource.NoResourceFoundException;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import java.time.Instant;
import java.util.*;
@RestControllerAdvice
public class ApiExceptionHandler {
    private ResponseEntity<ErrorResponse> error(int status, String message, HttpServletRequest r, Map<String,String> fields) { return ResponseEntity.status(status).body(new ErrorResponse(Instant.now(), status, message, r.getRequestURI(), fields)); }
    @ExceptionHandler(ReglaNegocioException.class)
    public ResponseEntity<ErrorResponse> negocio(ReglaNegocioException e, HttpServletRequest r) { return error(e.getStatus(), e.getMessage(), r, Map.of()); }
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> validar(MethodArgumentNotValidException e, HttpServletRequest r) {
        var fields = new LinkedHashMap<String,String>(); e.getBindingResult().getFieldErrors().forEach(f -> fields.putIfAbsent(f.getField(), f.getDefaultMessage()));
        return error(400, "Revisa los campos del formulario", r, fields);
    }
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErrorResponse> integridad(DataIntegrityViolationException e, HttpServletRequest r) { return error(409, "La operación entra en conflicto con un documento existente o una relación de datos", r, Map.of()); }
    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    public ResponseEntity<ErrorResponse> formato(Exception e, HttpServletRequest r) { return error(400, "JSON o parámetro inválido", r, Map.of()); }
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ErrorResponse> archivoGrande(Exception e, HttpServletRequest r) { return error(413, "La imagen supera el tamaño máximo permitido (4 MB)", r, Map.of()); }
    @ExceptionHandler({MissingServletRequestPartException.class, MissingServletRequestParameterException.class, MultipartException.class})
    public ResponseEntity<ErrorResponse> parteFaltante(Exception e, HttpServletRequest r) { return error(400, "Falta el archivo o un parámetro obligatorio (campo \"foto\")", r, Map.of()); }
    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    public ResponseEntity<ErrorResponse> tipoContenido(Exception e, HttpServletRequest r) { return error(415, "Tipo de contenido no soportado por este endpoint", r, Map.of()); }
    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ErrorResponse> metodo(Exception e, HttpServletRequest r) { return error(405, "Método HTTP no permitido", r, Map.of()); }
    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ErrorResponse> ruta(Exception e, HttpServletRequest r) { return error(404, "Ruta no encontrada", r, Map.of()); }
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> inesperado(Exception e, HttpServletRequest r) {
        org.slf4j.LoggerFactory.getLogger(ApiExceptionHandler.class).error("Error al procesar {}", r.getRequestURI(), e);
        return error(500, "No se pudo completar la operación", r, Map.of());
    }
}
