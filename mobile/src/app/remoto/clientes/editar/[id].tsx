import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { ClienteForm } from '../../../../components/ClienteForm';
import { aFormularioCliente, type ClienteFormValue } from '../../../../domain/validaciones';
import { ApiError, mensajeDeError } from '../../../../infra/http/apiClient';
import { clientesApi, type ClienteDto } from '../../../../infra/http/clientesApi';
import { leerIdPositivo } from '../../../../utils/routeParams';

export default function EditarClienteRemoto() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const numero = leerIdPositivo(id);
  const [cliente, setCliente] = useState<ClienteDto | null>(null);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [erroresServidor, setErroresServidor] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!numero) { setError('ID incorrecto'); return; }
    let activo = true;
    clientesApi.obtener(numero)
      .then(v => { if (activo) setCliente(v); })
      .catch(e => { if (activo) setError(mensajeDeError(e)); });
    return () => { activo = false; };
  }, [numero]);

  async function guardar(valor: ClienteFormValue) {
    if (!cliente || guardando) return;
    setGuardando(true);
    setErroresServidor({});
    try {
      await clientesApi.editar(cliente.id, valor);
      router.replace({ pathname: '/remoto/clientes/[id]', params: { id: String(cliente.id) } });
    } catch (e) {
      if (e instanceof ApiError) setErroresServidor(e.fieldErrors);
      Alert.alert('No se guardó', mensajeDeError(e));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <View style={styles.flex}>
      {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      {!cliente && !error && <ActivityIndicator style={styles.espacio} />}
      {cliente && (
        <ClienteForm key={cliente.id} valorInicial={aFormularioCliente(cliente)} textoBoton="Actualizar en PostgreSQL"
          deshabilitado={guardando} erroresServidor={erroresServidor} alGuardar={v => void guardar(v)} />
      )}
      {guardando && <ActivityIndicator />}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  error: { padding: 15, color: '#B42318' },
  espacio: { marginTop: 20 },
});
