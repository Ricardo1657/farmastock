import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Cliente } from '../models/farma';
import { nombreCompleto } from '../domain/farmaRules';
import { PALETTE } from '../theme/palette';

type Props = {
  cliente: Cliente;
  cantidadVentas?: number;
  seleccionado?: boolean;
  textoAccion?: string;
  alSeleccionar: () => void;
};

export function ClienteCard({ cliente, cantidadVentas, seleccionado = false, textoAccion = 'Ver detalle →', alSeleccionar }: Props) {
  return (
    <Pressable
      onPress={alSeleccionar}
      accessibilityRole="button"
      accessibilityLabel={`Ver cliente ${nombreCompleto(cliente)}`}
      accessibilityState={{ selected: seleccionado }}
      style={[styles.tarjeta, seleccionado && styles.tarjetaSeleccionada]}
    >
      <View style={styles.fila}>
        <Text style={styles.nombre}>{nombreCompleto(cliente)}</Text>
        <Text style={[styles.estado, !cliente.activo && styles.inactivo]}>
          {cliente.activo ? 'ACTIVO' : 'INACTIVO'}
        </Text>
      </View>
      <Text style={styles.detalle}>Documento: {cliente.documento}</Text>
      {!!cliente.email && <Text style={styles.detalle}>{cliente.email}</Text>}
      {cantidadVentas !== undefined && (
        <Text style={styles.detalle}>{cantidadVentas} venta(s) registradas</Text>
      )}
      <Text style={styles.accion}>{textoAccion}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: PALETTE.superficie, borderWidth: 1, borderColor: PALETTE.borde,
    borderRadius: 16, padding: 16, marginBottom: 12,
  },
  tarjetaSeleccionada: { borderColor: PALETTE.acento, borderWidth: 2 },
  fila: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  nombre: { fontSize: 17, fontWeight: '800', color: PALETTE.principal, flexShrink: 1 },
  estado: {
    fontSize: 11, fontWeight: '800', color: PALETTE.acento, backgroundColor: PALETTE.acentoClaro,
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99,
  },
  inactivo: { color: PALETTE.inactivo, backgroundColor: PALETTE.inactivoClaro },
  detalle: { marginTop: 6, color: PALETTE.secundario, fontSize: 13 },
  accion: { marginTop: 10, color: PALETTE.acento, fontWeight: '700' },
});
