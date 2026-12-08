# FarmaStock Mobile

App Android de FarmaStock hecha con **React Native + Expo (Expo Router, TypeScript)**, siguiendo las
Guías 04–15 de Programación Aplicada y adaptadas a las entidades **Cliente (1) — Venta (N)**.
Se conecta al mismo backend Spring Boot del proyecto (`../backend`, puerto 8081).

## Requisitos
- Node.js 22 o superior y npm.
- Android Studio con un dispositivo virtual (Device Manager). La app se abre con **Expo Go**,
  que Expo instala solo en el emulador la primera vez.
- Backend FarmaStock en marcha (ver `../README.md`). Para el área remota, con login activo.

## Arranque rápido (PowerShell, dentro de esta carpeta `mobile`)
```powershell
npm install
npx expo start --clear --port 8082
```
Expo (Metro) usa el puerto 8082 porque el 8081 lo ocupa el backend. También puedes usar `npm run android`.

### Teléfono físico con Expo Go (recomendado con 8 GB de RAM)
Copia `.env.example` como `.env` y pon la IP LAN de tu PC (`ipconfig`, adaptador Wi-Fi):
```dotenv
EXPO_PUBLIC_API_URL=http://192.168.0.11:8081/api
```
En un teléfono real `localhost` y `10.0.2.2` NO apuntan a la PC. Si `.env` no existe, la app usa
la misma IP desde la que Expo Go cargó el código, con el puerto 8081.
Escanea el QR con Expo Go (teléfono y PC en la misma Wi-Fi). Si la red aísla a los clientes,
`npx expo start --tunnel --port 8082` sirve para Metro, pero NO expone el backend.
Después de cambiar `.env` (por ejemplo, al cambiar de Wi-Fi), reinicia con `npx expo start --clear --port 8082`.

### Emulador
En el emulador de Android la PC es `http://10.0.2.2:8081/api`.

## Verificación
```powershell
npx tsc --noEmit      # TypeScript sin errores
npx vitest run        # 35 pruebas de dominio
.\scripts\verificar_entrega.ps1
```

## Qué guía cubre cada parte
| Guía | Tema | Dónde está |
|---|---|---|
| 04 | Formularios y validaciones | `src/domain/validaciones.ts`, `src/components/ClienteForm.tsx`, `VentaForm.tsx` |
| 05 | Estado compartido y CRUD local de clientes | `src/state/farmaReducer.ts`, `FarmaContext.tsx`, `src/app/clientes/*` |
| 06 | CRUD local de ventas y relación 1:N | `src/app/ventas/*`, reglas en `src/domain/farmaRules.ts` |
| 07 | Arquitectura: dominio, contratos, adaptadores y hooks | `src/domain/contracts.ts`, `src/infra/local/`, `src/hooks/useFarmaStats.ts` |
| 08 | HTTP y diagnóstico con Spring Boot | `src/infra/http/apiClient.ts`, `src/app/diagnostico.tsx` |
| 09 | CRUD REST de clientes | `src/infra/http/clientesApi.ts`, `src/app/remoto/clientes/*` |
| 10 | CRUD REST de ventas (confirmar/anular) | `src/infra/http/ventasApi.ts`, `src/app/remoto/ventas/*` |
| 11 | Login JWT y token seguro | `src/security/tokenStorage.ts`, `src/state/AuthContext.tsx`, `src/app/login.tsx`, `src/app/remoto/_layout.tsx` |
| 12 | SQLite, caché y sincronización manual | `src/offline/cache.ts`, `src/app/remoto/offline*` |
| 13 | Cámara, galería y subida de fotos | `src/infra/http/comprobantesApi.ts`, `src/app/remoto/comprobantes.tsx` |
| 14 | Pruebas y control de calidad | `tests/`, `CONTROL_QA.md` |
| 15 | APK / AAB y entrega | `eas.json`, `app.json` (`android.package`), `ENTREGA_FINAL.md`, `scripts/verificar_entrega.ps1` |

## Contrato REST que usa la app
| Método | Ruta bajo /api | Uso en la app |
|---|---|---|
| GET | /health | Diagnóstico |
| POST | /auth/login | Login → `{ accessToken, tokenType, expiresIn }` |
| GET/POST | /clientes | Listar / crear |
| GET/PUT/DELETE | /clientes/{id} | Detalle / editar o activar-inactivar / eliminar (409 si tiene ventas) |
| GET | /ventas?clienteId= | Ventas de un cliente (1:N) |
| GET/POST | /ventas | Listar / crear borrador |
| GET/PUT/DELETE | /ventas/{id} | Detalle / editar borrador / eliminar borrador |
| POST | /ventas/{id}/confirmar | Confirmar |
| POST | /ventas/{id}/anular | Anular con `{ motivo }` |
| POST/GET | /ventas/{id}/comprobante | Subir foto (multipart, campo `foto`) / verla |

## APK (Guía 15)
```powershell
npm install --global eas-cli
eas login
eas build -p android --profile preview   # APK para instalar directo
```
Necesitas tu propia cuenta de Expo. El perfil `production` genera un AAB para Google Play.

## Límites conocidos
- El módulo local vive en memoria: al recargar vuelven los datos de ejemplo.
- La sincronización offline envía solo ediciones de clientes existentes, a pedido. Si el servidor
  rechaza un cambio (por ejemplo, documento duplicado), queda en la cola para revisarlo.
- El backend no tiene control de versiones (`@Version`): si dos personas editan el mismo cliente,
  gana el último cambio sincronizado.
- La cuenta de login es de laboratorio; en producción hacen falta HTTPS y usuarios reales.
