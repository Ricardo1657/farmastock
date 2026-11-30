import { apiRequest, jsonBody } from './apiClient';
import type { EstadoVenta, Venta } from '../../models/farma';

/** VentaResponse del backend. total llega como número JSON (BigDecimal con 2 decimales). */
export type VentaDto = Omit<Venta, 'estado'> & { estado: EstadoVenta };

/** VentaRequest: id, fecha y estado los decide el servidor, nunca el formulario. */
export type VentaPayload = { clienteId: number; concepto: string; total: number };

export const ventasApi = {
  listar: (clienteId?: number) => apiRequest<VentaDto[]>(`/ventas${clienteId ? `?clienteId=${clienteId}` : ''}`),
  obtener: (id: number) => apiRequest<VentaDto>(`/ventas/${id}`),
  crear: (valor: VentaPayload) => apiRequest<VentaDto>('/ventas', { method: 'POST', ...jsonBody(valor) }),
  editar: (id: number, valor: VentaPayload) =>
    apiRequest<VentaDto>(`/ventas/${id}`, { method: 'PUT', ...jsonBody(valor) }),
  eliminar: (id: number) => apiRequest<void>(`/ventas/${id}`, { method: 'DELETE' }),
  confirmar: (id: number) => apiRequest<VentaDto>(`/ventas/${id}/confirmar`, { method: 'POST' }),
  anular: (id: number, motivo: string) =>
    apiRequest<VentaDto>(`/ventas/${id}/anular`, { method: 'POST', ...jsonBody({ motivo: motivo.trim() }) }),
};
