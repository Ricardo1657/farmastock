import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { PALETTE } from '../theme/palette';

type Variante = 'principal' | 'secundario' | 'peligro';
type Props = {
  texto: string;
  onPress?: () => void;
  variante?: Variante;
  deshabilitado?: boolean;
  estilo?: StyleProp<ViewStyle>;
};

/** Botón reutilizable. Se usa con Link asChild o con onPress. */
export function Boton({ texto, onPress, variante = 'principal', deshabilitado = false, estilo }: Props) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: deshabilitado }} onPress={onPress}
      disabled={deshabilitado} style={[styles.base, styles[variante], deshabilitado && styles.deshabilitado, estilo]}>
      <Text style={[styles.texto, variante === 'secundario' && styles.textoSecundario]}>{texto}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: 12, padding: 15, marginTop: 10 },
  principal: { backgroundColor: PALETTE.acento },
  secundario: { backgroundColor: PALETTE.acentoClaro },
  peligro: { backgroundColor: PALETTE.peligro },
  deshabilitado: { opacity: 0.5 },
  texto: { color: '#fff', textAlign: 'center', fontWeight: '800' },
  textoSecundario: { color: PALETTE.principal },
});
