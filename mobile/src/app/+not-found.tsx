import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Boton } from '../components/Boton';
import { PALETTE } from '../theme/palette';

/** Se activa cuando la ruta NO coincide con ningún archivo de src/app. */
export default function RutaNoEncontradaScreen() {
  return (
    <View style={styles.contenido}>
      <Stack.Screen options={{ title: 'Ruta no encontrada' }} />
      <Text style={styles.titulo}>Pantalla desconocida</Text>
      <Text style={styles.detalle}>La dirección solicitada no corresponde a una pantalla de FarmaStock.</Text>
      <Link href="/" asChild><Boton texto="Ir al inicio" variante="secundario" /></Link>
    </View>
  );
}

const styles = StyleSheet.create({
  contenido: { flex: 1, padding: 22, justifyContent: 'center' },
  titulo: { fontSize: 23, fontWeight: '800', color: PALETTE.principal },
  detalle: { marginTop: 12, marginBottom: 10, lineHeight: 23, color: PALETTE.secundario },
});
