import { useLocalSearchParams, useRouter } from 'expo-router';
import { VentaForm } from '../../components/VentaForm';
import { useFarma } from '../../state/FarmaContext';
import { siguienteId } from '../../state/farmaReducer';
import { fechaHoyLaPaz } from '../../utils/format';
import { leerIdPositivo } from '../../utils/routeParams';

export default function NuevaVenta() {
  const router = useRouter();
  // Opcional: /ventas/nuevo?clienteId=1 preselecciona el cliente desde su detalle.
  const { clienteId } = useLocalSearchParams<{ clienteId?: string }>();
  const { clientes, ventas, dispatch } = useFarma();
  return (
    <VentaForm
      clientes={clientes}
      valorInicial={{ clienteId: leerIdPositivo(clienteId), concepto: '', total: '' }}
      textoBoton="Guardar borrador LOCAL"
      alGuardar={valor => {
        dispatch({ type: 'VENTA_CREAR', payload: {
          id: siguienteId(ventas), ...valor, fecha: fechaHoyLaPaz(), estado: 'BORRADOR', motivoAnulacion: null,
        } });
        router.replace('/ventas');
      }}
    />
  );
}
