import { apiFetch } from "../../../services/http/apiClient";
import type { Venta } from "../models/Venta";
import type { VentaRequest } from "../types/VentaFormData";
export const ventaService = {
  listar: (signal?: AbortSignal) => apiFetch<Venta[]>("/ventas", { signal }),
  obtenerPorId: (id: number, signal?: AbortSignal) =>
    apiFetch<Venta>(`/ventas/${id}`, { signal }),
  guardar: (data: VentaRequest, id?: number) =>
    apiFetch<Venta>(`/ventas${id ? `/${id}` : ""}`, {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(data),
    }),
  eliminar: (id: number) =>
    apiFetch<void>(`/ventas/${id}`, { method: "DELETE" }),
  confirmar: (id: number) =>
    apiFetch<Venta>(`/ventas/${id}/confirmar`, { method: "POST" }),
  anular: (id: number, motivo: string) =>
    apiFetch<Venta>(`/ventas/${id}/anular`, {
      method: "POST",
      body: JSON.stringify({ motivo }),
    }),
};
