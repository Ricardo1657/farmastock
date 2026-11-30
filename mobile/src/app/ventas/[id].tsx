import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AnulacionForm } from '../../components/AnulacionForm';
import { Boton } from '../../components/Boton';
import { EmptyState } from '../../components/EmptyState';
import { EstadoBadge } from '../../components/EstadoBadge';
import { nombreCompleto, puedeAnularVenta, puedeConfirmarVenta, puedeEditarVenta } from '../../domain/farmaRules';
import { useFarma } from '../../state/FarmaContext';
import { PALETTE } from '../../theme/palette';
import { formatBs, formatFecha } from '../../utils/format';
import { leerIdPositivo } from '../../utils/routeParams';

export default function DetalleVenta() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { clientes, ventas, dispatch } = useFarma();
  const venta = ventas.find(v => v.id === leerIdPositivo(id));
  if (!venta) {
    return <View style={styles.contenido}><EmptyState titulo="Venta inexistente" mensaje={`No hay una venta local con ID «${id}».`} /></View>;
  }
  const actual = venta;
  const cliente = clientes.find(c => c.id === actual.clienteId);

  function eliminar() {
    Alert.alert('Eliminar borrador', `¿Eliminar la venta #${actual.id}?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => {
        dispatch({ type: 'VENTA_ELIMINAR', id: actual.id });
        router.replace('/ventas');
      } },
    ]);
  }

  function confirmar() {
    if (!puedeConfirmarVenta(actual, cliente)) {
      Alert.alert('No se puede confirmar', 'El cliente está inactivo. Actívalo o reasigna el borrador a otro cliente.');
      return;
    }
    Alert.alert('Confirmar venta', 'Después de confirmar no podrás editarla ni eliminarla; solo anularla.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Confirmar', onPress: () => dispatch({ type: 'VENTA_CONFIRMAR', id: actual.id }) },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <View style={styles.fila}>
        <Text style={styles.titulo}>{formatBs(actual.total)}</Text>
        <EstadoBadge estado={actual.estado} />
      </View>
      <Text style={styles.concepto}>{actual.concepto}</Text>
      <Text style={styles.dato}>Venta #{actual.id} · {formatFecha(actual.fecha)}</Text>
      <Text style={styles.dato}>Cliente: {cliente ? `${nombreCompleto(cliente)} (${cliente.documento})` : 'Sin cliente'}</Text>
      {actual.estado === 'ANULADA' && <Text style={styles.motivo}>Motivo de anulación: {actual.motivoAnulacion}</Text>}

      {puedeEditarVenta(actual) && (
        <>
          <Boton texto="Confirmar venta" onPress={confirmar} estilo={styles.primero} />
          <Link href={{ pathname: '/ventas/editar/[id]', params: { id: String(actual.id) } }} asChild>
            <Boton texto="Editar borrador" variante="secundario" />
          </Link>
          <Boton texto="Eliminar borrador" variante="peligro" onPress={eliminar} />
        </>
      )}
      {puedeAnularVenta(actual) && (
        <AnulacionForm alAnular={motivo => dispatch({ type: 'VENTA_ANULAR', id: actual.id, motivo })} />
      )}
      {cliente && (
        <Link href={{ pathname: '/clientes/[id]', params: { id: String(cliente.id) } }} asChild>
          <Boton texto="Ver cliente →" variante="secundario" estilo={styles.primero} />
        </Link>
      )}
      <Text style={styles.aviso}>Módulo local: los cambios viven en memoria y se pierden al reiniciar.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 20, paddingBottom: 50 },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  titulo: { fontSize: 26, fontWeight: '800', color: PALETTE.principal },
  concepto: { fontSize: 17, color: PALETTE.principal, marginTop: 10 },
  dato: { color: PALETTE.secundario, marginTop: 8 },
  motivo: { color: PALETTE.peligro, marginTop: 10, fontWeight: '600' },
  primero: { marginTop: 20 },
  aviso: { marginTop: 20, color: PALETTE.secundario, fontSize: 13 },
});
