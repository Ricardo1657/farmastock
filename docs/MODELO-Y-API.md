# Modelo y API

## Dos entidades

```mermaid
erDiagram
    CLIENTE ||--o{ VENTA : registra
    CLIENTE {
        bigint id PK
        string nombre
        string apellido
        string documento UK
        string telefono
        string email
        boolean activo
    }
    VENTA {
        bigint id PK
        bigint cliente_id FK
        string concepto
        decimal total
        date fecha
        string estado
        string motivo_anulacion
    }
```

Un cliente puede no tener ventas o tener muchas. Cada venta requiere un cliente existente. EstadoVenta es un enum, no una entidad ni una tabla adicional. La relación ManyToOne está en VentaJpaEntity; Venta de dominio conserva únicamente clienteId.

## Reglas de negocio

1. Nombre, apellido y documento de cliente son obligatorios. Documento se normaliza a mayúsculas y es único. Email es opcional, pero debe ser válido si se informa.
2. Una venta requiere cliente activo, concepto y total positivo con hasta dos decimales. La fecha la asigna el backend según America/La_Paz.
3. La venta nace BORRADOR. Puede editarse, cambiar a otro cliente activo o eliminarse antes de confirmar.
4. Confirmar cambia BORRADOR a CONFIRMADA. Desde ese momento concepto, total, fecha y cliente quedan protegidos.
5. Solo una CONFIRMADA puede anularse. ANULADA conserva datos y motivo de 3–200 caracteres; no puede volver a confirmarse ni eliminarse.
6. Un cliente con cualquier venta asociada no puede eliminarse. Puede inactivarse; su historial permanece.
7. Inactivar un cliente impide crear nuevas ventas para él y confirmar sus borradores. No altera ventas ya confirmadas.

El total representa una operación resumida: no hay líneas de productos ni cálculo de stock. La eliminación de borradores no borra una venta confirmada; es la adaptación que permite demostrar DELETE sin perder el historial comercial confirmado.

## Endpoints

| Método | Ruta bajo /api | Resultado |
|---|---|---|
| GET | /clientes | Lista ClienteResponse[] |
| GET | /clientes/{id} | Cliente o 404 |
| POST | /clientes | 201 y cliente creado |
| PUT | /clientes/{id} | Cliente actualizado |
| DELETE | /clientes/{id} | 204; 409 si tiene ventas |
| GET | /ventas | Lista VentaResponse[] |
| GET | /ventas?clienteId=1 | Ventas del cliente |
| GET | /ventas/{id} | Venta o 404 |
| POST | /ventas | 201 y borrador creado |
| PUT | /ventas/{id} | Actualiza solo borrador |
| DELETE | /ventas/{id} | 204 solo si es borrador |
| POST | /ventas/{id}/confirmar | Confirmación o 409 |
| POST | /ventas/{id}/anular | Anulación con motivo o 409 |
| POST | /ventas/{id}/comprobante | Sube la foto del comprobante (multipart, campo `foto`, JPEG/PNG ≤ 4 MB) |
| GET | /ventas/{id}/comprobante | Devuelve la imagen o 404 si la venta no tiene comprobante |
| POST | /auth/login | `{"username","password"}` → `{accessToken, tokenType, expiresIn}` o 401 |
| GET | /health | Pública siempre |

Petición Cliente:

```json
{"nombre":"Ana","apellido":"Rojas","documento":"DEMO-003","telefono":"","email":"","activo":true}
```

Petición Venta:

```json
{"clienteId":1,"concepto":"Venta de demostración","total":35.50}
```

Anulación:

```json
{"motivo":"Error de registro"}
```

Los campos id, fecha y estado no los decide el formulario al crear. Las respuestas contienen los datos definitivos. ErrorResponse centraliza timestamp, status, message, path y fieldErrors; también lo usan los errores 401/403 de seguridad. 400 indica validación/formato; 404 inexistencia; 409 conflicto de negocio o integridad. DELETE 204 no tiene body.

## Organización

```text
cliente / venta
  domain/model             clases Java con private final y reglas
  domain/port/in            casos de uso públicos
  domain/port/out           contratos de repositorio
  application/service      coordinación y transacciones
  infrastructure/adapter/in/web
    Controller, dto, mapper
  infrastructure/adapter/out/persistence
    entity, repository, mapper, adaptador
```

VentaService valida al padre mediante ClienteUseCase, no mediante el repositorio JPA de Cliente. El adaptador maneja la FK y el dominio permanece independiente de Spring/JPA. Los DTO son records y nunca sustituyen las clases del dominio.

## Seguridad (app móvil, Guía 11)

`farmastock.security.required` (variable `FARMASTOCK_AUTH_REQUIRED`) vale `false` por defecto: la API queda abierta
como antes y el frontend web funciona sin cambios. Con `true`, todo `/api` exige `Authorization: Bearer <token>`,
excepto `/api/health` y `/api/auth/login`; sin token o con un token falso/vencido la respuesta es 401 con ErrorResponse.
El token es un JWT HS256 firmado con `FARMASTOCK_JWT_SECRET` (32+ bytes) y dura `FARMASTOCK_JWT_MINUTES` (60).
La cuenta es única y de laboratorio (`FARMASTOCK_DEMO_USER` / `FARMASTOCK_DEMO_PASSWORD`); no es un sistema de usuarios.

## Comprobantes (app móvil, Guía 13)

`ComprobanteController` → `ComprobanteUseCase` (valida que la venta exista mediante `VentaUseCase`) →
`ComprobanteStoragePort` → `ComprobanteArchivoAdapter`, que guarda `venta_{id}.jpg|png` en
`FARMASTOCK_COMPROBANTES_DIR` (por defecto `archivos-dev/comprobantes`, ignorada por Git). El dominio `Comprobante`
acepta solo JPEG o PNG reconocidos por sus primeros bytes, no por la extensión. No se agrega tabla ni entidad nueva.
