/** Reglas puras: se prueban sin Android ni base de datos. Repiten las del backend. */

// ---------- Cliente ----------
export type ClienteFormValue = {
  nombre: string;
  apellido: string;
  documento: string;
  telefono: string;
  email: string;
  activo: boolean;
};
export type ClienteFormErrores = Partial<Record<'nombre' | 'apellido' | 'documento' | 'telefono' | 'email', string>>;

/** El backend guarda el documento en mayúsculas y sin espacios alrededor. */
export const normalizarDocumento = (documento: string): string => documento.trim().toUpperCase();

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarCliente(entrada: ClienteFormValue): ClienteFormErrores {
  const errores: ClienteFormErrores = {};
  const nombre = entrada.nombre.trim();
  const apellido = entrada.apellido.trim();
  if (!nombre) errores.nombre = 'El nombre es obligatorio.';
  else if (nombre.length > 80) errores.nombre = 'Máximo 80 caracteres.';
  if (!apellido) errores.apellido = 'El apellido es obligatorio.';
  else if (apellido.length > 80) errores.apellido = 'Máximo 80 caracteres.';
  const documento = normalizarDocumento(entrada.documento);
  if (!documento) errores.documento = 'El documento es obligatorio.';
  else if (documento.length > 30) errores.documento = 'Máximo 30 caracteres.';
  if (entrada.telefono.trim().length > 30) errores.telefono = 'Máximo 30 caracteres.';
  const email = entrada.email.trim();
  if (email && !EMAIL.test(email)) errores.email = 'Escribe un correo con formato nombre@dominio.com o déjalo vacío.';
  else if (email.length > 120) errores.email = 'Máximo 120 caracteres.';
  return errores;
}

/** Deja el formulario como lo espera el backend (ClienteRequest). */
export function limpiarCliente(entrada: ClienteFormValue): ClienteFormValue {
  return {
    nombre: entrada.nombre.trim(),
    apellido: entrada.apellido.trim(),
    documento: normalizarDocumento(entrada.documento),
    telefono: entrada.telefono.trim(),
    email: entrada.email.trim().toLowerCase(),
    activo: entrada.activo,
  };
}

// ---------- Venta ----------
/** El total se escribe como texto en el TextInput; se convierte al guardar. */
export type VentaFormValue = { clienteId: number | null; concepto: string; total: string };
export type VentaFormErrores = Partial<Record<keyof VentaFormValue, string>>;

/** Acepta 35, 35.5, 35.50 o 35,50. Devuelve null si no es un número positivo con hasta 2 decimales. */
export function convertirTotal(texto: string): number | null {
  const limpio = texto.trim().replace(',', '.');
  if (!/^\d{1,10}(\.\d{1,2})?$/.test(limpio)) return null;
  const numero = Number(limpio);
  return numero >= 0.01 ? numero : null;
}

/** idsClientesActivos: solo un cliente ACTIVO puede recibir una venta nueva o reasignada. */
export function validarVenta(entrada: VentaFormValue, idsClientesActivos: readonly number[]): VentaFormErrores {
  const errores: VentaFormErrores = {};
  if (entrada.clienteId === null || !idsClientesActivos.includes(entrada.clienteId)) {
    errores.clienteId = 'Selecciona un cliente activo de la lista.';
  }
  const concepto = entrada.concepto.trim();
  if (!concepto) errores.concepto = 'El concepto es obligatorio.';
  else if (concepto.length > 200) errores.concepto = 'Máximo 200 caracteres.';
  if (convertirTotal(entrada.total) === null) {
    errores.total = 'Escribe un monto mayor a 0 con hasta 2 decimales. Ejemplo: 35.50';
  }
  return errores;
}

/** Motivo de anulación: obligatorio, entre 3 y 200 caracteres (igual que AnulacionRequest). */
export function validarMotivo(motivo: string): string | null {
  const limpio = motivo.trim();
  if (limpio.length < 3) return 'El motivo debe tener al menos 3 caracteres.';
  if (limpio.length > 200) return 'El motivo admite máximo 200 caracteres.';
  return null;
}

/** Copia solo los campos editables (quita id) para precargar un formulario. */
export const aFormularioCliente = (
  { nombre, apellido, documento, telefono, email, activo }: ClienteFormValue,
): ClienteFormValue => ({ nombre, apellido, documento, telefono, email, activo });
