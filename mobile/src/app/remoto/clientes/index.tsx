import { useCallback, useMemo, useState } from 'react';
import { Link, useFocusEffect, useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { Boton } from '../../../components/Boton';
import { ClienteCard } from '../../../components/ClienteCard';
import { EmptyState } from '../../../components/EmptyState';
import { nombreCompleto } from '../../../domain/farmaRules';
import { mensajeDeError } from '../../../infra/http/apiClient';
import { clientesApi, type ClienteDto } from '../../../infra/http/clientesApi';
import { PALETTE } from '../../../theme/palette';

export default function ClientesRemotos() {
  const router = useRouter();
  const [lista, setLista] = useState<ClienteDto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');

  const cargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try { setLista(await clientesApi.listar()); }
    catch (e) { setError(mensajeDeError(e)); }
    finally { setCargando(false); }
  }, []);
  // Se recarga cada vez que la pantalla vuelve a estar visible (después de crear o editar).
  useFocusEffect(useCallback(() => { void cargar(); }, [cargar]));

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return texto ? lista.filter(c => `${nombreCompleto(c)} ${c.documento}`.toLowerCase().includes(texto)) : lista;
  }, [busqueda, lista]);

  return (
    <FlatList
      contentContainerStyle={styles.contenido}
      data={visibles}
      keyExtractor={item => String(item.id)}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View>
          <Text style={styles.titulo}>Clientes en PostgreSQL</Text>
          <Link href="/remoto/clientes/nuevo" asChild><Boton texto="+ Nuevo cliente REMOTO" /></Link>
          <Boton texto="↻ Recargar lista" variante="secundario" onPress={() => void cargar()} deshabilitado={cargando} />
          <TextInput accessibilityLabel="Buscar cliente" placeholder="Buscar por nombre o documento"
            placeholderTextColor="#8A9AA3" value={busqueda} onChangeText={setBusqueda} style={styles.buscar} />
          {cargando && <ActivityIndicator style={styles.espacio} />}
          {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
        </View>
      }
      renderItem={({ item }) => (
        <ClienteCard cliente={item}
          alSeleccionar={() => router.push({ pathname: '/remoto/clientes/[id]', params: { id: String(item.id) } })} />
      )}
      ListEmptyComponent={!cargando && !error ? <EmptyState mensaje="No existen clientes remotos con ese criterio." /> : undefined}
    />
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 18, paddingBottom: 45 },
  titulo: { fontSize: 23, fontWeight: '800', color: PALETTE.principal },
  buscar: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: PALETTE.borde, borderRadius: 10,
    padding: 12, marginTop: 14, marginBottom: 12, color: PALETTE.principal,
  },
  espacio: { marginVertical: 10 },
  error: { color: PALETTE.peligro, marginVertical: 10 },
});
