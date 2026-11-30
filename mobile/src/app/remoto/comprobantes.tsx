import { useEffect, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { Boton } from '../../components/Boton';
import { EstadoBadge } from '../../components/EstadoBadge';
import { mensajeDeError } from '../../infra/http/apiClient';
import { enviarComprobante, urlComprobante } from '../../infra/http/comprobantesApi';
import { ventasApi, type VentaDto } from '../../infra/http/ventasApi';
import { tokenStorage } from '../../security/tokenStorage';
import { PALETTE } from '../../theme/palette';
import { formatBs } from '../../utils/format';
import { leerIdPositivo } from '../../utils/routeParams';

const MAX_BYTES = 4_000_000; // mismo límite que valida el backend

export default function Comprobantes() {
  const { ventaId } = useLocalSearchParams<{ ventaId?: string }>();
  const [ventas, setVentas] = useState<VentaDto[]>([]);
  const [id, setId] = useState<number | null>(leerIdPositivo(ventaId));
  const [imagen, setImagen] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [subida, setSubida] = useState<{ uri: string; token: string | null } | null>(null);
  const [estado, setEstado] = useState('Selecciona una venta y una imagen del comprobante.');
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    let activo = true;
    ventasApi.listar()
      .then(lista => { if (activo) setVentas([...lista].sort((a, b) => b.id - a.id)); })
      .catch(e => { if (activo) setEstado(mensajeDeError(e)); });
    return () => { activo = false; };
  }, []);

  function elegirVenta(nueva: number) {
    setId(nueva);
    setImagen(null);
    setSubida(null);
  }

  async function elegir(origen: 'camara' | 'galeria') {
    if (!id) { Alert.alert('Primero', 'Selecciona una venta.'); return; }
    // El permiso de cámara se pide SOLO cuando el usuario decide usarla.
    if (origen === 'camara') {
      const permiso = await ImagePicker.requestCameraPermissionsAsync();
      if (!permiso.granted) { setEstado('Permiso de cámara denegado. Puedes usar la galería.'); return; }
    }
    // Galería: el selector del sistema permite escoger una imagen sin dar acceso a todas las fotos.
    const opciones: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7 };
    const resultado = origen === 'camara'
      ? await ImagePicker.launchCameraAsync(opciones)
      : await ImagePicker.launchImageLibraryAsync(opciones);
    if (resultado.canceled || resultado.assets.length === 0) return;
    const elegida = resultado.assets[0];
    if (elegida.fileSize && elegida.fileSize > MAX_BYTES) {
      setEstado('La imagen supera 4 MB. Elige otra o toma la foto con menor calidad.');
      return;
    }
    setImagen(elegida);
    setSubida(null);
    setEstado('Vista previa local; todavía no se envió al servidor.');
  }

  async function subir() {
    if (!id || !imagen || ocupado) return;
    setOcupado(true);
    try {
      const mime = imagen.mimeType === 'image/png' ? 'image/png' : 'image/jpeg';
      const r = await enviarComprobante(id, imagen.uri, mime);
      setEstado(`El servidor guardó ${r.filename} (${r.size} bytes) para la venta #${r.ventaId}.`);
      setSubida({ uri: `${urlComprobante(id)}?t=${Date.now()}`, token: await tokenStorage.leer() });
    } catch (e) {
      setEstado(mensajeDeError(e));
    } finally {
      setOcupado(false);
    }
  }

  async function verGuardado() {
    if (!id) return;
    setSubida({ uri: `${urlComprobante(id)}?t=${Date.now()}`, token: await tokenStorage.leer() });
    setEstado('Mostrando el comprobante que guarda el servidor (si existe).');
  }

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <Text style={styles.titulo}>Comprobante de una venta remota</Text>
      <Text style={styles.ayuda}>El emulador puede no tener cámara; usa Galería o un teléfono real. JPEG o PNG, máximo 4 MB.</Text>
      {ventas.map(v => (
        <Pressable key={v.id} accessibilityRole="radio" accessibilityState={{ selected: id === v.id }}
          onPress={() => elegirVenta(v.id)} style={[styles.opcion, id === v.id && styles.elegido]}>
          <Text style={styles.textoOpcion}>{id === v.id ? '◉ ' : '○ '}#{v.id} · {formatBs(v.total)} · {v.concepto}</Text>
          <EstadoBadge estado={v.estado} />
        </Pressable>
      ))}
      <Boton texto="Seleccionar imagen de la galería" onPress={() => void elegir('galeria')} deshabilitado={ocupado} />
      <Boton texto="Tomar fotografía" onPress={() => void elegir('camara')} deshabilitado={ocupado} />
      {imagen && <Image source={{ uri: imagen.uri }} style={styles.foto} resizeMode="contain" />}
      <Boton texto="Subir comprobante al backend" onPress={() => void subir()} deshabilitado={!imagen || ocupado} />
      <Boton texto="Ver comprobante guardado en el servidor" variante="secundario" onPress={() => void verGuardado()} deshabilitado={!id} />
      {ocupado && <ActivityIndicator style={styles.espacio} />}
      <Text selectable style={styles.estado}>{estado}</Text>
      {subida && (
        <Image
          source={{ uri: subida.uri, headers: subida.token ? { Authorization: `Bearer ${subida.token}` } : undefined }}
          style={styles.foto} resizeMode="contain"
          onError={() => setEstado('Esta venta todavía no tiene comprobante en el servidor (HTTP 404).')}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 18, paddingBottom: 45 },
  titulo: { fontSize: 22, fontWeight: '800', color: PALETTE.principal },
  ayuda: { color: PALETTE.secundario, marginVertical: 12, lineHeight: 22 },
  opcion: {
    borderColor: PALETTE.borde, backgroundColor: '#fff', borderWidth: 1, padding: 12, borderRadius: 9, marginTop: 8,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8,
  },
  elegido: { borderColor: PALETTE.acento, backgroundColor: PALETTE.acentoClaro },
  textoOpcion: { flex: 1, color: PALETTE.principal },
  foto: { width: '100%', height: 220, marginTop: 15, backgroundColor: '#E9EFEE', borderRadius: 10 },
  espacio: { marginVertical: 10 },
  estado: { color: PALETTE.principal, marginTop: 14, lineHeight: 22, backgroundColor: PALETTE.acentoClaro, padding: 12, borderRadius: 10 },
});
