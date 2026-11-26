import { useCallback } from "react";
import { useResource } from "../../../hooks/useResource";
import { clienteService } from "../../clientes/services/clienteService";
import { ventaService } from "../services/ventaService";
export function useVentas() {
  return useResource(
    useCallback(async (signal: AbortSignal) => {
      const [clientes, ventas] = await Promise.all([
        clienteService.listar(signal),
        ventaService.listar(signal),
      ]);
      return { clientes, ventas };
    }, []),
  );
}
