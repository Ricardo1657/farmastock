import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { validarMotivo } from '../domain/validaciones';
import { PALETTE } from '../theme/palette';

type Props = { deshabilitado?: boolean; alAnular: (motivo: string) => void };

/** Pide el motivo (3–200 caracteres) antes de anular una venta CONFIRMADA. */
export function AnulacionForm({ deshabilitado = false, alAnular }: Props) {
  const [abierto, setAbierto] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [error, setError] = useState('');

  function anular() {
    const problema = validarMotivo(motivo);
    if (problema) { setError(problema); return; }
    setError('');
    alAnular(motivo.trim());
  }

  if (!abierto) {
    return (
      <Pressable accessibilityRole="button" style={styles.peligro} onPress={() => setAbierto(true)}>
        <Text style={styles.blanco}>Anular venta…</Text>
      </Pressable>
    );
  }
  return (
    <View style={styles.caja}>
      <Text style={styles.titulo}>Motivo de anulación</Text>
      <TextInput accessibilityLabel="Motivo de anulación" value={motivo} onChangeText={setMotivo}
        placeholder="Ej.: Error de registro" placeholderTextColor="#8A9AA3" maxLength={200} multiline
        style={styles.entrada} />
      {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      <Text style={styles.ayuda}>La venta anulada se conserva con su motivo; no puede volver a confirmarse.</Text>
      <View style={styles.fila}>
        <Pressable style={styles.secundario} onPress={() => { setAbierto(false); setMotivo(''); setError(''); }}>
          <Text style={styles.textoSecundario}>Cancelar</Text>
        </Pressable>
        <Pressable style={[styles.peligro, styles.flex, deshabilitado && styles.deshabilitado]}
          onPress={anular} disabled={deshabilitado}>
          <Text style={styles.blanco}>Confirmar anulación</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { marginTop: 14, padding: 14, borderRadius: 12, backgroundColor: PALETTE.peligroClaro },
  titulo: { fontWeight: '800', color: PALETTE.peligro },
  entrada: { backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: PALETTE.borde, padding: 12, marginTop: 10, minHeight: 60, textAlignVertical: 'top' },
  error: { color: PALETTE.peligro, marginTop: 6 },
  ayuda: { color: PALETTE.secundario, marginTop: 8, fontSize: 13, lineHeight: 19 },
  fila: { flexDirection: 'row', gap: 10, marginTop: 6, alignItems: 'center' },
  flex: { flex: 1 },
  peligro: { backgroundColor: PALETTE.peligro, borderRadius: 12, padding: 15, marginTop: 10 },
  deshabilitado: { opacity: 0.5 },
  secundario: { padding: 15, marginTop: 10 },
  textoSecundario: { color: PALETTE.principal, fontWeight: '700' },
  blanco: { color: '#fff', textAlign: 'center', fontWeight: '800' },
});
