import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text } from 'react-native';
import { Boton } from '../components/Boton';
import { API_URL, apiRequest, mensajeDeError } from '../infra/http/apiClient';
import { PALETTE } from '../theme/palette';

/** Respuesta de GET /api/health del backend FarmaStock. */
type Salud = { status: string; application: string };

export default function Diagnostico() {
  const [cargando, setCargando] = useState(false);
  const [resultado, setResultado] = useState('Todavía no se hizo la prueba.');

  async function probar() {
    setCargando(true);
    setResultado('Consultando...');
    try {
      const respuesta = await apiRequest<Salud>('/health');
      setResultado(`HTTP 200 - ${respuesta.status} - ${respuesta.application}`);
    } catch (error) {
      setResultado(mensajeDeError(error));
    } finally {
      setCargando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <Text style={styles.titulo}>Diagnóstico REST</Text>
      <Text style={styles.label}>URL efectiva: {API_URL}</Text>
      <Text style={styles.label}>El APK usa la URL HTTPS de Render. La primera prueba tras 15 min sin uso puede tardar hasta un minuto mientras el servidor despierta.</Text>
      <Text style={styles.label}>Que el navegador de la PC abra /api/health NO confirma la conexión desde Android.</Text>
      <Boton texto="Probar GET /health" onPress={() => void probar()} deshabilitado={cargando} estilo={styles.boton} />
      {cargando && <ActivityIndicator size="large" />}
      <Text selectable style={styles.resultado}>{resultado}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 20 },
  titulo: { fontSize: 24, fontWeight: '800', color: PALETTE.principal },
  label: { color: PALETTE.secundario, marginTop: 14, lineHeight: 22 },
  boton: { marginTop: 22 },
  resultado: { marginTop: 22, padding: 14, backgroundColor: PALETTE.acentoClaro, lineHeight: 23, borderRadius: 10 },
});
