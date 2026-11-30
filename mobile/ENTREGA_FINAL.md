# FarmaStock Mobile — Entrega del estudiante

## Datos obligatorios
- Nombre del estudiante:
- Proyecto individual y sus entidades 1:N: **FarmaStock — Cliente (1) — Venta (N)**
- Repositorio y commit de entrega:
- Versión de Expo / React Native / Node: Expo SDK 58 · React Native 0.88 · Node 22+
- APK de distribución de prueba (`eas build -p android --profile preview`):
- Backend y PostgreSQL disponibles mediante: Spring Boot `backend/` en el puerto 8081

## Evidencias mínimas
- Pantallas locales de Cliente y Venta (CRUD en memoria, guías 04–07).
- CRUD REST de Cliente y Venta con la relación 1:N comprobada (guías 09–10).
- Validación: documento duplicado (409) y eliminación de un cliente con ventas (409).
- Ciclo de la venta: borrador → confirmada → anulada con motivo.
- Captura de un GET exitoso y de un error 400, 401, 404 o 409.
- Login y logout con el token guardado en SecureStore (guía 11).
- Consulta sin conexión y sincronización manual con SQLite (guía 12).
- Permiso de cámara, selección y subida del comprobante de una venta (guía 13).
- Pruebas unitarias aprobadas y TypeScript sin errores (guía 14).
- APK instalado y probado en el emulador o un teléfono (guía 15).

## Sobre el APK
- En el emulador, `http://10.0.2.2:8081/api` llega a la PC. En un teléfono real usa la IP de la PC en la
  misma red Wi-Fi (por ejemplo `http://192.168.1.20:8081/api`) o, mejor, un servidor HTTPS.
- `app.json` activa `usesCleartextTraffic` para que el APK de laboratorio acepte HTTP. En producción se
  quita y se usa solo HTTPS.

## Defensa individual
Explica con tus palabras: el flujo interfaz → API → caso de uso → JPA → PostgreSQL; por qué el móvil
nunca se conecta directamente a la base de datos; qué información vive en memoria, en SQLite y en el
servidor; y por qué el backend vuelve a validar todo aunque el móvil ya haya validado.
