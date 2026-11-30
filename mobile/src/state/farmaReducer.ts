import { CLIENTES, VENTAS } from '../data/demoData';
import type { Cliente, Venta } from '../models/farma';
import {
  clienteExiste, documentoOcupado, puedeAnularVenta, puedeConfirmarVenta,
  puedeEditarVenta, puedeEliminarCliente,
} from '../domain/farmaRules';
import { validarMotivo } from '../domain/validaciones';

export type FarmaState = { clientes: Cliente[]; ventas: Venta[] };
export type FarmaAction =
  | { type: 'CLIENTE_CREAR'; payload: Cliente }
  | { type: 'CLIENTE_EDITAR'; payload: Cliente }
  | { type: 'CLIENTE_ELIMINAR'; id: number }
  | { type: 'VENTA_CREAR'; payload: Venta }
  | { type: 'VENTA_EDITAR'; payload: Pick<Venta, 'id' | 'clienteId' | 'concepto' | 'total'> }
  | { type: 'VENTA_ELIMINAR'; id: number }
  | { type: 'VENTA_CONFIRMAR'; id: number }
  | { type: 'VENTA_ANULAR'; id: number; motivo: string };

export const initialFarmaState: FarmaState = { clientes: [...CLIENTES], ventas: [...VENTAS] };

const activo = (state: FarmaState, id: number) => state.clientes.find(c => c.id === id)?.activo === true;

/**
 * No modificamos el arreglo original: React requiere inmutabilidad.
 * Si una acción viola una regla, se devuelve el MISMO estado (la pantalla avisa antes).
 */
export function farmaReducer(state: FarmaState, action: FarmaAction): FarmaState {
  switch (action.type) {
    case 'CLIENTE_CREAR':
      if (state.clientes.some(c => c.id === action.payload.id)) return state;
      if (documentoOcupado(action.payload.documento, state.clientes)) return state;
      return { ...state, clientes: [...state.clientes, action.payload] };
    case 'CLIENTE_EDITAR':
      if (documentoOcupado(action.payload.documento, state.clientes, action.payload.id)) return state;
      return { ...state, clientes: state.clientes.map(c => c.id === action.payload.id ? action.payload : c) };
    case 'CLIENTE_ELIMINAR':
      // Regla 1:N: si el cliente tiene ventas (de cualquier estado), se impide borrarlo.
      if (!puedeEliminarCliente(action.id, state.ventas)) return state;
      return { ...state, clientes: state.clientes.filter(c => c.id !== action.id) };
    case 'VENTA_CREAR':
      if (!clienteExiste(action.payload.clienteId, state.clientes) || !activo(state, action.payload.clienteId)) return state;
      if (state.ventas.some(v => v.id === action.payload.id)) return state;
      return { ...state, ventas: [...state.ventas, { ...action.payload, estado: 'BORRADOR', motivoAnulacion: null }] };
    case 'VENTA_EDITAR': {
      const actual = state.ventas.find(v => v.id === action.payload.id);
      if (!actual || !puedeEditarVenta(actual) || !activo(state, action.payload.clienteId)) return state;
      return { ...state, ventas: state.ventas.map(v => v.id === actual.id ? { ...actual, ...action.payload } : v) };
    }
    case 'VENTA_ELIMINAR': {
      const actual = state.ventas.find(v => v.id === action.id);
      if (!actual || !puedeEditarVenta(actual)) return state;
      return { ...state, ventas: state.ventas.filter(v => v.id !== action.id) };
    }
    case 'VENTA_CONFIRMAR': {
      const actual = state.ventas.find(v => v.id === action.id);
      if (!actual || !puedeConfirmarVenta(actual, state.clientes.find(c => c.id === actual.clienteId))) return state;
      return { ...state, ventas: state.ventas.map(v => v.id === actual.id ? { ...actual, estado: 'CONFIRMADA' } : v) };
    }
    case 'VENTA_ANULAR': {
      const actual = state.ventas.find(v => v.id === action.id);
      if (!actual || !puedeAnularVenta(actual) || validarMotivo(action.motivo)) return state;
      return { ...state, ventas: state.ventas.map(v => v.id === actual.id
        ? { ...actual, estado: 'ANULADA', motivoAnulacion: action.motivo.trim() } : v) };
    }
  }
}

export const siguienteId = (registros: readonly { id: number }[]): number =>
  Math.max(0, ...registros.map(r => r.id)) + 1;
