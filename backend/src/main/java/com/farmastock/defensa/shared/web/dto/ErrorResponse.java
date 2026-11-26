package com.farmastock.defensa.shared.web.dto;
import java.time.Instant;
import java.util.Map;
public record ErrorResponse(Instant timestamp, int status, String message, String path, Map<String,String> fieldErrors) {}
