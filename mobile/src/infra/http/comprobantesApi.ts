import { API_URL, ApiError, MENSAJE_TIEMPO_AGOTADO, TIEMPO_ESPERA_MS, leerErrorResponse } from './apiClient';
import { tokenStorage } from '../../security/tokenStorage';

export type ComprobanteRespuesta = { filename: string; size: number; ventaId: number; contentType: string };

/** URL para ver el comprobante guardado (necesita la cabecera Authorization si la seguridad está activa). */
export const urlComprobante = (ventaId: number): string => `${API_URL}/ventas/${ventaId}/comprobante`;

/**
 * Sube la foto del comprobante de una venta (multipart, campo «foto»).
 * React Native envía el archivo con uri, name y type; NO definir Content-Type multipart manualmente.
 */
export async function enviarComprobante(
  ventaId: number, uri: string, mimeType = 'image/jpeg',
): Promise<ComprobanteRespuesta> {
  const token = await tokenStorage.leer();
  if (!token) throw new Error('Debes iniciar sesión antes de subir un comprobante.');
  const extension = mimeType === 'image/png' ? 'png' : 'jpg';
  const formulario = new FormData();
  formulario.append('foto', { uri, name: `venta_${ventaId}.${extension}`, type: mimeType } as unknown as Blob);
  let respuesta: Response;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIEMPO_ESPERA_MS);
  try {
    respuesta = await fetch(urlComprobante(ventaId), {
      method: 'POST', headers: { Accept: 'application/json', Authorization: `Bearer ${token}` }, body: formulario,
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw new Error(MENSAJE_TIEMPO_AGOTADO);
    throw new Error('Error de conexión al subir la imagen. Comprueba el backend.');
  } finally {
    clearTimeout(timeout);
  }
  const texto = await respuesta.text();
  let datos: unknown = null;
  try { datos = texto ? JSON.parse(texto) : null; }
  catch { throw new ApiError(502, 'El backend no devolvió JSON válido.'); }
  if (!respuesta.ok) throw leerErrorResponse(respuesta.status, datos);
  return datos as ComprobanteRespuesta;
}
