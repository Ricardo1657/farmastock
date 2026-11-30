import { useState } from 'react';
import { Link, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Boton } from '../components/Boton';
import { ClienteCard } from '../components/ClienteCard';
import { MetricCard } from '../components/MetricCard';
import { TabSelector } from '../components/TabSelector';
import { VentaNavegable } from '../components/VentaNavegable';
import { nombreCompleto, ventasDe } from '../domain/farmaRules';
import { useFarmaStats } from '../hooks/useFarmaStats';
import type { Seccion } from '../models/farma';
import { useAuth } from '../state/AuthContext';
import { useFarma } from '../state/FarmaContext';
import { PALETTE } from '../theme/palette';
import { formatBs } from '../utils/format';

/** Panel principal: contadores calculados y accesos al módulo local, diagnóstico y área remota. */
export default function Inicio() {
  const router = useRouter();
  const resumen = useFarmaStats();
  const { clientes, ventas } = useFarma();
  const { token } = useAuth();
  const [seccion, setSeccion] = useState<Seccion>('clientes');

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <Text style={styles.titulo}>FarmaStock Mobile</Text>
      <Text style={styles.ayuda}>
        Clientes y ventas (relación 1:N). El módulo LOCAL vive en memoria; el área REMOTA usa Spring Boot y PostgreSQL.
      </Text>

      <View style={styles.metricas}>
        <MetricCard etiqueta="Clientes locales" valor={resumen.clientes} />
        <MetricCard etiqueta="Ventas locales" valor={resumen.ventas} />
        <MetricCard etiqueta="Borradores" valor={resumen.borradores} />
        <MetricCard etiqueta="Confirmado" valor={formatBs(resumen.totalConfirmado)} />
      </View>

      <Text style={styles.subtitulo}>Módulo local</Text>
      <Link href="/clientes" asChild><Boton texto="Gestionar clientes →" /></Link>
      <Link href="/ventas" asChild><Boton texto="Gestionar ventas →" /></Link>

      <Text style={styles.subtitulo}>Servidor FarmaStock</Text>
      <Link href="/diagnostico" asChild><Boton texto="Diagnóstico de conexión (GET /health)" variante="secundario" /></Link>
      <Link href={token ? '/remoto' : '/login'} asChild>
        <Boton texto={token ? 'Área remota (PostgreSQL) →' : 'Iniciar sesión para el área remota →'} />
      </Link>
      <Link href="/ayuda" asChild><Boton texto="Ayuda y laboratorio de errores" variante="secundario" /></Link>

      <Text style={styles.subtitulo}>Vista rápida local</Text>
      <TabSelector actual={seccion} alCambiar={setSeccion} />
      <View style={styles.lista}>
        {seccion === 'clientes'
          ? clientes.map(c => (
            <ClienteCard key={c.id} cliente={c} cantidadVentas={ventasDe(c.id, ventas).length}
              alSeleccionar={() => router.push({ pathname: '/clientes/[id]', params: { id: String(c.id) } })} />
          ))
          : ventas.map(v => (
            <VentaNavegable key={v.id} venta={v}
              nombreCliente={(() => { const c = clientes.find(x => x.id === v.clienteId); return c ? nombreCompleto(c) : 'Sin cliente'; })()} />
          ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 20, paddingBottom: 50 },
  titulo: { fontSize: 26, fontWeight: '800', color: PALETTE.principal },
  ayuda: { color: PALETTE.secundario, lineHeight: 22, marginTop: 6 },
  metricas: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 16 },
  subtitulo: { fontSize: 17, fontWeight: '800', color: PALETTE.principal, marginTop: 24 },
  lista: { marginTop: 14 },
});
