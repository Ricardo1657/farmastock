import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { PALETTE } from '../theme/palette';
import {
  limpiarCliente, validarCliente, type ClienteFormErrores, type ClienteFormValue,
} from '../domain/validaciones';

type Props = {
  valorInicial?: ClienteFormValue;
  textoBoton: string;
  deshabilitado?: boolean;
  /** Errores por campo que devolvió el backend (HTTP 400), si los hay. */
  erroresServidor?: Record<string, string>;
  alGuardar: (valor: ClienteFormValue) => void;
};

const VACIO: ClienteFormValue = { nombre: '', apellido: '', documento: '', telefono: '', email: '', activo: true };

type Campo = { clave: keyof ClienteFormErrores; etiqueta: string; placeholder: string; extra?: object };
const CAMPOS: Campo[] = [
  { clave: 'nombre', etiqueta: 'NOMBRE', placeholder: 'Ej.: Rosa' },
  { clave: 'apellido', etiqueta: 'APELLIDO', placeholder: 'Ej.: López' },
  { clave: 'documento', etiqueta: 'DOCUMENTO (CI / NIT)', placeholder: 'Ej.: 7894561', extra: { autoCapitalize: 'characters' } },
  { clave: 'telefono', etiqueta: 'TELÉFONO (OPCIONAL)', placeholder: 'Ej.: 70012345', extra: { keyboardType: 'phone-pad' } },
  { clave: 'email', etiqueta: 'CORREO (OPCIONAL)', placeholder: 'rosa@ejemplo.com', extra: { autoCapitalize: 'none', keyboardType: 'email-address' } },
];

/** Formulario CONTROLADO; la pantalla decide si guarda en memoria, SQLite o PostgreSQL. */
export function ClienteForm({ valorInicial, textoBoton, deshabilitado = false, erroresServidor = {}, alGuardar }: Props) {
  const [valor, setValor] = useState<ClienteFormValue>(valorInicial ?? VACIO);
  const [errores, setErrores] = useState<ClienteFormErrores>({});

  function guardar() {
    const encontrados = validarCliente(valor);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;
    alGuardar(limpiarCliente(valor));
  }

  return (
    <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
      {CAMPOS.map(campo => {
        const error = errores[campo.clave] ?? erroresServidor[campo.clave];
        return (
          <View key={campo.clave}>
            <Text style={styles.label}>{campo.etiqueta}</Text>
            <TextInput
              accessibilityLabel={campo.etiqueta}
              value={valor[campo.clave]}
              onChangeText={texto => setValor(v => ({ ...v, [campo.clave]: texto }))}
              placeholder={campo.placeholder}
              placeholderTextColor="#8A9AA3"
              style={[styles.input, !!error && styles.inputError]}
              {...campo.extra}
            />
            {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
          </View>
        );
      })}
      <View style={styles.fila}>
        <Text style={styles.label}>CLIENTE ACTIVO</Text>
        <Switch
          accessibilityLabel="Cliente activo"
          value={valor.activo}
          onValueChange={activo => setValor(v => ({ ...v, activo }))}
        />
      </View>
      <Text style={styles.ayuda}>Un cliente inactivo conserva su historial, pero no recibe ventas nuevas.</Text>
      <Pressable accessibilityRole="button" style={[styles.boton, deshabilitado && styles.botonDeshabilitado]}
        onPress={guardar} disabled={deshabilitado}>
        <Text style={styles.botonTexto}>{textoBoton}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 18, paddingBottom: 50 },
  label: { marginTop: 16, marginBottom: 8, color: PALETTE.principal, fontWeight: '800' },
  input: { borderWidth: 1, borderColor: PALETTE.borde, backgroundColor: '#fff', borderRadius: 10, padding: 13, color: PALETTE.principal },
  inputError: { borderColor: PALETTE.peligro },
  error: { marginTop: 6, color: PALETTE.peligro },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  ayuda: { color: PALETTE.secundario, fontSize: 13, lineHeight: 19 },
  boton: { backgroundColor: PALETTE.acento, padding: 17, marginTop: 24, borderRadius: 12 },
  botonDeshabilitado: { opacity: 0.5 },
  botonTexto: { color: '#fff', textAlign: 'center', fontWeight: '800' },
});
