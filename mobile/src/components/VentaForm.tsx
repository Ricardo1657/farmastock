import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import type { Cliente } from '../models/farma';
import { nombreCompleto } from '../domain/farmaRules';
import {
  convertirTotal, validarVenta, type VentaFormErrores, type VentaFormValue,
} from '../domain/validaciones';
import { PALETTE } from '../theme/palette';

/** Lo que recibe la pantalla: el total ya convertido a número. */
export type VentaGuardada = { clienteId: number; concepto: string; total: number };

type Props = {
  clientes: readonly Cliente[];
  valorInicial?: VentaFormValue;
  textoBoton?: string;
  deshabilitado?: boolean;
  erroresServidor?: Record<string, string>;
  alGuardar: (valor: VentaGuardada) => void;
};

const VACIO: VentaFormValue = { clienteId: null, concepto: '', total: '' };

/** Formulario CONTROLADO; el padre decide si solo guarda en memoria o si persiste en PostgreSQL. */
export function VentaForm({
  clientes, valorInicial = VACIO, textoBoton = 'Guardar borrador', deshabilitado = false,
  erroresServidor = {}, alGuardar,
}: Props) {
  const [form, setForm] = useState<VentaFormValue>(valorInicial);
  const [errores, setErrores] = useState<VentaFormErrores>({});
  const activos = clientes.filter(c => c.activo);

  function cambiar<K extends keyof VentaFormValue>(clave: K, valor: VentaFormValue[K]) {
    setForm(actual => ({ ...actual, [clave]: valor }));
    setErrores(actual => ({ ...actual, [clave]: undefined }));
  }

  function guardar() {
    const encontrados = validarVenta(form, activos.map(c => c.id));
    setErrores(encontrados);
    const total = convertirTotal(form.total);
    if (Object.keys(encontrados).length !== 0 || form.clienteId === null || total === null) return;
    alGuardar({ clienteId: form.clienteId, concepto: form.concepto.trim(), total });
  }

  const errorCliente = errores.clienteId ?? erroresServidor.clienteId;
  const errorConcepto = errores.concepto ?? erroresServidor.concepto;
  const errorTotal = errores.total ?? erroresServidor.total;

  return (
    <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
      <Text style={styles.etiqueta}>CLIENTE (OBLIGATORIO, SOLO ACTIVOS)</Text>
      {activos.length === 0 && <Text style={styles.ayuda}>No hay clientes activos. Activa o crea uno primero.</Text>}
      {activos.map(cliente => {
        const elegido = form.clienteId === cliente.id;
        return (
          <Pressable key={cliente.id} accessibilityRole="radio" accessibilityState={{ selected: elegido }}
            onPress={() => cambiar('clienteId', cliente.id)} style={[styles.opcion, elegido && styles.seleccionado]}>
            <Text style={styles.texto}>{elegido ? '◉ ' : '○ '}{nombreCompleto(cliente)} · {cliente.documento}</Text>
          </Pressable>
        );
      })}
      {!!errorCliente && <Text accessibilityRole="alert" style={styles.error}>{errorCliente}</Text>}

      <Text style={styles.etiqueta}>CONCEPTO</Text>
      <TextInput accessibilityLabel="Concepto" placeholder="Ej.: Paracetamol 500 mg x 20" placeholderTextColor="#8A9AA3"
        value={form.concepto} onChangeText={v => cambiar('concepto', v)} maxLength={200} multiline
        style={[styles.entrada, styles.multilinea, !!errorConcepto && styles.entradaError]} />
      {!!errorConcepto && <Text accessibilityRole="alert" style={styles.error}>{errorConcepto}</Text>}

      <Text style={styles.etiqueta}>TOTAL (Bs)</Text>
      <TextInput accessibilityLabel="Total en bolivianos" placeholder="35.50" placeholderTextColor="#8A9AA3"
        keyboardType="decimal-pad" value={form.total} onChangeText={v => cambiar('total', v)}
        style={[styles.entrada, !!errorTotal && styles.entradaError]} />
      {!!errorTotal && <Text accessibilityRole="alert" style={styles.error}>{errorTotal}</Text>}

      <Pressable accessibilityRole="button" onPress={guardar} disabled={deshabilitado}
        style={[styles.boton, deshabilitado && styles.botonDeshabilitado]}>
        <Text style={styles.botonTexto}>{textoBoton}</Text>
      </Pressable>
      <Text style={styles.ayuda}>
        La venta nace como BORRADOR. La fecha la asigna el sistema. Validar en el móvil no reemplaza validar en Spring Boot.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 18, paddingBottom: 55 },
  etiqueta: { fontWeight: '800', color: PALETTE.principal, marginTop: 16, marginBottom: 8 },
  opcion: { padding: 12, borderRadius: 10, borderWidth: 1, borderColor: PALETTE.borde, backgroundColor: '#fff', marginBottom: 7 },
  seleccionado: { backgroundColor: PALETTE.acentoClaro, borderColor: PALETTE.acento },
  texto: { color: PALETTE.principal },
  entrada: { backgroundColor: '#FFFFFF', padding: 13, borderWidth: 1, borderColor: PALETTE.borde, borderRadius: 10, color: PALETTE.principal },
  multilinea: { minHeight: 70, textAlignVertical: 'top' },
  entradaError: { borderColor: PALETTE.peligro },
  error: { color: PALETTE.peligro, marginTop: 5, fontSize: 13 },
  boton: { marginTop: 24, padding: 17, backgroundColor: PALETTE.acento, borderRadius: 12 },
  botonDeshabilitado: { opacity: 0.5 },
  botonTexto: { textAlign: 'center', color: '#FFFFFF', fontWeight: '800' },
  ayuda: { marginTop: 15, color: PALETTE.secundario, lineHeight: 21 },
});
