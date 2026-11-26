import { apiFetch } from "../../../services/http/apiClient";
import type { Cliente } from "../models/Cliente";
import type { ClienteRequest } from "../types/ClienteFormData";
export const clienteService = {
  listar: (signal?: AbortSignal) =>
    apiFetch<Cliente[]>("/clientes", { signal }),
  obtenerPorId: (id: number, signal?: AbortSignal) =>
    apiFetch<Cliente>(`/clientes/${id}`, { signal }),
  guardar: (data: ClienteRequest, id?: number) =>
    apiFetch<Cliente>(`/clientes${id ? `/${id}` : ""}`, {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(data),
    }),
  eliminar: (id: number) =>
    apiFetch<void>(`/clientes/${id}`, { method: "DELETE" }),
};
