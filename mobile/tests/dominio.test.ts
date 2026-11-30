import { describe, expect, it } from 'vitest';
import { CLIENTES, VENTAS } from '../src/data/demoData';
import {
  clienteExiste, documentoOcupado, puedeAnularVenta, puedeConfirmarVenta, puedeEditarVenta,
  puedeEliminarCliente, totalConfirmado, ventasDe,
} from '../src/domain/farmaRules';
import { farmaReducer, initialFarmaState, siguienteId } from '../src/state/farmaReducer';

const venta = (id: number) => VENTAS.find(v => v.id === id)!;
const cliente = (id: number) => CLIENTES.find(c => c.id === id)!;

describe('Relación Cliente (1) — Venta (N)', () => {
  it('Ana tiene dos ventas', () => expect(ventasDe(1, VENTAS)).toHaveLength(2));
  it('Diego no tiene ventas', () => expect(ventasDe(4, VENTAS)).toHaveLength(0));
  it('no se elimina a Ana porque tiene ventas', () => expect(puedeEliminarCliente(1, VENTAS)).toBe(false));
  it('sí se puede eliminar a Diego', () => expect(puedeEliminarCliente(4, VENTAS)).toBe(true));
  it('detecta documento duplicado aunque venga en minúsculas', () => expect(documentoOcupado(' demo-001', CLIENTES)).toBe(true));
  it('al editar, el propio documento no cuenta como duplicado', () => expect(documentoOcupado('DEMO-001', CLIENTES, 1)).toBe(false));
  it('solo acepta clientes existentes', () => expect(clienteExiste(88, CLIENTES)).toBe(false));
  it('genera ID consecutivo local', () => expect(siguienteId(CLIENTES)).toBe(5));
});

describe('Ciclo de vida de la venta', () => {
  it('solo un BORRADOR se edita', () => {
    expect(puedeEditarVenta(venta(102))).toBe(true);
    expect(puedeEditarVenta(venta(101))).toBe(false);
  });
  it('confirmar exige borrador y cliente activo', () => {
    expect(puedeConfirmarVenta(venta(102), cliente(1))).toBe(true);
    expect(puedeConfirmarVenta(venta(102), { ...cliente(1), activo: false })).toBe(false);
    expect(puedeConfirmarVenta(venta(101), cliente(1))).toBe(false);
  });
  it('solo una CONFIRMADA se anula', () => {
    expect(puedeAnularVenta(venta(101))).toBe(true);
    expect(puedeAnularVenta(venta(104))).toBe(false);
  });
  it('el total confirmado ignora borradores y anuladas', () => {
    expect(totalConfirmado(VENTAS)).toBe(99); // 18.50 + 35.50 + 45
  });
});

describe('Reducer local', () => {
  it('no elimina un cliente con ventas', () => {
    const estado = farmaReducer(initialFarmaState, { type: 'CLIENTE_ELIMINAR', id: 1 });
    expect(estado.clientes).toHaveLength(4);
  });
  it('sí elimina un cliente sin ventas', () => {
    const estado = farmaReducer(initialFarmaState, { type: 'CLIENTE_ELIMINAR', id: 4 });
    expect(estado.clientes).toHaveLength(3);
  });
  it('no registra ventas para un cliente inactivo', () => {
    const estado = farmaReducer(initialFarmaState, { type: 'VENTA_CREAR', payload: {
      id: 999, clienteId: 3, concepto: 'X', total: 1, fecha: '2026-11-28', estado: 'BORRADOR', motivoAnulacion: null,
    } });
    expect(estado).toBe(initialFarmaState);
  });
  it('confirma un borrador y luego no permite eliminarlo', () => {
    const confirmado = farmaReducer(initialFarmaState, { type: 'VENTA_CONFIRMAR', id: 102 });
    expect(confirmado.ventas.find(v => v.id === 102)?.estado).toBe('CONFIRMADA');
    const intento = farmaReducer(confirmado, { type: 'VENTA_ELIMINAR', id: 102 });
    expect(intento.ventas).toHaveLength(5);
  });
  it('anula una venta confirmada conservando el motivo', () => {
    const estado = farmaReducer(initialFarmaState, { type: 'VENTA_ANULAR', id: 103, motivo: '  Error de registro ' });
    expect(estado.ventas.find(v => v.id === 103)).toMatchObject({ estado: 'ANULADA', motivoAnulacion: 'Error de registro' });
  });
  it('no anula sin un motivo válido', () => {
    const estado = farmaReducer(initialFarmaState, { type: 'VENTA_ANULAR', id: 103, motivo: 'x' });
    expect(estado).toBe(initialFarmaState);
  });
  it('no modifica el estado original (inmutabilidad)', () => {
    farmaReducer(initialFarmaState, { type: 'VENTA_CONFIRMAR', id: 102 });
    expect(initialFarmaState.ventas.find(v => v.id === 102)?.estado).toBe('BORRADOR');
  });
});
