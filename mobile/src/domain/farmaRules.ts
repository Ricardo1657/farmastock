import type { Cliente, Venta } from '../models/farma';
import { normalizarDocumento } from './validaciones';

/** Dominio: reglas independientes de React, pantallas y HTTP. */

/** Regla 6 del backend: un cliente con CUALQUIER venta asociada no puede eliminarse. */
export function puedeEliminarCliente(clienteId: number, ventas: readonly Venta[]): boolean {
  return !ventas.some(v => v.clienteId === clienteId);
}

/** El documento es único: se compara ya normalizado. */
export function documentoOcupado(documento: string, clientes: readonly Cliente[], exceptoId?: number): boolean {
  const buscado = normalizarDocumento(documento);
  return clientes.some(c => c.documento === buscado && c.id !== exceptoId);
}

export function clienteExiste(id: number, clientes: readonly Cliente[]): boolean {
  return clientes.some(c => c.id === id);
}

export function clientesActivos(clientes: readonly Cliente[]): Cliente[] {
  return clientes.filter(c => c.activo);
}

export function ventasDe(clienteId: number, ventas: readonly Venta[]): Venta[] {
  return ventas.filter(v => v.clienteId === clienteId);
}

/** Regla 3: solo un BORRADOR puede editarse, reasignarse o eliminarse. */
export const puedeEditarVenta = (venta: Venta): boolean => venta.estado === 'BORRADOR';

/** Reglas 4 y 7: confirmar exige BORRADOR y un cliente activo. */
export function puedeConfirmarVenta(venta: Venta, cliente: Cliente | undefined): boolean {
  return venta.estado === 'BORRADOR' && !!cliente && cliente.activo;
}

/** Regla 5: solo una CONFIRMADA puede anularse. */
export const puedeAnularVenta = (venta: Venta): boolean => venta.estado === 'CONFIRMADA';

/** Suma de ventas confirmadas, redondeada a centavos. Las anuladas no cuentan. */
export function totalConfirmado(ventas: readonly Venta[]): number {
  const centavos = ventas
    .filter(v => v.estado === 'CONFIRMADA')
    .reduce((suma, v) => suma + Math.round(v.total * 100), 0);
  return centavos / 100;
}

export const nombreCompleto = (cliente: Pick<Cliente, 'nombre' | 'apellido'>): string =>
  `${cliente.nombre} ${cliente.apellido}`.trim();
