import { useCallback, useMemo, useState } from 'react';
import { Link, useFocusEffect, useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Boton } from '../../../components/Boton';
import { EmptyState } from '../../../components/EmptyState';
import { VentaCard } from '../../../components/VentaCard';
import { nombreCompleto, totalConfirmado } from '../../../domain/farmaRules';
import { mensajeDeError } from '../../../infra/http/apiClient';
import { clientesApi, type ClienteDto } from '../../../infra/http/clientesApi';
import { ventasApi, type VentaDto } from '../../../infra/http/ventasApi';
import type { EstadoVenta } from '../../../models/farma';
import { PALETTE } from '../../../theme/palette';
import { formatBs } from '../../../utils/format';

const FILTROS: (EstadoVenta | 'TODAS')[] = ['TODAS', 'BORRADOR', 'CONFIRMADA', 'ANULADA'];

export default function VentasRemotas() {
  const router = useRouter();
  const [ventas, setVentas] = useState<VentaDto[]>([]);
  const [clientes, setClientes] = useState<ClienteDto[]>([]);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  const [filtro, setFiltro] = useState<EstadoVenta | 'TODAS'>('TODAS');

  const cargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      // Dos consultas en paralelo: así se resuelve el nombre del cliente sin una petición por venta (N+1).
      const [v, c] = await Promise.all([ventasApi.listar(), clientesApi.listar()]);
      setVentas(v);
      setClientes(c);
    } catch (e) { setError(mensajeDeError(e)); }
    finally { setCargando(false); }
  }, []);
  useFocusEffect(useCallback(() => { void cargar(); }, [cargar]));

  const visibles = useMemo(
    () => ventas.filter(v => filtro === 'TODAS' || v.estado === filtro).sort((a, b) => b.id - a.id),
    [ventas, filtro],
  );
  const nombre = (clienteId: number) => {
    const c = clientes.find(x => x.id === clienteId);
    return c ? nombreCompleto(c) : `Cliente #${clienteId}`;
  };

  return (
    <FlatList
      data={visibles}
      keyExtractor={v => String(v.id)}
      contentContainerStyle={styles.contenido}
      ListHeaderComponent={
        <View>
          <Text style={styles.titulo}>Ventas de PostgreSQL</Text>
          <Text style={styles.ayuda}>Total confirmado: {formatBs(totalConfirmado(ventas))}</Text>
          <Link href="/remoto/ventas/nuevo" asChild><Boton texto="+ Registrar venta REMOTA" /></Link>
          <Boton texto="↻ Recargar" variante="secundario" onPress={() => void cargar()} deshabilitado={cargando} />
          <View style={styles.filtros}>
            {FILTROS.map(f => (
              <Pressable key={f} accessibilityRole="button" accessibilityState={{ selected: filtro === f }}
                onPress={() => setFiltro(f)} style={[styles.chip, filtro === f && styles.chipActivo]}>
                <Text style={[styles.chipTexto, filtro === f && styles.chipTextoActivo]}>{f}</Text>
              </Pressable>
            ))}
          </View>
          {cargando && <ActivityIndicator style={styles.espacio} />}
          {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
        </View>
      }
      renderItem={({ item }) => (
        <Pressable accessibilityRole="link"
          onPress={() => router.push({ pathname: '/remoto/ventas/[id]', params: { id: String(item.id) } })}>
          <VentaCard venta={item} nombreCliente={nombre(item.clienteId)} />
        </Pressable>
      )}
      ListEmptyComponent={!cargando && !error ? <EmptyState mensaje="No hay ventas remotas con ese filtro." /> : undefined}
    />
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 18, paddingBottom: 45 },
  titulo: { fontSize: 22, fontWeight: '800', color: PALETTE.principal },
  ayuda: { color: PALETTE.secundario, marginTop: 6 },
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 14 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 99, backgroundColor: PALETTE.acentoClaro },
  chipActivo: { backgroundColor: PALETTE.principal },
  chipTexto: { color: PALETTE.principal, fontWeight: '700', fontSize: 12 },
  chipTextoActivo: { color: '#fff' },
  espacio: { marginVertical: 10 },
  error: { color: PALETTE.peligro, marginVertical: 8 },
});
