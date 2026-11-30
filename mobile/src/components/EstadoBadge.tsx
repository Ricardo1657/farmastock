import { StyleSheet, Text } from 'react-native';
import type { EstadoVenta } from '../models/farma';
import { PALETTE } from '../theme/palette';

const COLORES: Record<EstadoVenta, { texto: string; fondo: string }> = {
  BORRADOR: { texto: PALETTE.borrador, fondo: PALETTE.borradorClaro },
  CONFIRMADA: { texto: PALETTE.acento, fondo: PALETTE.acentoClaro },
  ANULADA: { texto: PALETTE.peligro, fondo: PALETTE.peligroClaro },
};

export function EstadoBadge({ estado }: { estado: EstadoVenta }) {
  const color = COLORES[estado];
  return (
    <Text accessibilityLabel={`Estado ${estado}`} style={[styles.badge, { color: color.texto, backgroundColor: color.fondo }]}>
      {estado}
    </Text>
  );
}

const styles = StyleSheet.create({
  badge: { fontSize: 11, fontWeight: '800', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99, overflow: 'hidden' },
});
