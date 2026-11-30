import type { Cliente, Venta } from '../models/farma';

// Datos inventados para practicar; NO vienen de PostgreSQL.
export const CLIENTES: readonly Cliente[] = [
  { id: 1, nombre: 'Ana', apellido: 'Rojas', documento: 'DEMO-001', telefono: '70000001', email: 'ana@ejemplo.test', activo: true },
  { id: 2, nombre: 'Luis', apellido: 'Pérez', documento: 'DEMO-002', telefono: '70000002', email: 'luis@ejemplo.test', activo: true },
  { id: 3, nombre: 'Marta', apellido: 'Gómez', documento: 'DEMO-003', telefono: '', email: '', activo: false },
  { id: 4, nombre: 'Diego', apellido: 'Ruiz', documento: 'DEMO-004', telefono: '70000004', email: 'diego@ejemplo.test', activo: true },
];

export const VENTAS: readonly Venta[] = [
  { id: 101, clienteId: 1, concepto: 'Paracetamol 500 mg x 20', total: 18.5, fecha: '2026-11-20', estado: 'CONFIRMADA', motivoAnulacion: null },
  { id: 102, clienteId: 1, concepto: 'Alcohol en gel 250 ml', total: 22, fecha: '2026-11-22', estado: 'BORRADOR', motivoAnulacion: null },
  { id: 103, clienteId: 2, concepto: 'Vitamina C 1 g x 10', total: 35.5, fecha: '2026-11-23', estado: 'CONFIRMADA', motivoAnulacion: null },
  { id: 104, clienteId: 3, concepto: 'Ibuprofeno 400 mg x 10', total: 12, fecha: '2026-11-18', estado: 'ANULADA', motivoAnulacion: 'Registro duplicado' },
  { id: 105, clienteId: 3, concepto: 'Termómetro digital', total: 45, fecha: '2026-11-19', estado: 'CONFIRMADA', motivoAnulacion: null },
];
