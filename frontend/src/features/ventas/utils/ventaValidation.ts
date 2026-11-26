import type { VentaFormData } from "../types/VentaFormData";
import type { Cliente } from "../../clientes/models/Cliente";
export function validarVenta(data: VentaFormData, clientes: Cliente[]) {
  const errors: Record<string, string> = {};
  if (!clientes.some((c) => c.id === Number(data.clienteId) && c.activo))
    errors.clienteId = "Selecciona un cliente activo.";
  if (!data.concepto.trim()) errors.concepto = "El concepto es obligatorio.";
  if (
    !/^\d+(\.\d{1,2})?$/.test(data.total) ||
    Number(data.total) <= 0 ||
    Number(data.total) > 9999999999.99
  )
    errors.total = "Ingresa un importe positivo con hasta dos decimales.";
  return errors;
}
