# Alineación con las guías

El usuario solicitó explícitamente una versión menor de dos entidades. Se adapta el patrón Cliente/Vehículo de las guías a **Cliente/Venta**, preservando sus objetivos técnicos y una regla del contexto farmacéutico: conservar la venta confirmada.

| Tema del curso | Demostración en esta versión |
|---|---|
| Java esencial y encapsulación | Cliente/Venta como clases puras, campos privados, constructores y comportamiento; EstadoVenta como enum. |
| Arquitectura hexagonal | Puertos IN/OUT, servicios de aplicación y adaptadores JPA/web por módulo. |
| Relación 1:N entre módulos | ClienteUseCase valida padre; Venta usa clienteId; ManyToOne solo en entidad JPA. |
| DTO y validaciones | Request/Response como records en dto; Bean Validation; mappers explícitos. |
| React TS Vite | App separado, modelos TS, componentes, hooks, servicios, rutas y layouts. |
| Routing y navegación | BrowserRouter, Outlet, NavLink, Inicio/Clientes/Ventas/404 y guía de defensa. |
| Formularios | Inputs controlados, tipos de formulario, validación y conversión de total/FK. |
| HTTP y CRUD | GET, GET/{id}, POST, PUT y DELETE reales de las dos entidades. |
| Relación desde React | Selector de cliente, cambio de padre en borrador, filtro y nombre resuelto sin N+1. |
| Estado y asincronía | useResource, useClientes/useVentas, cleanup y protección de respuestas obsoletas. |
| Componentes y UX | Tabla por props, búsqueda, filtros, paginación, dialog y estados de error/carga/éxito. |
| Integración final | Dashboard derivado, ErrorBoundary, pruebas frontend/backend, build y preview. |

## Adaptación explícita

El CRUD de Venta permite editar/reasignar/eliminar únicamente BORRADOR. CONFIRMADA solo puede anularse con motivo, sin borrar el registro. Esto permite demostrar los verbos HTTP y mantener una regla coherente con el contexto de Farmastock.

No se presenta esta versión como cumplimiento del alcance completo de farmacia: faltan por diseño productos, lotes, inventario, ventas con artículos, roles y otras funciones. Tampoco se fabrican commits por etapa ni evidencia personal de defensa. El código consolida los patrones para facilitar una demostración pequeña.

## Guías móviles 04–15 (carpeta `mobile/`)

La app React Native + Expo adapta ParkFlow360 (Cliente/Vehículo) a **Cliente/Venta**. `mobile/README.md` indica qué
archivo cubre cada guía. Para las Guías 11 y 13 el backend agrega `POST /api/auth/login` (JWT, desactivado por defecto)
y `POST|GET /api/ventas/{id}/comprobante`; el resto de la API no cambia. El campo `version` de ParkFlow360 no existe en
FarmaStock: la sincronización offline aplica el último cambio enviado.
