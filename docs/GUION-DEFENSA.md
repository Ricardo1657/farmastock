# Guion de defensa de 8 a 10 minutos

## 1 Explica el alcance

“Esta es una versión académica reducida de Farmastock. Tiene Cliente y Venta con relación uno a muchos. El total es manual y la venta pasa de borrador a confirmada o anulada. No implementa inventario ni el MVP completo.”

## 2 Muestra la base en DataGrip

Abre el esquema farmastock y señala cliente.id, venta.cliente_id, la FK, el documento único y total numeric(12,2). Ejecuta 01-verificar.sql. Explica que flyway_schema_history es infraestructura y no una entidad del negocio.

## 3 Muestra el dominio en IntelliJ

- `cliente/domain/model/Cliente.java`: atributos privados, constructor, normalización y getters.
- `venta/domain/model/Venta.java`: clienteId, total y métodos actualizar, confirmar, anular.
- `venta/domain/model/EstadoVenta.java`: enum de estados válidos.

Explica: private impide el acceso directo al campo; final impide reasignarlo después de construir. Los métodos de Venta devuelven un nuevo estado válido. No hay setters indiscriminados ni anotaciones JPA dentro del dominio.

## 4 Demuestra el flujo desde WebStorm y navegador

1. Crea un cliente con documento nuevo.
2. Crea una venta seleccionando ese cliente. En Network muestra POST /api/ventas, el clienteId numérico y la respuesta 201.
3. Edita el borrador: cambia el concepto, el total o el cliente. Muestra PUT y comprueba la FK en DataGrip.
4. Intenta eliminar al cliente con venta: explica 409 y demuestra que la fila no desaparece.
5. Confirma la venta. Explica por qué desaparecen Editar/Eliminar y por qué el backend también rechaza esas operaciones.
6. Anula con motivo. El registro queda ANULADA y el dashboard excluye su importe del total confirmado.
7. Si necesitas mostrar un DELETE exitoso, crea un borrador desechable, elimínalo y muestra el 204. No elimines una venta confirmada.

## 5 Recorre una petición en el código

```text
VentaForm.tsx
  → ventaService.guardar
  → apiClient.apiFetch
  → VentaController.crear
  → VentaService.registrar
  → ClienteUseCase.validarActivo
  → VentaRepositoryPort.guardar
  → VentaPersistenceAdapter
  → VentaJpaRepository / PostgreSQL
  → VentaWebMapper / VentaResponse
  → onSaved / recarga del hook / VentaTable
```

Enseña la conversión `Number(form.clienteId)`: el select entrega texto, el request necesita número. Luego muestra VentaJpaEntity.cliente con ManyToOne y el mapper que devuelve clienteId al dominio.

## 6 Preguntas para practicar

| Pregunta | Idea que debes poder explicar |
|---|---|
| ¿Por qué no hay @Entity en Venta del dominio? | Persistencia y negocio son responsabilidades distintas. |
| ¿Por qué el DTO es record y el modelo class? | Se respeta la organización del curso: contrato HTTP frente a clase con reglas. |
| ¿Dónde vive realmente la FK? | En PostgreSQL; React envía el identificador y JPA mapea la relación. |
| ¿Por qué la tabla recibe clientes y ventas? | Resuelve nombres con un Map sin una petición por fila. |
| ¿Qué diferencia hay entre POST y PUT? | Crear recurso frente a actualizar uno identificado. |
| ¿Por qué fetch necesita response.ok? | Un HTTP 400/409 no rechaza automáticamente la Promise. |
| ¿Qué ocurre con un DELETE 204? | Se acepta sin llamar response.json(). |
| ¿Qué protege el backend además del formulario? | Cliente activo, FK, documento único, importes y transiciones de estado. |
| ¿Qué aporta Transactional? | Agrupa validación/escritura y permite rollback ante fallos. |
| ¿Qué evita AbortController y la bandera ignore? | Cancelación y sobrescritura por respuestas antiguas. |

Estos puntos son una referencia para practicar; comprende el código y prepara tu explicación con tus propias palabras. Las capturas del IDE y evidencias personales deben ser del equipo.
