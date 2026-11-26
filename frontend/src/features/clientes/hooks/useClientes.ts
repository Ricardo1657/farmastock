import { useResource } from "../../../hooks/useResource";
import { clienteService } from "../services/clienteService";
export function useClientes() {
  return useResource(clienteService.listar);
}
