import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Boton } from '../../components/Boton';
import { EmptyState } from '../../components/EmptyState';
import { VentaNavegable } from '../../components/VentaNavegable';
import { nombreCompleto, puedeEliminarCliente, ventasDe } from '../../domain/farmaRules';
import { useFarma } from '../../state/FarmaContext';
import { PALETTE } from '../../theme/palette';
import { leerIdPositivo } from '../../utils/routeParams';

export default function DetalleCliente() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { clientes, ventas, dispatch } = useFarma();
  const cliente = clientes.find(c => c.id === leerIdPositivo(id));
  if (!cliente) {
    return <View style={styles.contenido}><EmptyState titulo="Cliente inexistente" mensaje={`No hay un cliente local con ID «${id}».`} /></View>;
  }
  const actual = cliente;
  const asociadas = ventasDe(actual.id, ventas);

  function confirmarEliminar() {
    if (!puedeEliminarCliente(actual.id, ventas)) {
      Alert.alert('No se puede eliminar', 'El cliente tiene ventas asociadas (regla 1:N). Puedes inactivarlo para conservar su historial.');
      return;
    }
    Alert.alert('Confirmación', `¿Eliminar a ${nombreCompleto(actual)}?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => {
        dispatch({ type: 'CLIENTE_ELIMINAR', id: actual.id });
        router.replace('/clientes');
      } },
    ]);
  }

  function cambiarEstado() {
    dispatch({ type: 'CLIENTE_EDITAR', payload: { ...actual, activo: !actual.activo } });
  }

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <Text style={styles.titulo}>{nombreCompleto(actual)}</Text>
      <Text style={styles.dato}>Documento: {actual.documento}</Text>
      <Text style={styles.dato}>Teléfono: {actual.telefono || '—'} · Correo: {actual.email || '—'}</Text>
      <Text style={styles.dato}>Estado: {actual.activo ? 'ACTIVO' : 'INACTIVO'}</Text>

      <Link href={{ pathname: '/clientes/editar/[id]', params: { id: String(actual.id) } }} asChild>
        <Boton texto="Editar cliente" estilo={styles.primero} />
      </Link>
      <Boton texto={actual.activo ? 'Inactivar cliente' : 'Activar cliente'} variante="secundario" onPress={cambiarEstado} />
      <Boton texto="Eliminar cliente" variante="peligro" onPress={confirmarEliminar} />

      <Text style={styles.subtitulo}>Ventas del cliente: {asociadas.length}</Text>
      {actual.activo && (
        <Link href={{ pathname: '/ventas/nuevo', params: { clienteId: String(actual.id) } }} asChild>
          <Boton texto="+ Registrar venta para este cliente" variante="secundario" estilo={styles.espacio} />
        </Link>
      )}
      {asociadas.length
        ? asociadas.map(v => <VentaNavegable key={v.id} venta={v} nombreCliente={nombreCompleto(actual)} />)
        : <EmptyState mensaje="Este cliente todavía no tiene ventas." />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 18, paddingBottom: 55 },
  titulo: { fontSize: 25, fontWeight: '800', color: PALETTE.principal },
  dato: { marginTop: 8, color: PALETTE.secundario, lineHeight: 22 },
  subtitulo: { fontSize: 18, fontWeight: '800', color: PALETTE.principal, marginTop: 24, marginBottom: 6 },
  primero: { marginTop: 18 },
  espacio: { marginBottom: 12 },
});
