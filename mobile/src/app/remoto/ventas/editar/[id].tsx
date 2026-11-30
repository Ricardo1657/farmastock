import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '../../../../components/EmptyState';
import { VentaForm, type VentaGuardada } from '../../../../components/VentaForm';
import { puedeEditarVenta } from '../../../../domain/farmaRules';
import { ApiError, mensajeDeError } from '../../../../infra/http/apiClient';
import { clientesApi, type ClienteDto } from '../../../../infra/http/clientesApi';
import { ventasApi, type VentaDto } from '../../../../infra/http/ventasApi';
import { leerIdPositivo } from '../../../../utils/routeParams';

export default function EditarVentaRemota() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const numero = leerIdPositivo(id);
  const [venta, setVenta] = useState<VentaDto | null>(null);
  const [clientes, setClientes] = useState<ClienteDto[]>([]);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [erroresServidor, setErroresServidor] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!numero) { setError('ID incorrecto'); return; }
    let vivo = true;
    Promise.all([ventasApi.obtener(numero), clientesApi.listar()])
      .then(([v, c]) => { if (vivo) { setVenta(v); setClientes(c); } })
      .catch(e => { if (vivo) setError(mensajeDeError(e)); });
    return () => { vivo = false; };
  }, [numero]);

  async function guardar(valor: VentaGuardada) {
    if (!venta || guardando) return;
    setGuardando(true);
    setErroresServidor({});
    try {
      await ventasApi.editar(venta.id, valor);
      router.replace({ pathname: '/remoto/ventas/[id]', params: { id: String(venta.id) } });
    } catch (e) {
      if (e instanceof ApiError) setErroresServidor(e.fieldErrors);
      Alert.alert('No se guardó', mensajeDeError(e));
    } finally {
      setGuardando(false);
    }
  }

  if (error) return <Text accessibilityRole="alert" style={styles.error}>{error}</Text>;
  if (!venta) return <ActivityIndicator style={styles.espacio} />;
  if (!puedeEditarVenta(venta)) {
    return <View style={styles.caja}><EmptyState titulo="No editable" mensaje={`La venta está ${venta.estado}: solo un BORRADOR puede editarse.`} /></View>;
  }
  return (
    <View style={styles.flex}>
      <VentaForm clientes={clientes} textoBoton="Actualizar borrador en PostgreSQL" deshabilitado={guardando}
        valorInicial={{ clienteId: venta.clienteId, concepto: venta.concepto, total: venta.total.toFixed(2) }}
        erroresServidor={erroresServidor} alGuardar={v => void guardar(v)} />
      {guardando && <ActivityIndicator style={styles.espacio} />}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  caja: { padding: 20 },
  error: { padding: 20, color: '#B42318' },
  espacio: { marginVertical: 16 },
});
