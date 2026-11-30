// Un modelo describe la forma de los datos: no guarda registros reales.
// Son los mismos campos que usa el backend de FarmaStock (ClienteResponse / VentaResponse).

export type EstadoVenta = 'BORRADOR' | 'CONFIRMADA' | 'ANULADA';

export type Cliente = Readonly<{
  id: number;
  nombre: string;
  apellido: string;
  documento: string;
  telefono: string;
  email: string;
  activo: boolean;
}>;

/** Relación 1:N: cada venta guarda únicamente el id de su cliente (clienteId). */
export type Venta = Readonly<{
  id: number;
  clienteId: number;
  concepto: string;
  total: number;
  fecha: string; // AAAA-MM-DD, la asigna quien registra la venta
  estado: EstadoVenta;
  motivoAnulacion: string | null;
}>;

export type Seccion = 'clientes' | 'ventas';
