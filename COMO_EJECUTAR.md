# FarmaStock 360: cómo ejecutarlo en otra PC y en otro celular

Guía paso a paso para Windows 10/11 y un celular Android con **Expo Go**. No necesitas el emulador de Android.

El proyecto tiene tres partes:

| Carpeta | Qué es | Herramienta | Puerto |
|---|---|---|---|
| `backend/` | API Spring Boot (Java 21) + PostgreSQL | IntelliJ IDEA | 8081 |
| `mobile/` | App móvil Expo (React Native + TypeScript) | WebStorm o VS Code | 8082 (Metro) |
| `frontend/` | Web React + Vite (opcional) | WebStorm | 5174 |

---

## Paso 0. Instalar lo necesario (una sola vez)

1. **JDK 21** (por ejemplo Eclipse Temurin 21 u Oracle JDK 21).
2. **PostgreSQL** (versión 15 o superior). Anota la contraseña del usuario `postgres`.
3. **Node.js 22 o superior** (incluye npm). Compruébalo en PowerShell:
   ```powershell
   node -v
   npm -v
   ```
4. **IntelliJ IDEA** (para el backend) y **WebStorm** o VS Code (para la app).
5. En el celular Android, instala **Expo Go** desde la Play Store.

> Ubica el proyecto en una ruta local corta, por ejemplo `C:\dev\farmastock`. Evita OneDrive.

---

## Paso 1. Descomprimir el proyecto

Descomprime el zip en `C:\dev\` para que quede `C:\dev\farmastock\` con las carpetas `backend`, `mobile` y `frontend`.

---

## Paso 2. Crear la base de datos

En DataGrip, pgAdmin o `psql`, conectado a la base `postgres`, ejecuta:

```sql
CREATE DATABASE farmastock_defensa;
```

Nada más. Las tablas y los datos de ejemplo (2 clientes y 1 venta) los crea el backend solo, con Flyway, la primera vez que arranca. No ejecutes las migraciones a mano.

---

## Paso 3. Arrancar el backend en IntelliJ

1. IntelliJ → **File → Open** → elige `C:\dev\farmastock\backend` (la carpeta que tiene `pom.xml`). Acepta abrirlo como proyecto Maven y espera a que descargue las dependencias.
2. **File → Project Structure → Project SDK**: elige **JDK 21**.
3. Abre `src/main/java/com/farmastock/defensa/FarmastockDefensaApplication.java` y pulsa el ▶ verde junto a `main` una vez (fallará por falta de contraseña; es normal).
4. **Run → Edit Configurations → FarmastockDefensaApplication → Environment variables**, pega (con TU contraseña de PostgreSQL):
   ```
   DB_URL=jdbc:postgresql://localhost:5432/farmastock_defensa;DB_USER=postgres;DB_PASSWORD=TU_CLAVE;SERVER_PORT=8081
   ```
5. Pulsa **Run**. Cuando la consola diga `Started FarmastockDefensaApplication`, el backend está listo.
6. Compruébalo en PowerShell:
   ```powershell
   Invoke-RestMethod http://localhost:8081/api/health
   ```
   Debe responder `status: OK`.

> Si dice **"Port 8081 was already in use"**, hay otro backend abierto. Ciérralo (botón ■ rojo en IntelliJ o la terminal donde corra) y vuelve a pulsar Run.

---

## Paso 4. Averiguar la IP de la PC en la red Wi-Fi

El celular no entiende `localhost`: necesita la IP de la PC en la red Wi-Fi.

```powershell
ipconfig
```

Busca el adaptador **Wi-Fi** → **Dirección IPv4**, por ejemplo `192.168.0.25`. La llamaremos `TU_IP`.

Prueba que el backend responde por esa IP:

```powershell
Invoke-RestMethod http://TU_IP:8081/api/health
```

---

## Paso 5. Configurar la app móvil

1. Abre PowerShell en la carpeta de la app:
   ```powershell
   cd C:\dev\farmastock\mobile
   ```
2. Instala las dependencias (tarda unos minutos la primera vez):
   ```powershell
   npm.cmd install
   ```
3. Crea el archivo `.env` copiando el ejemplo:
   ```powershell
   Copy-Item .env.example .env
   notepad .env
   ```
4. Deja una sola línea con tu IP (sin espacios y terminando en `/api`):
   ```
   EXPO_PUBLIC_API_URL=http://TU_IP:8081/api
   ```
   Guarda y cierra.

> Si te olvidas del `.env`, la app usa automáticamente la IP desde la que Expo Go la cargó, con el puerto 8081.

---

## Paso 6. Comprobaciones rápidas (opcional, recomendado)

```powershell
npx.cmd tsc --noEmit
npx.cmd vitest run
npx.cmd expo-doctor
```

Deben terminar sin errores (35 pruebas en verde).

---

## Paso 7. Arrancar la app y abrirla en el celular

1. Con el backend encendido, en `C:\dev\farmastock\mobile`:
   ```powershell
   npx.cmd expo start --clear --port 8082
   ```
   Usamos el puerto **8082** porque el 8081 es del backend.
2. Aparece un **código QR** en la terminal.
3. Conecta el celular a **la misma Wi-Fi** que la PC.
4. Abre **Expo Go** → **Scan QR code** → escanea el QR. La primera carga tarda unos 30 segundos.
   - Si el QR no abre, en Expo Go escribe a mano la dirección que muestra la terminal: `exp://TU_IP:8082`.

---

## Paso 8. Probar que la app habla con el backend

1. En la app, toca **Diagnóstico de conexión (GET /health)** → **Probar GET /health**. Debe decir `HTTP 200 - OK`.
2. Vuelve al inicio → **Iniciar sesión para el área remota**:
   - Usuario: `profesor`
   - Contraseña: `Clave123!`
3. En el **Área remota (PostgreSQL)** abre **Clientes** y **Ventas**: verás los datos reales de la base (Ana Rojas, Carlos Méndez y su venta).

> Las opciones **"Gestionar clientes / ventas"** del inicio son un módulo local de práctica con datos inventados (`src/data/demoData.ts`). Los datos reales están en el **Área remota**.

---

## Si algo falla

| Síntoma | Solución |
|---|---|
| Expo Go no conecta al escanear el QR | PC y celular en la misma Wi-Fi. Si la red aísla dispositivos (redes de universidad o invitados), usa `npx.cmd expo start --tunnel --port 8082`. Ojo: el túnel solo sirve para la app; el backend debe seguir accesible por la IP LAN. |
| "Error de conexión con http://..." en la app | Backend apagado, IP incorrecta en `.env` o firewall. Revisa el Paso 4 desde la PC. |
| Windows pregunta por el firewall al arrancar Java o Node | Pulsa **Permitir** (al menos en redes privadas). Si tu Wi-Fi está como "Pública", marca también esa opción o cambia la red a "Privada" en Configuración → Red e Internet → Wi-Fi. |
| PowerShell bloquea `npm` / `npx` ("la ejecución de scripts está deshabilitada") | Usa `npm.cmd` y `npx.cmd`, como en esta guía. |
| Cambiaste de red Wi-Fi y dejó de funcionar | Tu IP cambió: repite el Paso 4, actualiza `mobile\.env` y reinicia con `npx.cmd expo start --clear --port 8082`. |
| Login 401 "Usuario o contraseña incorrectos" | Usa `profesor` / `Clave123!` (salvo que hayas definido `FARMASTOCK_DEMO_USER` / `FARMASTOCK_DEMO_PASSWORD`). |
| "Port 8081 was already in use" | Ya hay un backend corriendo. Ciérralo antes de lanzar otro. |

---

## Abrir el código para estudiarlo

- **App móvil:** WebStorm → File → Open → `C:\dev\farmastock\mobile`.
  En Settings → Languages & Frameworks: *Node.js* = tu `node.exe`; *TypeScript* = el del proyecto (`node_modules\typescript`).
  - `src/app/` pantallas (cada archivo es una ruta), `src/infra/http/` llamadas al backend, `src/models/farma.ts` tipos `Cliente` y `Venta`.
- **Backend:** IntelliJ → `C:\dev\farmastock\backend`. Endpoints en `.../infrastructure/adapter/in/web/`.

## Resumen de la API

| Método | Ruta | Uso |
|---|---|---|
| GET | `/api/health` | Estado del servidor |
| POST | `/api/auth/login` | `{ "username", "password" }` → `accessToken` |
| GET/POST | `/api/clientes` | Listar / crear cliente |
| GET/PUT/DELETE | `/api/clientes/{id}` | Ver / editar / eliminar cliente |
| GET/POST | `/api/ventas` (`?clienteId=`) | Listar / crear venta (`clienteId`, `concepto`, `total`) |
| GET/PUT/DELETE | `/api/ventas/{id}` | Ver / editar / eliminar venta |
| POST | `/api/ventas/{id}/confirmar` | Confirmar venta |
| POST | `/api/ventas/{id}/anular` | Anular con `{ "motivo" }` |
| GET/POST | `/api/ventas/{id}/comprobante` | Ver / subir foto (campo `foto`) |
