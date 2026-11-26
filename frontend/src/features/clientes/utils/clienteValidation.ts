import type { ClienteFormData } from "../types/ClienteFormData";
export function validarCliente(data: ClienteFormData) {
  const errors: Record<string, string> = {};
  if (!data.nombre.trim()) errors.nombre = "El nombre es obligatorio.";
  if (!data.apellido.trim()) errors.apellido = "El apellido es obligatorio.";
  if (!data.documento.trim()) errors.documento = "El documento es obligatorio.";
  if (data.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
    errors.email = "Ingresa un email válido.";
  return errors;
}
