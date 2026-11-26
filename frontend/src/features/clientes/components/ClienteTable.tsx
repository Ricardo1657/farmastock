import { Link } from "react-router";
import { Pencil, Trash2 } from "lucide-react";
import type { Cliente } from "../models/Cliente";
import { DataTable } from "../../../components/ui/DataTable";
import { StatusBadge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
export function ClienteTable({
  clientes,
  onEdit,
  onDelete,
  busy,
}: {
  clientes: Cliente[];
  onEdit: (id: number) => void;
  onDelete: (c: Cliente) => void;
  busy: boolean;
}) {
  return (
    <DataTable
      caption="Clientes registrados"
      rows={clientes}
      rowKey={(c) => c.id}
      columns={[
        {
          label: "CLIENTE",
          render: (c) => (
            <div className="name-cell">
              <span className="avatar">
                {c.nombre.charAt(0)}
                {c.apellido.charAt(0)}
              </span>
              <div>
                <strong>
                  {c.nombre} {c.apellido}
                </strong>
                <small>Cliente #{c.id}</small>
              </div>
            </div>
          ),
        },
        { label: "DOCUMENTO", render: (c) => c.documento },
        {
          label: "CONTACTO",
          render: (c) => (
            <div className="two-lines">
              <span>{c.email || "Sin email"}</span>
              <small>{c.telefono || "Sin teléfono"}</small>
            </div>
          ),
        },
        { label: "ESTADO", render: (c) => <StatusBadge active={c.activo} /> },
        {
          label: "ACCIONES",
          render: (c) => (
            <div className="row-actions">
              <Link className="text-link" to={`/ventas?clienteId=${c.id}`}>
                Ver ventas
              </Link>
              <Button
                variant="ghost"
                disabled={busy}
                aria-label={`Editar ${c.nombre} ${c.apellido}`}
                onClick={() => onEdit(c.id)}
              >
                <Pencil size={16} />
              </Button>
              <Button
                variant="ghost"
                disabled={busy}
                aria-label={`Eliminar ${c.nombre} ${c.apellido}`}
                onClick={() => onDelete(c)}
              >
                <Trash2 size={16} />
              </Button>
            </div>
          ),
        },
      ]}
    />
  );
}
