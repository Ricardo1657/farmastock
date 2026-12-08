# Farmastock para defensa

> **Para ejecutarlo en otra PC y en un celular con Expo Go, sigue [COMO_EJECUTAR.md](COMO_EJECUTAR.md) paso a paso.**

Versión académica pequeña con exactamente **dos entidades de negocio: Cliente y Venta**, relacionadas 1:N. Incluye backend Java 21/Spring Boot/PostgreSQL, frontend React/TypeScript/Vite y app móvil Android React Native/Expo (`mobile/`). Está separada del proyecto completo y usa otra base de datos.

## Qué puedes demostrar

- CRUD de Cliente: listar, consultar, crear, editar, activar/inactivar y eliminar si no tiene ventas.
- CRUD de Venta en borrador, incluido el cambio de cliente.
- Confirmación y anulación con motivo. Una venta confirmada no se edita ni elimina.
- Relación Cliente 1:N Venta, selector de cliente, búsqueda, filtros, paginación y dashboard.
- Validaciones frontend/backend, errores 400/404/409 y persistencia real.

La venta contiene un concepto y un total ingresado manualmente. No agrega Producto, DetalleVenta, Usuario ni otras entidades. No incluye login, inventario, lotes, FEFO, devoluciones ni facturación fiscal. Es una adaptación para defensa, no el alcance completo del MVP original.

## 1 Crear la base en DataGrip

Conéctate a tu PostgreSQL y a la base postgres. Ejecuta con autocommit:

```sql
CREATE DATABASE farmastock_defensa;
```

Crea una conexión a esa base. No uses la base del proyecto completo. Flyway crea el esquema farmastock y las tablas al arrancar; no ejecutes manualmente las migraciones. V2 inserta dos clientes ficticios y un borrador para una demostración inicial. La tabla flyway_schema_history es técnica; no es una tercera entidad de negocio.

## 2 Abrir backend en IntelliJ

Abre la carpeta backend e importa pom.xml como Maven. Configura **JDK 21** en Project SDK y Maven Runner. Crea una configuración Application para:

```text
com.farmastock.defensa.FarmastockDefensaApplication
```

Variables de entorno de esa configuración:

```dotenv
DB_URL=jdbc:postgresql://localhost:5432/farmastock_defensa
DB_USER=postgres
DB_PASSWORD=TU_CLAVE_DE_POSTGRESQL
SERVER_PORT=8081
```

Usa tu usuario, contraseña y puerto reales. No publiques esas credenciales. Ejecuta la clase principal y comprueba `http://localhost:8081/api/health`.

Desde terminal, con JAVA_HOME apuntando a JDK 21:

```powershell
.\mvnw.cmd spring-boot:run
```

El proyecto no carga automáticamente archivos .env para Spring Boot: configura variables en IntelliJ o en la terminal.

## 3 Abrir frontend en WebStorm

Abre la carpeta frontend. Usa un Node.js compatible con el Vite del proyecto (Node 22.12+; se verificó con Node 26.9). En la terminal integrada:

```powershell
npm ci
npm run dev
```

Abre `http://127.0.0.1:5174`. El proxy apunta por defecto al backend en 8081. Si cambias su puerto, crea frontend/.env.development.local:

```dotenv
VITE_API_URL=/api
API_PROXY_TARGET=http://localhost:8081
```

Reinicia Vite. También puedes configurar una URL directa en VITE_API_URL; CORS permite localhost/127.0.0.1 en 5174 y 4174. Otros orígenes se configuran en el backend mediante APP_CORS_ALLOWED_ORIGINS.

## 4 App móvil Android (mobile/)

Sigue `mobile/README.md`. En resumen, con el backend en marcha y el emulador de Android Studio abierto:

```powershell
cd mobile
npm install
npx expo start --clear --port 8082
```

Pulsa `a` para abrir la app en el emulador (usa Expo Go). La app llama a `http://10.0.2.2:8081/api`.
Para el área remota con login (Guía 11) arranca el backend con seguridad activada:

```powershell
$env:FARMASTOCK_AUTH_REQUIRED='true'
$env:FARMASTOCK_JWT_SECRET='un-secreto-propio-de-mas-de-32-caracteres'
$env:FARMASTOCK_DEMO_USER='profesor'
$env:FARMASTOCK_DEMO_PASSWORD='Clave123!'
.\mvnw.cmd spring-boot:run
```

En IntelliJ agrega esas variables a la configuración Application. Con `FARMASTOCK_AUTH_REQUIRED=true` el frontend web
deja de funcionar porque no tiene login: para la defensa web arranca el backend sin esa variable.

## 5 Preparar la defensa

Empieza por `docs/GUION-DEFENSA.md`. Explica los dos modelos y sigue un POST desde el formulario hasta PostgreSQL. `docs/MODELO-Y-API.md` contiene el diagrama, reglas y endpoints; `docs/ALINEACION-GUIAS.md` indica qué patrón del curso demuestra cada parte.

Comprueba la persistencia con backend/database/01-verificar.sql. También tienes backend/requests.http para el HTTP Client de IntelliJ.

## 6 Compilar y probar

Backend, desde backend:

```powershell
.\mvnw.cmd test
.\mvnw.cmd package
```

`SeguridadYComprobanteTest` prueba el login JWT y los comprobantes sin base de datos. Las pruebas de integración requieren una base **farmastock_defensa_test** separada. Antes de cada caso vacían únicamente sus dos tablas; verifican el nombre de la base antes de hacerlo. Nunca configures una base con datos de trabajo para esas pruebas.

```powershell
$env:TEST_DB_URL='jdbc:postgresql://localhost:55436/farmastock_defensa_test'
$env:TEST_DB_USER='postgres'
$env:TEST_DB_PASSWORD='TU_CLAVE_DE_PRUEBAS'
.\mvnw.cmd verify -Pintegration
```

Frontend, desde frontend:

```powershell
npm run test:run
npm run build
npm run preview
```

Preview utiliza `http://127.0.0.1:4174` y sirve dist. Los resultados realmente ejecutados están en docs/VALIDACION.md. No se publicó el sistema ni se ejecutó un despliegue remoto.
