export interface Venta {
  id: number;
  clienteId: number;
  concepto: string;
  total: number;
  fecha: string;
  estado: "BORRADOR" | "CONFIRMADA" | "ANULADA";
  motivoAnulacion: string | null;
}
