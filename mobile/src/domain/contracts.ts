import type { Cliente, Venta } from '../models/farma';

/** Este contrato NO depende de fetch, Expo, PostgreSQL ni Android. */
export interface FarmaRepository {
  listarClientes(): Promise<Cliente[]>;
  buscarCliente(id: number): Promise<Cliente | null>;
  listarVentas(clienteId?: number): Promise<Venta[]>;
}
