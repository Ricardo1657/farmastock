import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '../../../components/EmptyState';
import { VentaForm, type VentaGuardada } from '../../../components/VentaForm';
import { ApiError, mensajeDeError } from '../../../infra/http/apiClient';
import { clientesApi, type ClienteDto } from '../../../infra/http/clientesApi';
import { ventasApi } from '../../../infra/http/ventasApi';
import { leerIdPositivo } from '../../../utils/routeParams';

export default function NuevaVentaRemota() {
  const router = useRouter();
  const { clienteId } = useLocalSearchParams<{ clienteId?: string }>();
  const [clientes, setClientes] = useState<ClienteDto[] | null>(null);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [erroresServidor, setErroresServidor] = useState<Record<string, string>>({});

  useEffect(() => {
    let vivo = true;
    clientesApi.listar()
      .then(v => { if (vivo) setClientes(v); })
      .catch(e => { if (vivo) setError(mensajeDeError(e)); });
    return () => { vivo = false; };
  }, []);

  async function guardar(valor: VentaGuardada) {
    if (guardando) return;
    setGuardando(true);
    setErroresServidor({});
    try {
      const creada = await ventasApi.crear(valor);
      router.replace({ pathname: '/remoto/ventas/[id]', params: { id: String(creada.id) } });
    } catch (e) {
      if (e instanceof ApiError) setErroresServidor(e.fieldErrors);
      Alert.alert('No se guardó', mensajeDeError(e));
    } finally {
      setGuardando(false);
    }
  }

  if (error) return <Text accessibilityRole="alert" style={styles.error}>{error}</Text>;
  if (!clientes) return <ActivityIndicator style={styles.espacio} />;
  if (!clientes.some(c => c.activo)) {
    return <View style={styles.caja}><EmptyState mensaje="Primero crea o activa un cliente REMOTO." /></View>;
  }
  return (
    <View style={styles.flex}>
      <VentaForm clientes={clientes} textoBoton="Guardar borrador en PostgreSQL" deshabilitado={guardando}
        valorInicial={{ clienteId: leerIdPositivo(clienteId), concepto: '', total: '' }}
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
