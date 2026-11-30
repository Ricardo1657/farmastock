import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '../state/AuthContext';
import { FarmaProvider } from '../state/FarmaContext';
import { PALETTE } from '../theme/palette';

/** Punto de entrada de rutas: los proveedores envuelven TODAS las pantallas. */
export default function RootLayout() {
  return (
    <AuthProvider>
      <FarmaProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{
          headerStyle: { backgroundColor: PALETTE.principal },
          headerTintColor: PALETTE.superficie,
          contentStyle: { backgroundColor: PALETTE.fondo },
        }}>
          <Stack.Screen name="index" options={{ title: 'FarmaStock' }} />
          <Stack.Screen name="clientes/index" options={{ title: 'Clientes (local)' }} />
          <Stack.Screen name="clientes/nuevo" options={{ title: 'Nuevo cliente' }} />
          <Stack.Screen name="clientes/editar/[id]" options={{ title: 'Editar cliente' }} />
          <Stack.Screen name="clientes/[id]" options={{ title: 'Detalle cliente' }} />
          <Stack.Screen name="ventas/index" options={{ title: 'Ventas (local)' }} />
          <Stack.Screen name="ventas/nuevo" options={{ title: 'Nueva venta' }} />
          <Stack.Screen name="ventas/editar/[id]" options={{ title: 'Editar venta' }} />
          <Stack.Screen name="ventas/[id]" options={{ title: 'Detalle venta' }} />
          <Stack.Screen name="diagnostico" options={{ title: 'Diagnóstico API' }} />
          <Stack.Screen name="login" options={{ title: 'Iniciar sesión' }} />
          <Stack.Screen name="remoto" options={{ headerShown: false }} />
          <Stack.Screen name="ayuda" options={{ title: 'Ayuda' }} />
        </Stack>
      </FarmaProvider>
    </AuthProvider>
  );
}
