package com.farmastock.defensa.shared.web.dto;
/** expiresIn en segundos. El cliente envía después "Authorization: Bearer accessToken". */
public record LoginResponse(String accessToken, String tokenType, long expiresIn) {}
