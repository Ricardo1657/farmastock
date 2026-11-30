import { useMemo } from 'react';
import { totalConfirmado } from '../domain/farmaRules';
import { useFarma } from '../state/FarmaContext';

/** Hook de presentación: no cambia el dominio ni consulta la red. */
export function useFarmaStats() {
  const { clientes, ventas } = useFarma();
  return useMemo(() => ({
    clientes: clientes.length,
    clientesActivos: clientes.filter(c => c.activo).length,
    ventas: ventas.length,
    borradores: ventas.filter(v => v.estado === 'BORRADOR').length,
    sinVentas: clientes.filter(c => !ventas.some(v => v.clienteId === c.id)).length,
    totalConfirmado: totalConfirmado(ventas),
  }), [clientes, ventas]);
}
