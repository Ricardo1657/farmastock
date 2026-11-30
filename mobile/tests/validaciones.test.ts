import { describe, expect, it } from 'vitest';
import {
  convertirTotal, limpiarCliente, normalizarDocumento, validarCliente, validarMotivo, validarVenta,
} from '../src/domain/validaciones';

const clienteValido = { nombre: 'Ana', apellido: 'Rojas', documento: 'demo-009', telefono: '', email: '', activo: true };

describe('Validaciones de Cliente', () => {
  it('normaliza el documento en mayúsculas y sin espacios', () => {
    expect(normalizarDocumento('  demo-009 ')).toBe('DEMO-009');
  });
  it('acepta un cliente con email vacío (es opcional)', () => {
    expect(validarCliente(clienteValido)).toEqual({});
  });
  it('rechaza nombre, apellido y documento vacíos', () => {
    const errores = validarCliente({ ...clienteValido, nombre: ' ', apellido: '', documento: '  ' });
    expect(errores.nombre).toBeTruthy();
    expect(errores.apellido).toBeTruthy();
    expect(errores.documento).toBeTruthy();
  });
  it('rechaza un correo con formato inválido', () => {
    expect(validarCliente({ ...clienteValido, email: 'no-es-correo' }).email).toBeTruthy();
  });
  it('respeta los límites de longitud del backend', () => {
    expect(validarCliente({ ...clienteValido, nombre: 'x'.repeat(81) }).nombre).toBeTruthy();
    expect(validarCliente({ ...clienteValido, documento: 'x'.repeat(31) }).documento).toBeTruthy();
  });
  it('limpia el formulario como lo espera ClienteRequest', () => {
    expect(limpiarCliente({ ...clienteValido, nombre: ' Ana ', email: ' ANA@Ejemplo.COM ' }))
      .toMatchObject({ nombre: 'Ana', documento: 'DEMO-009', email: 'ana@ejemplo.com' });
  });
});

describe('Validaciones de Venta', () => {
  it('convierte totales con punto o coma y hasta 2 decimales', () => {
    expect(convertirTotal('35.50')).toBe(35.5);
    expect(convertirTotal('35,5')).toBe(35.5);
    expect(convertirTotal('12')).toBe(12);
  });
  it('rechaza total cero, negativo, con 3 decimales o con letras', () => {
    expect(convertirTotal('0')).toBeNull();
    expect(convertirTotal('-5')).toBeNull();
    expect(convertirTotal('1.234')).toBeNull();
    expect(convertirTotal('abc')).toBeNull();
  });
  it('exige un cliente ACTIVO de la lista', () => {
    expect(validarVenta({ clienteId: 3, concepto: 'Venta', total: '10' }, [1, 2]).clienteId).toBeTruthy();
    expect(validarVenta({ clienteId: null, concepto: 'Venta', total: '10' }, [1, 2]).clienteId).toBeTruthy();
  });
  it('exige concepto y total válidos', () => {
    const errores = validarVenta({ clienteId: 1, concepto: '  ', total: '0' }, [1]);
    expect(errores.concepto).toBeTruthy();
    expect(errores.total).toBeTruthy();
  });
  it('acepta una venta correcta', () => {
    expect(validarVenta({ clienteId: 1, concepto: 'Paracetamol', total: '18.50' }, [1])).toEqual({});
  });
  it('el motivo de anulación debe tener entre 3 y 200 caracteres', () => {
    expect(validarMotivo('no')).toBeTruthy();
    expect(validarMotivo('x'.repeat(201))).toBeTruthy();
    expect(validarMotivo('Error de registro')).toBeNull();
  });
});
