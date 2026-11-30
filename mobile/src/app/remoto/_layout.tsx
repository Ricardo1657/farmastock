import { ActivityIndicator, View } from 'react-native';
import { Redirect, Stack } from 'expo-router';
import { useAuth } from '../../state/AuthContext';
import { PALETTE } from '../../theme/palette';

/** Protege las pantallas remotas; el backend debe proteger TAMBIÉN cada endpoint. */
export default function RemoteLayout() {
  const { cargando, token } = useAuth();
  if (cargando) return <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator /></View>;
  if (!token) return <Redirect href="/login" />;
  return (
    <Stack screenOptions={{
      headerStyle: { backgroundColor: PALETTE.principal },
      headerTintColor: PALETTE.superficie,
      contentStyle: { backgroundColor: PALETTE.fondo },
    }}>
      <Stack.Screen name="index" options={{ title: 'Área remota' }} />
      <Stack.Screen name="clientes/index" options={{ title: 'Clientes (PostgreSQL)' }} />
      <Stack.Screen name="clientes/nuevo" options={{ title: 'Nuevo cliente remoto' }} />
      <Stack.Screen name="clientes/[id]" options={{ title: 'Cliente remoto' }} />
      <Stack.Screen name="clientes/editar/[id]" options={{ title: 'Editar cliente remoto' }} />
      <Stack.Screen name="ventas/index" options={{ title: 'Ventas (PostgreSQL)' }} />
      <Stack.Screen name="ventas/nuevo" options={{ title: 'Nueva venta remota' }} />
      <Stack.Screen name="ventas/[id]" options={{ title: 'Venta remota' }} />
      <Stack.Screen name="ventas/editar/[id]" options={{ title: 'Editar venta remota' }} />
      <Stack.Screen name="offline" options={{ title: 'Modo sin conexión' }} />
      <Stack.Screen name="offline/[id]" options={{ title: 'Editar sin conexión' }} />
      <Stack.Screen name="comprobantes" options={{ title: 'Comprobantes de venta' }} />
    </Stack>
  );
}
