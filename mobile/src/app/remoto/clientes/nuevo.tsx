import { useState } from 'react';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { ClienteForm } from '../../../components/ClienteForm';
import type { ClienteFormValue } from '../../../domain/validaciones';
import { ApiError, mensajeDeError } from '../../../infra/http/apiClient';
import { clientesApi } from '../../../infra/http/clientesApi';

export default function NuevoClienteRemoto() {
  const router = useRouter();
  const [guardando, setGuardando] = useState(false);
  const [erroresServidor, setErroresServidor] = useState<Record<string, string>>({});

  async function guardar(valor: ClienteFormValue) {
    if (guardando) return; // evita dobles POST por doble toque
    setGuardando(true);
    setErroresServidor({});
    try {
      const creado = await clientesApi.crear(valor);
      router.replace({ pathname: '/remoto/clientes/[id]', params: { id: String(creado.id) } });
    } catch (e) {
      if (e instanceof ApiError) setErroresServidor(e.fieldErrors);
      Alert.alert('No se guardó', mensajeDeError(e));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <View style={styles.flex}>
      <ClienteForm alGuardar={v => void guardar(v)} textoBoton="Guardar en PostgreSQL"
        deshabilitado={guardando} erroresServidor={erroresServidor} />
      {guardando && <><ActivityIndicator /><Text style={styles.centro}>Enviando al servidor...</Text></>}
    </View>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 }, centro: { textAlign: 'center', marginBottom: 12 } });
