import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { ClienteForm } from '../../../components/ClienteForm';
import { aFormularioCliente, type ClienteFormValue } from '../../../domain/validaciones';
import type { ClienteDto } from '../../../infra/http/clientesApi';
import { dejarPendiente, listarClientesCache } from '../../../offline/cache';
import { leerIdPositivo } from '../../../utils/routeParams';

export default function EditorOffline() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const numero = leerIdPositivo(id);
  const [cliente, setCliente] = useState<ClienteDto | null | undefined>(undefined);

  useEffect(() => {
    let activo = true;
    listarClientesCache()
      .then(c => { if (activo) setCliente(c.find(x => x.id === numero) ?? null); })
      .catch(() => { if (activo) setCliente(null); });
    return () => { activo = false; };
  }, [numero]);

  async function guardar(valor: ClienteFormValue) {
    if (!cliente) return;
    try {
      await dejarPendiente({ ...cliente, ...valor });
      Alert.alert('Guardado en cola local', 'Se enviará a PostgreSQL cuando pulses «Sincronizar».');
      router.replace('/remoto/offline');
    } catch (e) {
      Alert.alert('SQLite', e instanceof Error ? e.message : 'Error');
    }
  }

  if (cliente === undefined) {
    return <View style={styles.caja}><ActivityIndicator /><Text style={styles.texto}>Buscando cliente en SQLite...</Text></View>;
  }
  if (cliente === null) {
    return <View style={styles.caja}><Text style={styles.texto}>Ese cliente no está en la copia local.</Text></View>;
  }
  return (
    <ClienteForm valorInicial={aFormularioCliente(cliente)} textoBoton="Guardar cambio PENDIENTE"
      alGuardar={v => void guardar(v)} />
  );
}

const styles = StyleSheet.create({ caja: { padding: 20 }, texto: { marginTop: 10, textAlign: 'center' } });
