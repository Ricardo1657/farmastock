import { Link } from 'expo-router';
import { Pressable } from 'react-native';
import type { Venta } from '../models/farma';
import { VentaCard } from './VentaCard';

type Props = { venta: Venta; nombreCliente: string };

/** Tarjeta de venta LOCAL que navega a su detalle /ventas/[id]. */
export function VentaNavegable({ venta, nombreCliente }: Props) {
  return (
    <Link href={{ pathname: '/ventas/[id]', params: { id: String(venta.id) } }} asChild>
      <Pressable accessibilityRole="link" accessibilityLabel={`Ver detalle de la venta ${venta.id}`}>
        <VentaCard venta={venta} nombreCliente={nombreCliente} />
      </Pressable>
    </Link>
  );
}
