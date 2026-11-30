import * as SQLite from 'expo-sqlite';
import type { ClienteDto } from '../infra/http/clientesApi';
import { clientesApi } from '../infra/http/clientesApi';
import type { VentaDto } from '../infra/http/ventasApi';
import { ventasApi } from '../infra/http/ventasApi';
import { mensajeDeError } from '../infra/http/apiClient';

type FilaCliente = {
  id: number; nombre: string; apellido: string; documento: string;
  telefono: string; email: string; activo: number;
};
type FilaPendiente = Omit<FilaCliente, 'id'> & { cliente_id: number };
type FilaVenta = {
  id: number; cliente_id: number; concepto: string; total: number;
  fecha: string; estado: VentaDto['estado']; motivo_anulacion: string | null;
};

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;
function database(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) dbPromise = SQLite.openDatabaseAsync('farmastock_mobile.db');
  return dbPromise;
}

const aCliente = (f: FilaCliente): ClienteDto => ({
  id: f.id, nombre: f.nombre, apellido: f.apellido, documento: f.documento,
  telefono: f.telefono, email: f.email, activo: f.activo === 1,
});
const aVenta = (f: FilaVenta): VentaDto => ({
  id: f.id, clienteId: f.cliente_id, concepto: f.concepto, total: f.total,
  fecha: f.fecha, estado: f.estado, motivoAnulacion: f.motivo_anulacion,
});

/** execAsync solo para SQL constante. Los valores ingresan SIEMPRE por parámetros (?). */
export async function iniciarCache(): Promise<void> {
  const db = await database();
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS cached_clientes (
      id INTEGER PRIMARY KEY, nombre TEXT NOT NULL, apellido TEXT NOT NULL, documento TEXT NOT NULL,
      telefono TEXT NOT NULL, email TEXT NOT NULL, activo INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cached_ventas (
      id INTEGER PRIMARY KEY, cliente_id INTEGER NOT NULL, concepto TEXT NOT NULL, total REAL NOT NULL,
      fecha TEXT NOT NULL, estado TEXT NOT NULL, motivo_anulacion TEXT
    );
    CREATE TABLE IF NOT EXISTS pending_cliente_updates (
      cliente_id INTEGER PRIMARY KEY, nombre TEXT NOT NULL, apellido TEXT NOT NULL, documento TEXT NOT NULL,
      telefono TEXT NOT NULL, email TEXT NOT NULL, activo INTEGER NOT NULL
    );
    PRAGMA user_version = 1;
  `);
}

async function guardarClienteEnCache(db: SQLite.SQLiteDatabase, c: ClienteDto): Promise<void> {
  await db.runAsync(
    `INSERT OR REPLACE INTO cached_clientes(id,nombre,apellido,documento,telefono,email,activo)
     VALUES(?,?,?,?,?,?,?)`,
    c.id, c.nombre, c.apellido, c.documento, c.telefono, c.email, c.activo ? 1 : 0,
  );
}

export async function listarClientesCache(): Promise<ClienteDto[]> {
  await iniciarCache(); const db = await database();
  const filas = await db.getAllAsync<FilaCliente>('SELECT * FROM cached_clientes ORDER BY apellido, nombre');
  return filas.map(aCliente);
}

export async function listarVentasCache(clienteId?: number): Promise<VentaDto[]> {
  await iniciarCache(); const db = await database();
  const filas = clienteId === undefined
    ? await db.getAllAsync<FilaVenta>('SELECT * FROM cached_ventas ORDER BY fecha DESC, id DESC')
    : await db.getAllAsync<FilaVenta>('SELECT * FROM cached_ventas WHERE cliente_id = ? ORDER BY fecha DESC, id DESC', clienteId);
  return filas.map(aVenta);
}

/** Con conexión: reemplaza la copia local de clientes y ventas por lo que hay en PostgreSQL. */
export async function descargarDatos(): Promise<{ clientes: number; ventas: number }> {
  const [clientes, ventas] = await Promise.all([clientesApi.listar(), ventasApi.listar()]);
  await iniciarCache(); const db = await database();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM cached_clientes');
    await db.runAsync('DELETE FROM cached_ventas');
    for (const c of clientes) await guardarClienteEnCache(db, c);
    for (const v of ventas) {
      await db.runAsync(
        `INSERT OR REPLACE INTO cached_ventas(id,cliente_id,concepto,total,fecha,estado,motivo_anulacion)
         VALUES(?,?,?,?,?,?,?)`,
        v.id, v.clienteId, v.concepto, v.total, v.fecha, v.estado, v.motivoAnulacion,
      );
    }
    // Los cambios que siguen en cola no se pierden de vista al volver a descargar.
    await db.runAsync(`INSERT OR REPLACE INTO cached_clientes(id,nombre,apellido,documento,telefono,email,activo)
      SELECT cliente_id,nombre,apellido,documento,telefono,email,activo FROM pending_cliente_updates`);
  });
  return { clientes: clientes.length, ventas: ventas.length };
}

/** Sin conexión: el cambio de un cliente queda en cola y también se ve en la copia local. */
export async function dejarPendiente(cliente: ClienteDto): Promise<void> {
  await iniciarCache(); const db = await database();
  await db.runAsync(
    `INSERT OR REPLACE INTO pending_cliente_updates(cliente_id,nombre,apellido,documento,telefono,email,activo)
     VALUES (?,?,?,?,?,?,?)`,
    cliente.id, cliente.nombre, cliente.apellido, cliente.documento, cliente.telefono, cliente.email, cliente.activo ? 1 : 0,
  );
  await guardarClienteEnCache(db, cliente);
}

export async function contarPendientes(): Promise<number> {
  await iniciarCache(); const db = await database();
  const fila = await db.getFirstAsync<{ total: number }>('SELECT COUNT(*) AS total FROM pending_cliente_updates');
  return fila?.total ?? 0;
}

/** Envío MANUAL de la cola. Un rechazo (400/404/409) se conserva para revisarlo; no se pierde. */
export async function sincronizarPendientes(): Promise<{ correctos: number; fallidos: string[] }> {
  await iniciarCache(); const db = await database();
  const pendientes = await db.getAllAsync<FilaPendiente>('SELECT * FROM pending_cliente_updates ORDER BY cliente_id');
  let correctos = 0; const fallidos: string[] = [];
  for (const p of pendientes) {
    try {
      const actualizado = await clientesApi.editar(p.cliente_id, {
        nombre: p.nombre, apellido: p.apellido, documento: p.documento,
        telefono: p.telefono, email: p.email, activo: p.activo === 1,
      });
      await db.runAsync('DELETE FROM pending_cliente_updates WHERE cliente_id = ?', p.cliente_id);
      await guardarClienteEnCache(db, actualizado);
      correctos++;
    } catch (e) {
      fallidos.push(`Cliente ${p.cliente_id}: ${mensajeDeError(e)}`);
    }
  }
  return { correctos, fallidos };
}

/** Descarta un cambio pendiente que el servidor rechazó (decisión manual del usuario). */
export async function descartarPendiente(clienteId: number): Promise<void> {
  await iniciarCache(); const db = await database();
  await db.runAsync('DELETE FROM pending_cliente_updates WHERE cliente_id = ?', clienteId);
}

export async function idsPendientes(): Promise<number[]> {
  await iniciarCache(); const db = await database();
  const filas = await db.getAllAsync<{ cliente_id: number }>('SELECT cliente_id FROM pending_cliente_updates');
  return filas.map(f => f.cliente_id);
}
