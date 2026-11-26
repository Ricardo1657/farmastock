import { Link } from "react-router";
import {
  Users,
  ReceiptText,
  Clock3,
  ArrowUpRight,
  CircleDollarSign,
  Plus,
} from "lucide-react";
import { useVentas } from "../features/ventas/hooks/useVentas";
import { PageHeading } from "../components/common/PageHeading";
import { DataTable } from "../components/ui/DataTable";
import { Badge } from "../components/ui/Badge";
import { Loading, ErrorBanner } from "../components/ui/States";
import { money, dateOnly } from "../utils/format";
export default function DashboardPage() {
  const resource = useVentas();
  const clientes = resource.data?.clientes || [];
  const ventas = resource.data?.ventas || [];
  const nombres = new Map(
    clientes.map((c) => [c.id, `${c.nombre} ${c.apellido}`]),
  );
  const confirmadas = ventas.filter((v) => v.estado === "CONFIRMADA");
  const total =
    confirmadas.reduce((sum, v) => sum + Math.round(v.total * 100), 0) / 100;
  if (resource.error)
    return <ErrorBanner message={resource.error} retry={resource.reload} />;
  return (
    <>
      <PageHeading
        eyebrow="VERSIÓN PARA DEFENSA"
        title="Un pequeño resumen, todo bajo control"
        description="Clientes y ventas. Dos entidades conectadas, de la interfaz a la base de datos."
      >
        <Link className="btn btn--primary" to="/ventas">
          <Plus size={17} />
          Registrar venta
        </Link>
      </PageHeading>
      {resource.loading ? (
        <Loading />
      ) : (
        <>
          <div className="metrics">
            <article>
              <span className="metric-icon">
                <Users size={20} />
              </span>
              <p>Clientes registrados</p>
              <strong>{clientes.length}</strong>
              <small>{clientes.filter((c) => c.activo).length} activos</small>
            </article>
            <article>
              <span className="metric-icon blue">
                <ReceiptText size={20} />
              </span>
              <p>Ventas registradas</p>
              <strong>{ventas.length}</strong>
              <small>{confirmadas.length} confirmadas</small>
            </article>
            <article>
              <span className="metric-icon amber">
                <Clock3 size={20} />
              </span>
              <p>Pendientes de confirmar</p>
              <strong>
                {ventas.filter((v) => v.estado === "BORRADOR").length}
              </strong>
              <small>Ventas en borrador</small>
            </article>
            <article>
              <span className="metric-icon">
                <CircleDollarSign size={20} />
              </span>
              <p>Total confirmado</p>
              <strong className="amount">{money(total)}</strong>
              <small>Excluye borradores y anuladas</small>
            </article>
          </div>
          <div className="overview-grid">
            <section className="panel">
              <header className="panel-heading">
                <div>
                  <h2>Últimas ventas</h2>
                  <p>El estado de tus operaciones recientes</p>
                </div>
                <Link to="/ventas">
                  Ver todas <ArrowUpRight size={16} />
                </Link>
              </header>
              <DataTable
                caption="Ventas recientes"
                rows={ventas.slice(0, 5)}
                rowKey={(v) => v.id}
                columns={[
                  {
                    label: "VENTA",
                    render: (v) => (
                      <strong>V-{String(v.id).padStart(4, "0")}</strong>
                    ),
                  },
                  { label: "CLIENTE", render: (v) => nombres.get(v.clienteId) },
                  { label: "FECHA", render: (v) => dateOnly(v.fecha) },
                  { label: "IMPORTE", render: (v) => money(v.total) },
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
                        {v.estado === "CONFIRMADA"
                          ? "Confirmada"
                          : v.estado === "BORRADOR"
                            ? "Borrador"
                            : "Anulada"}
                      </Badge>
                    ),
                  },
                ]}
              />
            </section>
            <aside className="relationship-card">
              <span className="eyebrow">EL CENTRO DEL MODELO</span>
              <h2>
                Una relación.
                <br />
                Muchas posibilidades.
              </h2>
              <div className="relation-diagram">
                <span>
                  <Users size={23} />
                  Cliente
                </span>
                <b>1 → N</b>
                <span>
                  <ReceiptText size={23} />
                  Venta
                </span>
              </div>
              <p>
                Cada venta pertenece a un cliente. Un cliente puede tener varias
                ventas.
              </p>
              <Link to="/acerca">
                Entender el recorrido <ArrowUpRight size={16} />
              </Link>
            </aside>
          </div>
          <div className="workflow-note">
            <span>01 · Registra un cliente</span>
            <b>→</b>
            <span>02 · Crea un borrador</span>
            <b>→</b>
            <span>03 · Confirma la venta</span>
          </div>
        </>
      )}
    </>
  );
}
