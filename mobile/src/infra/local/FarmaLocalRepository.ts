import type { FarmaRepository } from '../../domain/contracts';
import type { Cliente, Venta } from '../../models/farma';
import { CLIENTES, VENTAS } from '../../data/demoData';

/** Adaptador de ejemplo: otra implementación (HTTP) cumple el mismo contrato. */
export class FarmaLocalRepository implements FarmaRepository {
  async listarClientes(): Promise<Cliente[]> { return [...CLIENTES]; }
  async buscarCliente(id: number): Promise<Cliente | null> {
    return CLIENTES.find(c => c.id === id) ?? null;
  }
  async listarVentas(clienteId?: number): Promise<Venta[]> {
    return VENTAS.filter(v => clienteId === undefined || v.clienteId === clienteId);
  }
}
