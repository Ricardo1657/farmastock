import { useCallback, useState } from 'react';
import { Link, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AnulacionForm } from '../../../components/AnulacionForm';
import { Boton } from '../../../components/Boton';
import { EstadoBadge } from '../../../components/EstadoBadge';
import { nombreCompleto, puedeAnularVenta, puedeEditarVenta } from '../../../domain/farmaRules';
import { mensajeDeError } from '../../../infra/http/apiClient';
import { clientesApi, type ClienteDto } from '../../../infra/http/clientesApi';
import { ventasApi, type VentaDto } from '../../../infra/http/ventasApi';
import { PALETTE } from '../../../theme/palette';
import { formatBs, formatFecha } from '../../../utils/format';
import { leerIdPositivo } from '../../../utils/routeParams';

export default function DetalleVentaRemota() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const numero = leerIdPositivo(id);
  const [venta, setVenta] = useState<VentaDto | null>(null);
  const [cliente, setCliente] = useState<ClienteDto | null>(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  const [ocupado, setOcupado] = useState(false);

  useFocusEffect(useCallback(() => {
    if (!numero) { setError('ID incorrecto en la ruta.'); setCargando(false); return; }
    let vivo = true;
    setCargando(true);
    ventasApi.obtener(numero)
      .then(async v => {
        if (!vivo) return;
        setVenta(v);
        setError('');
        const c = await clientesApi.obtener(v.clienteId).catch(() => null);
        if (vivo) setCliente(c);
      })
      .catch(e => { if (vivo) setError(mensajeDeError(e)); })
      .finally(() => { if (vivo) setCargando(false); });
    return () => { vivo = false; };
  }, [numero]));

  async function ejecutar(accion: () => Promise<VentaDto>, exito: string) {
    if (ocupado) return;
    setOcupado(true);
    try {
      setVenta(await accion());
      Alert.alert('Listo', exito);
    } catch (e) {
      // 409 = regla de negocio (ya no es borrador, cliente inactivo, etc.)
      Alert.alert('El servidor rechazó la operación', mensajeDeError(e));
    } finally {
      setOcupado(false);
    }
  }

  function confirmar() {
    if (!venta) return;
    const actual = venta;
    Alert.alert('Confirmar venta', 'Después de confirmar no podrás editarla ni eliminarla; solo anularla.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Confirmar', onPress: () => void ejecutar(() => ventasApi.confirmar(actual.id), 'Venta CONFIRMADA en PostgreSQL.') },
    ]);
  }

  function eliminar() {
    if (!venta) return;
    const actual = venta;
    Alert.alert('Eliminar borrador', `¿Eliminar la venta #${actual.id} de PostgreSQL?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => {
        ventasApi.eliminar(actual.id)
          .then(() => router.replace('/remoto/ventas'))
          .catch(e => Alert.alert('No se pudo eliminar', mensajeDeError(e)));
      } },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      {cargando && !venta && <ActivityIndicator />}
      {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      {venta && (
        <>
          <View style={styles.fila}>
            <Text style={styles.titulo}>{formatBs(venta.total)}</Text>
            <EstadoBadge estado={venta.estado} />
          </View>
          <Text style={styles.concepto}>{venta.concepto}</Text>
          <Text style={styles.dato}>Venta #{venta.id} · Fecha asignada por el servidor: {formatFecha(venta.fecha)}</Text>
          <Text style={styles.dato}>
            Cliente: {cliente ? `${nombreCompleto(cliente)} (${cliente.documento})${cliente.activo ? '' : ' — INACTIVO'}` : `#${venta.clienteId}`}
          </Text>
          {venta.estado === 'ANULADA' && <Text style={styles.motivo}>Motivo de anulación: {venta.motivoAnulacion}</Text>}

          {puedeEditarVenta(venta) && (
            <>
              <Boton texto="Confirmar venta" onPress={confirmar} deshabilitado={ocupado} estilo={styles.primero} />
              <Link href={{ pathname: '/remoto/ventas/editar/[id]', params: { id: String(venta.id) } }} asChild>
                <Boton texto="Editar borrador REMOTO" variante="secundario" />
              </Link>
              <Boton texto="Eliminar borrador en PostgreSQL" variante="peligro" onPress={eliminar} deshabilitado={ocupado} />
            </>
          )}
          {puedeAnularVenta(venta) && (
            <AnulacionForm deshabilitado={ocupado}
              alAnular={motivo => void ejecutar(() => ventasApi.anular(venta.id, motivo), 'Venta ANULADA. Se conserva con su motivo.')} />
          )}
          <Link href={{ pathname: '/remoto/comprobantes', params: { ventaId: String(venta.id) } }} asChild>
            <Boton texto="Foto del comprobante →" variante="secundario" estilo={styles.primero} />
          </Link>
          {cliente && (
            <Link href={{ pathname: '/remoto/clientes/[id]', params: { id: String(cliente.id) } }} asChild>
              <Boton texto="Ver cliente →" variante="secundario" />
            </Link>
          )}
          {ocupado && <ActivityIndicator style={styles.primero} />}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 20, paddingBottom: 50 },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  titulo: { fontSize: 26, fontWeight: '800', color: PALETTE.principal },
  concepto: { fontSize: 17, color: PALETTE.principal, marginTop: 10 },
  dato: { color: PALETTE.secundario, marginTop: 8, lineHeight: 21 },
  motivo: { color: PALETTE.peligro, marginTop: 10, fontWeight: '600' },
  error: { color: PALETTE.peligro, marginBottom: 10 },
  primero: { marginTop: 20 },
});
