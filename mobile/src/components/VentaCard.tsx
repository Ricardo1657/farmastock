import { StyleSheet, Text, View } from 'react-native';
import type { Venta } from '../models/farma';
import { formatBs, formatFecha } from '../utils/format';
import { PALETTE } from '../theme/palette';
import { EstadoBadge } from './EstadoBadge';

type Props = { venta: Venta; nombreCliente: string };

export function VentaCard({ venta, nombreCliente }: Props) {
  return (
    <View style={styles.tarjeta}>
      <View style={styles.fila}>
        <Text style={styles.total}>{formatBs(venta.total)}</Text>
        <EstadoBadge estado={venta.estado} />
      </View>
      <Text style={styles.concepto} numberOfLines={2}>{venta.concepto}</Text>
      <Text style={styles.detalle}>Venta #{venta.id} · {formatFecha(venta.fecha)}</Text>
      <Text style={styles.cliente}>Cliente: {nombreCliente}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: PALETTE.superficie, borderColor: PALETTE.borde, borderWidth: 1,
    borderRadius: 14, padding: 16, marginBottom: 10,
  },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  total: { color: PALETTE.principal, fontSize: 18, fontWeight: '800' },
  concepto: { color: PALETTE.principal, fontSize: 15, marginTop: 8 },
  detalle: { color: PALETTE.secundario, fontSize: 13, marginTop: 6 },
  cliente: { color: PALETTE.acento, fontSize: 13, marginTop: 6, fontWeight: '600' },
});
