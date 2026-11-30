import { useMemo, useState } from 'react';
import { Link } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Boton } from '../../components/Boton';
import { EmptyState } from '../../components/EmptyState';
import { VentaNavegable } from '../../components/VentaNavegable';
import { nombreCompleto } from '../../domain/farmaRules';
import type { EstadoVenta } from '../../models/farma';
import { useFarma } from '../../state/FarmaContext';
import { PALETTE } from '../../theme/palette';

const FILTROS: (EstadoVenta | 'TODAS')[] = ['TODAS', 'BORRADOR', 'CONFIRMADA', 'ANULADA'];

export default function VentasScreen() {
  const { clientes, ventas } = useFarma();
  const [filtro, setFiltro] = useState<EstadoVenta | 'TODAS'>('TODAS');
  const visibles = useMemo(
    () => [...ventas].filter(v => filtro === 'TODAS' || v.estado === filtro).sort((a, b) => b.id - a.id),
    [ventas, filtro],
  );
  const nombre = (clienteId: number) => {
    const c = clientes.find(x => x.id === clienteId);
    return c ? nombreCompleto(c) : 'Sin cliente';
  };

  return (
    <FlatList
      data={visibles}
      keyExtractor={v => String(v.id)}
      contentContainerStyle={styles.contenido}
      ListHeaderComponent={
        <View>
          <Text style={styles.titulo}>Ventas LOCALES</Text>
          <Text style={styles.ayuda}>Registrar, editar borradores, confirmar y anular. Cada venta pertenece a un cliente.</Text>
          <Link href="/ventas/nuevo" asChild><Boton texto="+ Registrar venta" /></Link>
          <View style={styles.filtros}>
            {FILTROS.map(f => (
              <Pressable key={f} accessibilityRole="button" accessibilityState={{ selected: filtro === f }}
                onPress={() => setFiltro(f)} style={[styles.chip, filtro === f && styles.chipActivo]}>
                <Text style={[styles.chipTexto, filtro === f && styles.chipTextoActivo]}>{f}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      }
      renderItem={({ item }) => <VentaNavegable venta={item} nombreCliente={nombre(item.clienteId)} />}
      ListEmptyComponent={<EmptyState mensaje="No hay ventas con ese filtro." />}
    />
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 18, paddingBottom: 40 },
  titulo: { fontSize: 23, fontWeight: '800', color: PALETTE.principal },
  ayuda: { color: PALETTE.secundario, marginTop: 8, lineHeight: 21 },
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 14 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 99, backgroundColor: PALETTE.acentoClaro },
  chipActivo: { backgroundColor: PALETTE.principal },
  chipTexto: { color: PALETTE.principal, fontWeight: '700', fontSize: 12 },
  chipTextoActivo: { color: '#fff' },
});
