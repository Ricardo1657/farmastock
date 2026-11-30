import { Link, useRouter } from 'expo-router';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';
import { Boton } from '../../components/Boton';
import { API_URL } from '../../infra/http/apiClient';
import { useAuth } from '../../state/AuthContext';
import { PALETTE } from '../../theme/palette';

export default function AreaRemota() {
  const router = useRouter();
  const { logout } = useAuth();

  async function salir() {
    try {
      await logout();
      router.replace('/login');
    } catch (e) {
      Alert.alert('Error al cerrar sesión', e instanceof Error ? e.message : 'Error');
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <Text style={styles.titulo}>Área protegida — PostgreSQL</Text>
      <Text style={styles.ayuda}>Estas operaciones viajan a {API_URL} con un token Bearer válido.</Text>
      <Link href="/remoto/clientes" asChild><Boton texto="CRUD REST de Clientes" /></Link>
      <Link href="/remoto/ventas" asChild><Boton texto="CRUD REST de Ventas" /></Link>
      <Link href="/remoto/offline" asChild><Boton texto="SQLite: consulta y edición sin conexión" /></Link>
      <Link href="/remoto/comprobantes" asChild><Boton texto="Cámara, galería y comprobantes de venta" /></Link>
      <Link href="/" asChild><Boton texto="Volver al inicio" variante="secundario" estilo={styles.separado} /></Link>
      <Boton texto="Cerrar sesión" variante="peligro" onPress={() => void salir()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 20, paddingBottom: 40 },
  titulo: { fontSize: 22, fontWeight: '800', color: PALETTE.principal },
  ayuda: { color: PALETTE.secundario, lineHeight: 23, marginVertical: 12 },
  separado: { marginTop: 24 },
});
