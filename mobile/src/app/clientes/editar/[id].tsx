import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, View } from 'react-native';
import { ClienteForm } from '../../../components/ClienteForm';
import { EmptyState } from '../../../components/EmptyState';
import { documentoOcupado } from '../../../domain/farmaRules';
import { aFormularioCliente } from '../../../domain/validaciones';
import { useFarma } from '../../../state/FarmaContext';
import { leerIdPositivo } from '../../../utils/routeParams';

export default function EditarCliente() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { clientes, dispatch } = useFarma();
  const cliente = clientes.find(c => c.id === leerIdPositivo(id));
  if (!cliente) return <View style={{ padding: 20 }}><EmptyState mensaje="Cliente no encontrado." /></View>;
  const clienteId = cliente.id;

  return (
    <ClienteForm valorInicial={aFormularioCliente(cliente)} textoBoton="Guardar cambios LOCALES" alGuardar={valor => {
      if (documentoOcupado(valor.documento, clientes, clienteId)) {
        Alert.alert('Documento duplicado', 'Otro cliente ya usa ese documento.');
        return;
      }
      dispatch({ type: 'CLIENTE_EDITAR', payload: { id: clienteId, ...valor } });
      router.replace({ pathname: '/clientes/[id]', params: { id: String(clienteId) } });
    }} />
  );
}
