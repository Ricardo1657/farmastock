import { useRouter } from 'expo-router';
import { Alert } from 'react-native';
import { ClienteForm } from '../../components/ClienteForm';
import { documentoOcupado } from '../../domain/farmaRules';
import { useFarma } from '../../state/FarmaContext';
import { siguienteId } from '../../state/farmaReducer';

export default function NuevoCliente() {
  const router = useRouter();
  const { clientes, dispatch } = useFarma();
  return (
    <ClienteForm textoBoton="Crear cliente LOCAL" alGuardar={valor => {
      if (documentoOcupado(valor.documento, clientes)) {
        Alert.alert('Documento duplicado', `Ya existe un cliente con el documento ${valor.documento}.`);
        return;
      }
      dispatch({ type: 'CLIENTE_CREAR', payload: { id: siguienteId(clientes), ...valor } });
      router.replace('/clientes');
    }} />
  );
}
