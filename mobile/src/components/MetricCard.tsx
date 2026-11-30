import { StyleSheet, Text, View } from 'react-native';
import { PALETTE } from '../theme/palette';

type Props = { etiqueta: string; valor: number | string };

export function MetricCard({ etiqueta, valor }: Props) {
  return (
    <View style={styles.tarjeta}>
      <Text style={styles.valor}>{valor}</Text>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    flexGrow: 1, flexBasis: '45%', backgroundColor: PALETTE.superficie, borderColor: PALETTE.borde,
    borderWidth: 1, borderRadius: 16, padding: 16,
  },
  valor: { fontSize: 24, fontWeight: '800', color: PALETTE.principal },
  etiqueta: { color: PALETTE.secundario, marginTop: 4, fontSize: 13 },
});
