# Validación de la versión de defensa

Verificado el 29 de octubre de 2026 con Java 21, Maven Wrapper 3.9.16, Spring Boot 3.5.16, PostgreSQL 17.11, React 19.3.1, Vite 8.3.5 y TypeScript 7.0.2. Las dependencias frontend están fijadas en package-lock.json.

## Pruebas automatizadas

| Comprobación | Resultado |
|---|---|
| Backend mvnw.cmd verify -Pintegration | BUILD SUCCESS: 13 pruebas, 0 fallos, 0 errores. |
| DomainRulesTest | 5 pruebas de normalización, invariantes de importes, cambio de padre, confirmación y anulación. |
| DefensaFlowIT | 8 pruebas de API con PostgreSQL: ambos CRUD, FK, cliente activo, documento único, 204, errores 400/404/409, CORS y confirmación concurrente. |
| Frontend npm run test:run | 11 pruebas aprobadas en 3 archivos. |
| Frontend npm run build | TypeScript estricto y build de producción correctos. |

Las pruebas frontend cubren validaciones de Cliente y Venta, búsqueda/paginación, resolución del nombre del cliente, conversión numérica de FK/importe, cambio de padre en formulario, navegación de páginas, HTTP 204, conflicto 409 y fallo de red.

DefensaFlowIT comprueba que las únicas tablas de negocio del esquema son cliente y venta. flyway_schema_history es la tabla técnica de migraciones. El backend declara exactamente dos clases @Entity; los modelos del dominio no contienen records ni dependencias Spring/JPA.

## Flujo probado en navegador

Se usó una base aislada farmastock_defensa_test en PostgreSQL temporal, puerto 55436. El backend de la prueba utilizó 18081, el servidor Vite 5174 y preview 4174. Las acciones se realizaron desde la interfaz y se verificaron después mediante consultas SQL de solo lectura.

1. Se crearon Ana Rojas (DEF-001) y Carlos Méndez (DEF-002), datos ficticios.
2. Se registró un borrador de Bs 45,50 para Ana.
3. Se editó mediante GET/PUT para asignarlo a Carlos y cambiar el concepto. La tabla y la FK reflejaron al nuevo padre.
4. Se confirmó. Los controles de edición/eliminación dejaron de estar disponibles.
5. Se anuló con motivo y el registro quedó visible como ANULADA, conservando importe y cliente.
6. Desde el build servido por preview se creó otra venta de Bs 20,00 para Ana y se confirmó.
7. Se recargó /ventas y se conservaron ruta y datos persistidos.
8. El dashboard mostró 2 clientes, 2 ventas, 1 confirmada y total confirmado Bs 20,00.
9. Una ruta inexistente mostró la página 404.
10. Se revisó el diseño en escritorio y en pantalla de 390 px; el resumen no desbordó horizontalmente.

Las pruebas automatizadas verificaron DELETE exitoso de un borrador/cliente sin ventas y rechazo 409 cuando existe historial asociado. No se simularon eliminaciones exitosas en el estado local.

La captura docs/vista.jpg procede de esa demostración en la base aislada. No representa datos personales del usuario ni sustituye las capturas y defensa del equipo.

## Límites

Esta es una adaptación académica de dos entidades. El total de venta es manual; no hay productos, detalle de artículos, inventario, usuarios ni autenticación. No se publicó la aplicación ni se ejecutó un despliegue remoto. Las pruebas no certifican el cumplimiento del alcance completo del proyecto farmacéutico original.
