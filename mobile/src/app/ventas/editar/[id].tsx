import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import { EmptyState } from '../../../components/EmptyState';
import { VentaForm } from '../../../components/VentaForm';
import { puedeEditarVenta } from '../../../domain/farmaRules';
import { useFarma } from '../../../state/FarmaContext';
import { leerIdPositivo } from '../../../utils/routeParams';

export default function EditarVenta() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { clientes, ventas, dispatch } = useFarma();
  const venta = ventas.find(v => v.id === leerIdPositivo(id));
  if (!venta) return <View style={{ padding: 20 }}><EmptyState mensaje="Venta inexistente." /></View>;
  if (!puedeEditarVenta(venta)) {
    return <View style={{ padding: 20 }}><EmptyState titulo="No editable" mensaje={`La venta está ${venta.estado}: solo un BORRADOR puede editarse.`} /></View>;
  }
  const ventaId = venta.id;
  return (
    <VentaForm
      clientes={clientes}
      valorInicial={{ clienteId: venta.clienteId, concepto: venta.concepto, total: venta.total.toFixed(2) }}
      textoBoton="Guardar cambios LOCALES"
      alGuardar={valor => {
        dispatch({ type: 'VENTA_EDITAR', payload: { id: ventaId, ...valor } });
        router.replace({ pathname: '/ventas/[id]', params: { id: String(ventaId) } });
      }}
    />
  );
}
