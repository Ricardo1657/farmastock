import Constants from 'expo-constants';
import { tokenStorage } from '../../security/tokenStorage';

/**
 * URL de la API. En el APK la inyecta EAS desde eas.json (EXPO_PUBLIC_API_URL=https://<servicio>.onrender.com/api).
 * En desarrollo con Expo Go se define en mobile/.env (IP LAN de la PC o la URL de Render).
 * Si falta, en desarrollo se usa la IP de la PC que sirve Metro con el puerto 8081 del backend.
 */
function urlPorDefecto(): string {
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  return host ? `http://${host}:8081/api` : '';
}

export const API_URL = (process.env.EXPO_PUBLIC_API_URL || urlPorDefecto()).replace(/\/+$/, '');

/**
 * Render Free suspende el backend tras 15 min sin uso y tarda cerca de un minuto en despertar (cold start).
 * Por eso la primera petición puede tardar: se espera hasta 70 s antes de abortar.
 */
export const TIEMPO_ESPERA_MS = 70000;
export const MENSAJE_TIEMPO_AGOTADO =
  'Tiempo de espera agotado (70 s). Si el servidor estaba suspendido, puede estar despertando: vuelve a intentarlo en unos segundos.';

/** Error con el formato ErrorResponse del backend: status, message y fieldErrors. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fieldErrors: Record<string, string> = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Mensaje listo para mostrar: incluye los errores por campo que envía Spring Boot (HTTP 400). */
export function mensajeDeError(error: unknown): string {
  if (error instanceof ApiError) {
    const campos = Object.entries(error.fieldErrors).map(([campo, msg]) => `${campo}: ${msg}`);
    return campos.length ? `${error.message}\n${campos.join('\n')}` : error.message;
  }
  return error instanceof Error ? error.message : 'Error inesperado';
}

// Cuando el backend responde 401 con un token guardado, la sesión ya no sirve.
let alExpirarSesion: (() => void) | null = null;
export function registrarSesionExpirada(callback: (() => void) | null): void {
  alExpirarSesion = callback;
}

export function leerErrorResponse(status: number, datos: unknown): ApiError {
  const objeto = datos && typeof datos === 'object' ? (datos as Record<string, unknown>) : {};
  const mensaje = typeof objeto.message === 'string' && objeto.message ? objeto.message : `Respuesta HTTP ${status}`;
  const campos = objeto.fieldErrors && typeof objeto.fieldErrors === 'object'
    ? Object.fromEntries(Object.entries(objeto.fieldErrors as Record<string, unknown>).map(([k, v]) => [k, String(v)]))
    : {};
  return new ApiError(status, mensaje, campos);
}

/** Incluye Bearer si existe token. Nunca enviar tokens a dominios externos. */
export async function apiRequest<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  if (!ruta.startsWith('/')) throw new Error('La ruta debe comenzar con /');
  const token = await tokenStorage.leer();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIEMPO_ESPERA_MS);
  try {
    const respuesta = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...opciones.headers,
      },
    });
    const texto = await respuesta.text();
    let datos: unknown = null;
    if (texto) {
      try { datos = JSON.parse(texto); }
      catch { throw new ApiError(502, 'El servidor no envió JSON válido.'); }
    }
    if (!respuesta.ok) {
      if (respuesta.status === 401 && token) {
        await tokenStorage.borrar();
        alExpirarSesion?.();
        throw new ApiError(401, 'Tu sesión expiró o no es válida. Inicia sesión de nuevo.');
      }
      throw leerErrorResponse(respuesta.status, datos);
    }
    return datos as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof Error && error.name === 'AbortError') throw new Error(MENSAJE_TIEMPO_AGOTADO);
    throw new Error(`Error de conexión con ${API_URL}. Comprueba la URL y que el backend esté en marcha.`);
  } finally {
    clearTimeout(timeout);
  }
}

export function jsonBody(datos: unknown): RequestInit {
  return { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) };
}
