import { useState } from 'react';
import { useRouter } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { Boton } from '../components/Boton';
import { mensajeDeError } from '../infra/http/apiClient';
import { useAuth } from '../state/AuthContext';
import { PALETTE } from '../theme/palette';

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function entrar() {
    if (!usuario.trim() || !password) { setError('Usuario y contraseña son obligatorios.'); return; }
    setCargando(true);
    setError('');
    try {
      await login(usuario, password);
      setPassword(''); // la contraseña no se guarda en ningún lado
      router.replace('/remoto');
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setCargando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
      <Text style={styles.titulo}>Iniciar sesión</Text>
      <Text style={styles.ayuda}>El servidor devuelve un token JWT; el teléfono guarda solo el token, cifrado con SecureStore.</Text>
      <Text style={styles.label}>USUARIO</Text>
      <TextInput accessibilityLabel="Usuario" autoCapitalize="none" autoCorrect={false} value={usuario}
        onChangeText={setUsuario} style={styles.input} placeholder="usuario" placeholderTextColor="#8A9AA3" />
      <Text style={styles.label}>CONTRASEÑA</Text>
      <TextInput accessibilityLabel="Contraseña" value={password} onChangeText={setPassword}
        secureTextEntry style={styles.input} placeholder="Contraseña" placeholderTextColor="#8A9AA3"
        onSubmitEditing={() => void entrar()} />
      {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      <Boton texto="Iniciar sesión" onPress={() => void entrar()} deshabilitado={cargando} estilo={styles.boton} />
      {cargando && <ActivityIndicator />}
      <Text style={styles.ayuda}>
        Cuenta de laboratorio: la definen FARMASTOCK_DEMO_USER y FARMASTOCK_DEMO_PASSWORD en el backend.
        En producción se usa HTTPS y cuentas reales.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 20, paddingBottom: 45 },
  titulo: { fontSize: 25, fontWeight: '800', color: PALETTE.principal },
  label: { fontWeight: '800', color: PALETTE.principal, marginTop: 20, marginBottom: 10 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: PALETTE.borde, borderRadius: 10, padding: 13, color: PALETTE.principal },
  error: { color: PALETTE.peligro, marginTop: 15 },
  boton: { marginTop: 22 },
  ayuda: { color: PALETTE.secundario, marginTop: 14, lineHeight: 21 },
});
