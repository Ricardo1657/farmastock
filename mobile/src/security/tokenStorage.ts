import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'farmastock_access_token';

/** Guardar solo tokens; nunca contraseñas en el dispositivo. SecureStore cifra el valor en Android. */
export const tokenStorage = {
  leer: () => SecureStore.getItemAsync(TOKEN_KEY),
  guardar: (token: string) => SecureStore.setItemAsync(TOKEN_KEY, token),
  borrar: () => SecureStore.deleteItemAsync(TOKEN_KEY),
};
