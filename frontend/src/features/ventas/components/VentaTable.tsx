import { Pencil, Trash2, Check, RotateCcw, Eye } from "lucide-react";
import type { Cliente } from "../../clientes/models/Cliente";
import type { Venta } from "../models/Venta";
import { DataTable } from "../../../components/ui/DataTable";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { money, dateOnly } from "../../../utils/format";
export type VentaAction = "eliminar" | "confirmar" | "anular";
export function VentaTable({
  ventas,
  clientes,
  busy,
  onEdit,
  onDetail,
  onAction,
}: {
  ventas: Venta[];
  clientes: Cliente[];
  busy: boolean;
  onEdit: (id: number) => void;
  onDetail: (id: number) => void;
  onAction: (v: Venta, a: VentaAction) => void;
}) {
  const map = new Map(clientes.map((c) => [c.id, `${c.nombre} ${c.apellido}`]));
  return (
    <DataTable
      caption="Ventas por cliente"
      rows={ventas}
      rowKey={(v) => v.id}
      columns={[
        {
          label: "VENTA",
          render: (v) => (
            <div className="two-lines">
              <strong>V-{String(v.id).padStart(4, "0")}</strong>
              <small>{dateOnly(v.fecha)}</small>
            </div>
          ),
        },
        {
          label: "CLIENTE",
          render: (v) => map.get(v.clienteId) || `Cliente #${v.clienteId}`,
        },
        {
          label: "CONCEPTO",
          render: (v) => <span className="cell-description">{v.concepto}</span>,
        },
        { label: "TOTAL", render: (v) => <strong>{money(v.total)}</strong> },
        {
          label: "ESTADO",
          render: (v) => (
            <Badge
              tone={
                v.estado === "CONFIRMADA"
                  ? "good"
                  : v.estado === "BORRADOR"
                    ? "warning"
                    : "neutral"
              }
            >
              {v.estado === "BORRADOR"
                ? "Borrador"
                : v.estado === "CONFIRMADA"
                  ? "Confirmada"
                  : "Anulada"}
            </Badge>
          ),
        },
        {
          label: "ACCIONES",
          render: (v) => (
            <div className="row-actions">
              <Button
                variant="ghost"
                disabled={busy}
                aria-label={`Ver venta ${v.id}`}
                onClick={() => onDetail(v.id)}
              >
                <Eye size={16} />
              </Button>
              {v.estado === "BORRADOR" ? (
                <>
                  <Button
                    variant="ghost"
                    disabled={busy}
                    aria-label={`Editar venta ${v.id}`}
                    onClick={() => onEdit(v.id)}
                  >
                    <Pencil size={16} />
                  </Button>
                  <Button
                    variant="ghost"
                    disabled={busy}
                    aria-label={`Confirmar venta ${v.id}`}
                    onClick={() => onAction(v, "confirmar")}
                  >
                    <Check size={17} />
                  </Button>
                  <Button
                    variant="ghost"
                    disabled={busy}
                    aria-label={`Eliminar venta ${v.id}`}
                    onClick={() => onAction(v, "eliminar")}
                  >
                    <Trash2 size={16} />
                  </Button>
                </>
              ) : (
                v.estado === "CONFIRMADA" && (
                  <Button
                    variant="ghost"
                    disabled={busy}
                    aria-label={`Anular venta ${v.id}`}
                    onClick={() => onAction(v, "anular")}
                  >
                    <RotateCcw size={16} />
                  </Button>
                )
              )}
            </div>
          ),
        },
      ]}
    />
  );
}
