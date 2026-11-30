import { useMemo, useState } from 'react';
import { Link, useRouter } from 'expo-router';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { Boton } from '../../components/Boton';
import { ClienteCard } from '../../components/ClienteCard';
import { EmptyState } from '../../components/EmptyState';
import { nombreCompleto, ventasDe } from '../../domain/farmaRules';
import { useFarma } from '../../state/FarmaContext';
import { PALETTE } from '../../theme/palette';

export default function ClientesScreen() {
  const router = useRouter();
  const { clientes, ventas } = useFarma();
  const [busqueda, setBusqueda] = useState('');

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return clientes;
    return clientes.filter(c => `${nombreCompleto(c)} ${c.documento}`.toLowerCase().includes(texto));
  }, [busqueda, clientes]);

  return (
    <FlatList
      data={visibles}
      keyExtractor={c => String(c.id)}
      contentContainerStyle={styles.contenido}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View>
          <Text style={styles.titulo}>Clientes LOCALES</Text>
          <Text style={styles.ayuda}>Se conservan hasta que cierres o recargues la aplicación.</Text>
          <Link href="/clientes/nuevo" asChild><Boton texto="+ Crear cliente" /></Link>
          <TextInput accessibilityLabel="Buscar cliente" placeholder="Buscar por nombre o documento"
            placeholderTextColor="#8A9AA3" value={busqueda} onChangeText={setBusqueda} style={styles.buscar} />
        </View>
      }
      renderItem={({ item }) => (
        <ClienteCard cliente={item} cantidadVentas={ventasDe(item.id, ventas).length}
          alSeleccionar={() => router.push({ pathname: '/clientes/[id]', params: { id: String(item.id) } })} />
      )}
      ListEmptyComponent={<EmptyState mensaje={busqueda ? 'Ningún cliente coincide con la búsqueda.' : 'No hay clientes. Crea el primero.'} />}
    />
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 18, paddingBottom: 40 },
  titulo: { fontSize: 23, fontWeight: '800', color: PALETTE.principal },
  ayuda: { color: PALETTE.secundario, marginTop: 8 },
  buscar: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: PALETTE.borde, borderRadius: 10,
    padding: 12, marginTop: 14, marginBottom: 14, color: PALETTE.principal,
  },
});
