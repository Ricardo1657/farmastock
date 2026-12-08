# FarmaStock Mobile — Entrega del estudiante

## Datos obligatorios
- Nombre del estudiante:
- Proyecto individual y sus entidades 1:N: **FarmaStock — Cliente (1) — Venta (N)**
- Repositorio: https://github.com/Ricardo1657/farmastock (commit de entrega: )
- Versión de Expo / React Native / Node: Expo SDK 58 · React Native 0.88 · Node 22+
- Paquete Android: `com.ricardo.farmastock`
- APK de distribución de prueba (`eas build -p android --profile preview`):
  https://expo.dev/artifacts/eas/7fHA-sjapJ18_q3p7oFhe-KhoToODVPFoVyhr-KNFVw.apk
  (página del build con QR: https://expo.dev/accounts/ricky1657/projects/farmastock-mobile/builds/7e6eabb3-04d5-487e-9caa-2fd75aa13745)
- Backend y PostgreSQL: Spring Boot `backend/` en **Render** (Docker + Render Postgres),
  API pública `https://farmastock-ivny.onrender.com/api`
- Usuario de demostración: `profesor`. La contraseña se entrega aparte: vive solo en las variables
  de entorno de Render, nunca en Git ni en el APK.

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
- APK instalado en un teléfono físico con **solo datos móviles** y la laptop apagada (guía 15).

## Sobre el APK
- El APK llama a la URL HTTPS de Render que EAS inyecta desde el bloque `env` de `eas.json`.
  No usa `.env`, `localhost`, `10.0.2.2` ni IPs `192.168.x.x`. `usesCleartextTraffic` está en `false`.
- En la nube `FARMASTOCK_AUTH_REQUIRED=true`: `/api/health` y `/api/auth/login` son públicos y el
  resto responde 401 sin token.
- Ningún secreto (`DB_PASSWORD`, `FARMASTOCK_JWT_SECRET`, `FARMASTOCK_DEMO_PASSWORD`) está en el
  código, en `app.json`, en `eas.json` ni en variables `EXPO_PUBLIC_*`.

## Límites del plan gratuito de Render (para la defensa)
- El servicio se suspende tras 15 min sin tráfico y tarda cerca de un minuto en despertar; por eso
  la app espera hasta 70 s antes de mostrar «Tiempo de espera agotado».
- El disco del servicio es efímero: las fotos de comprobantes se pierden al reiniciar, redesplegar
  o suspenderse. Los datos de Cliente y Venta están en PostgreSQL y sí persisten.
- La base Render Postgres gratuita vence a los 30 días de crearse (con 14 días de gracia).
- El contenedor tiene 512 MB de RAM: la JVM se limita con `-XX:MaxRAMPercentage=75.0`.

## Defensa individual
Explica con tus palabras: el flujo interfaz → API → caso de uso → JPA → PostgreSQL; por qué el móvil
nunca se conecta directamente a la base de datos; qué información vive en memoria, en SQLite y en el
servidor; y por qué el backend vuelve a validar todo aunque el móvil ya haya validado.
