import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Boton } from '../../components/Boton';
import { EmptyState } from '../../components/EmptyState';
import { nombreCompleto } from '../../domain/farmaRules';
import { mensajeDeError } from '../../infra/http/apiClient';
import type { ClienteDto } from '../../infra/http/clientesApi';
import {
  contarPendientes, descargarDatos, idsPendientes, listarClientesCache, listarVentasCache, sincronizarPendientes,
} from '../../offline/cache';
import { PALETTE } from '../../theme/palette';

export default function Offline() {
  const router = useRouter();
  const [lista, setLista] = useState<ClienteDto[]>([]);
  const [ventasPorCliente, setVentasPorCliente] = useState<Record<number, number>>({});
  const [pendientes, setPendientes] = useState<number[]>([]);
  const [trabajando, setTrabajando] = useState(false);
  const [mensaje, setMensaje] = useState('La copia local se puede consultar sin conexión.');

  const cargar = useCallback(async () => {
    try {
      const [clientes, ventas, ids] = await Promise.all([listarClientesCache(), listarVentasCache(), idsPendientes()]);
      setLista(clientes);
      setPendientes(ids);
      const conteo: Record<number, number> = {};
      for (const v of ventas) conteo[v.clienteId] = (conteo[v.clienteId] ?? 0) + 1;
      setVentasPorCliente(conteo);
    } catch (e) {
      setMensaje(e instanceof Error ? e.message : 'Error de SQLite');
    }
  }, []);
  useFocusEffect(useCallback(() => { void cargar(); }, [cargar]));

  async function ejecutar(accion: 'descargar' | 'sincronizar') {
    setTrabajando(true);
    try {
      if (accion === 'descargar') {
        const r = await descargarDatos();
        setMensaje(`${r.clientes} clientes y ${r.ventas} ventas guardados en SQLite para consulta sin conexión.`);
      } else {
        const r = await sincronizarPendientes();
        const restantes = await contarPendientes();
        setMensaje(`${r.correctos} cambio(s) aplicados en PostgreSQL. Quedan ${restantes} pendiente(s).` +
          (r.fallidos.length ? `\nRechazados:\n${r.fallidos.join('\n')}` : ''));
      }
      await cargar();
    } catch (e) {
      setMensaje(mensajeDeError(e));
    } finally {
      setTrabajando(false);
    }
  }

  return (
    <FlatList
      data={lista}
      keyExtractor={c => String(c.id)}
      contentContainerStyle={styles.contenido}
      ListHeaderComponent={
        <View>
          <Text style={styles.titulo}>SQLite: copia local y cola manual</Text>
          <Text style={styles.ayuda}>
            Pendientes de enviar: {pendientes.length}. No sincronizamos automáticamente para evitar envíos duplicados.
          </Text>
          <Boton texto="Descargar clientes y ventas desde REST" onPress={() => void ejecutar('descargar')} deshabilitado={trabajando} />
          <Boton texto="Sincronizar cambios pendientes" onPress={() => void ejecutar('sincronizar')}
            deshabilitado={trabajando || pendientes.length === 0} />
          {trabajando && <ActivityIndicator style={styles.espacio} />}
          <Text selectable style={styles.mensaje}>{mensaje}</Text>
        </View>
      }
      renderItem={({ item }) => (
        <Pressable style={styles.tarjeta} accessibilityRole="button"
          onPress={() => router.push({ pathname: '/remoto/offline/[id]', params: { id: String(item.id) } })}>
          <Text style={styles.nombre}>{nombreCompleto(item)}{pendientes.includes(item.id) ? '  •  PENDIENTE' : ''}</Text>
          <Text style={styles.detalle}>
            {item.documento} · {item.activo ? 'ACTIVO' : 'INACTIVO'} · {ventasPorCliente[item.id] ?? 0} venta(s)
          </Text>
          <Text style={styles.accion}>Toca para editar sin red</Text>
        </Pressable>
      )}
      ListEmptyComponent={<EmptyState mensaje="La copia local está vacía. Con conexión, pulsa «Descargar»." />}
    />
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 18, paddingBottom: 45 },
  titulo: { fontSize: 22, fontWeight: '800', color: PALETTE.principal },
  ayuda: { color: PALETTE.secundario, marginTop: 8, lineHeight: 22 },
  mensaje: { color: PALETTE.principal, marginVertical: 14, lineHeight: 22, backgroundColor: PALETTE.acentoClaro, padding: 12, borderRadius: 10 },
  espacio: { marginVertical: 10 },
  tarjeta: { padding: 14, backgroundColor: '#fff', marginTop: 10, borderRadius: 12, borderWidth: 1, borderColor: PALETTE.borde },
  nombre: { fontWeight: '800', color: PALETTE.principal },
  detalle: { color: PALETTE.secundario, marginTop: 4 },
  accion: { color: PALETTE.acento, marginTop: 6, fontWeight: '700' },
});
