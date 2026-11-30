import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { apiRequest, jsonBody, registrarSesionExpirada } from '../infra/http/apiClient';
import { tokenStorage } from '../security/tokenStorage';

/** Respuesta de POST /api/auth/login del backend FarmaStock. */
type LoginResponse = { accessToken: string; tokenType: string; expiresIn: number };

type AuthState = {
  token: string | null;
  cargando: boolean;
  login: (usuario: string, contrasena: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    tokenStorage.leer().then(setToken).catch(() => setToken(null)).finally(() => setCargando(false));
    // Si el backend responde 401, apiClient borra el token y avisa aquí: el área remota vuelve al login.
    registrarSesionExpirada(() => setToken(null));
    return () => registrarSesionExpirada(null);
  }, []);

  async function login(usuario: string, contrasena: string) {
    const respuesta = await apiRequest<LoginResponse>('/auth/login', {
      method: 'POST', ...jsonBody({ username: usuario.trim(), password: contrasena }),
    });
    await tokenStorage.guardar(respuesta.accessToken);
    setToken(respuesta.accessToken);
  }

  async function logout() {
    await tokenStorage.borrar();
    setToken(null);
  }

  return <AuthContext.Provider value={{ token, cargando, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('No existe AuthProvider en _layout.tsx');
  return contexto;
}
