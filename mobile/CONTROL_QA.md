# Control de calidad — FarmaStock Mobile

## Niveles distintos
- **Unitario:** Vitest prueba validaciones, reglas 1:N, ciclo de la venta y el reducer, sin red ni Android (`tests/`).
- **Integración:** el móvil llama al Spring Boot real de FarmaStock y verifica status y DTO.
- **End-to-end manual:** recorrer la interfaz, la API REST y PostgreSQL dejando evidencias.
- **Seguridad:** token falso o vencido ⇒ 401; sin token con `FARMASTOCK_AUTH_REQUIRED=true` ⇒ 401.

## Secuencia mínima reproducible
1. `npx tsc --noEmit` y documentar errores (debe terminar sin mensajes).
2. `npx vitest run` y capturar el conteo aprobado (35 pruebas).
3. `npx expo-doctor` y registrar advertencias de compatibilidad.
4. Arrancar PostgreSQL y el backend FarmaStock (puerto 8081) con seguridad activada.
5. Abrir el emulador y ejecutar `npx expo start --clear --port 8082`, luego tecla `a`.
6. Diagnóstico: `GET /health` debe responder `HTTP 200 - OK - farmastock-defensa`.
7. Iniciar sesión; crear un cliente remoto y anotar su ID; verificarlo con `backend/database/01-verificar.sql`.
8. Crear dos ventas para ese cliente (relación 1:N); confirmar una y anular otra con motivo.
9. Intentar eliminar ese cliente ⇒ el backend responde **409** y la app muestra el mensaje.
10. Crear un cliente con un documento repetido ⇒ **409**. Enviar un email inválido ⇒ **400** con `fieldErrors`.
11. Inactivar el cliente e intentar confirmar un borrador suyo ⇒ **409**.
12. Apagar el backend: la app muestra «Error de conexión…», nunca «el cliente no existe».
13. Modo sin conexión: descargar, apagar el Wi-Fi del emulador, editar un cliente, volver a conectar y sincronizar.
14. Comprobante: el permiso de cámara se pide solo al pulsar «Tomar fotografía»; subir JPEG/PNG ≤ 4 MB.
15. Con un token falso o vencido, cualquier pantalla remota vuelve al login (HTTP 401).

## Evidencias
Identificador de prueba, precondiciones, procedimiento, resultado esperado, resultado obtenido,
captura y corrección. Nunca subir tokens ni credenciales a Git ni a capturas públicas.
