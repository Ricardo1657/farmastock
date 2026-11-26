import { useState } from "react";
import { useSearchParams } from "react-router";
import { Plus } from "lucide-react";
import { useVentas } from "../hooks/useVentas";
import type { Venta } from "../models/Venta";
import { ventaService } from "../services/ventaService";
import { VentaForm } from "../components/VentaForm";
import { VentaTable, type VentaAction } from "../components/VentaTable";
import { useTableState } from "../../../hooks/useTableState";
import { PageHeading } from "../../../components/common/PageHeading";
import { Button } from "../../../components/ui/Button";
import { Input, Select } from "../../../components/ui/Field";
import { SearchInput } from "../../../components/ui/SearchInput";
import { Pagination } from "../../../components/ui/Pagination";
import { Modal } from "../../../components/ui/Modal";
import { Badge } from "../../../components/ui/Badge";
import {
  ErrorBanner,
  Loading,
  SuccessBanner,
} from "../../../components/ui/States";
import { matchesText } from "../../../utils/collections";
import { money, dateOnly } from "../../../utils/format";
import { errorMessage } from "../../../services/http/apiClient";
export default function VentasPage() {
  const resource = useVentas();
  const [params, setParams] = useSearchParams();
  const clienteId = params.get("clienteId") || "";
  const [estado, setEstado] = useState("");
  const [form, setForm] = useState<Venta | "nueva" | null>(null);
  const [detail, setDetail] = useState<Venta | null>(null);
  const [action, setAction] = useState<{
    venta: Venta;
    tipo: VentaAction;
  } | null>(null);
  const [motivo, setMotivo] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const clientes = resource.data?.clientes || [];
  const nombres = new Map(
    clientes.map((c) => [c.id, `${c.nombre} ${c.apellido}`]),
  );
  const table = useTableState(
    resource.data?.ventas || [],
    (v, q) =>
      matchesText(`${v.id} ${v.concepto} ${nombres.get(v.clienteId) || ""}`, q),
    (v) =>
      (!clienteId || v.clienteId === Number(clienteId)) &&
      (!estado || v.estado === estado),
  );
  async function load(id: number, edit: boolean) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const v = await ventaService.obtenerPorId(id);
      if (edit) setForm(v);
      else setDetail(v);
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }
  async function execute() {
    if (!action || busy) return;
    if (action.tipo === "anular" && motivo.trim().length < 3) {
      setError("Ingresa un motivo de al menos 3 caracteres.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (action.tipo === "eliminar")
        await ventaService.eliminar(action.venta.id);
      else if (action.tipo === "confirmar")
        await ventaService.confirmar(action.venta.id);
      else await ventaService.anular(action.venta.id, motivo.trim());
      setSuccess(
        action.tipo === "eliminar"
          ? "Borrador eliminado."
          : action.tipo === "confirmar"
            ? "Venta confirmada. Su historial queda protegido."
            : "Venta anulada. Se conserva el registro.",
      );
      setAction(null);
      resource.reload();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeading
        eyebrow="ENTIDAD HIJA · CLIENTE 1:N VENTA"
        title="Ventas"
        description="Asocia cada venta a un cliente y controla su estado."
      >
        <Button
          disabled={!resource.data}
          onClick={() => {
            setError("");
            setForm("nueva");
          }}
        >
          <Plus size={17} />
          Nueva venta
        </Button>
      </PageHeading>
      <SuccessBanner message={success} />
      {error && !action && <ErrorBanner message={error} />}
      <section className="panel">
        <div className="toolbar">
          <SearchInput
            value={table.search}
            onChange={table.setSearch}
            placeholder="Buscar concepto, venta o cliente…"
          />
          <Select
            label="Cliente"
            value={clienteId}
            onChange={(e) => {
              setParams(e.target.value ? { clienteId: e.target.value } : {});
              table.setPage(1);
            }}
          >
            <option value="">Todos los clientes</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre} {c.apellido}
              </option>
            ))}
          </Select>
          <Select
            label="Estado"
            value={estado}
            onChange={(e) => {
              setEstado(e.target.value);
              table.setPage(1);
            }}
          >
            <option value="">Todos los estados</option>
            <option value="BORRADOR">Borrador</option>
            <option value="CONFIRMADA">Confirmada</option>
            <option value="ANULADA">Anulada</option>
          </Select>
        </div>
        {resource.error ? (
          <ErrorBanner message={resource.error} retry={resource.reload} />
        ) : resource.loading ? (
          <Loading />
        ) : (
          <>
            <VentaTable
              ventas={table.items}
              clientes={clientes}
              busy={busy}
              onEdit={(id) => {
                void load(id, true);
              }}
              onDetail={(id) => {
                void load(id, false);
              }}
              onAction={(venta, tipo) => {
                setError("");
                setMotivo("");
                setAction({ venta, tipo });
              }}
            />
            <Pagination
              page={table.page}
              totalPages={table.totalPages}
              total={table.total}
              onChange={table.setPage}
            />
          </>
        )}
      </section>
      <p className="footnote">
        Borrador → Confirmada → Anulada. Solo los borradores admiten edición,
        cambio de cliente o eliminación.
      </p>
      {form && (
        <VentaForm
          venta={form === "nueva" ? undefined : form}
          clientes={clientes}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null);
            setSuccess("Venta guardada como borrador.");
            resource.reload();
          }}
        />
      )}
      {action && (
        <Modal
          title={`${action.tipo === "eliminar" ? "Eliminar" : action.tipo === "confirmar" ? "Confirmar" : "Anular"} venta V-${action.venta.id}`}
          busy={busy}
          onClose={() => setAction(null)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void execute();
            }}
            className="form-stack"
          >
            <p>
              {action.tipo === "confirmar"
                ? "La venta quedará protegida contra edición y eliminación."
                : action.tipo === "eliminar"
                  ? "Se eliminará este borrador. Las ventas confirmadas se conservan."
                  : "La venta se conservará con su motivo de anulación."}
            </p>
            {error && <ErrorBanner message={error} />}
            <div className="action-summary">
              <span>{nombres.get(action.venta.clienteId)}</span>
              <strong>{money(action.venta.total)}</strong>
            </div>
            {action.tipo === "anular" && (
              <Input
                label="Motivo de anulación"
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                minLength={3}
                maxLength={200}
                required
              />
            )}
            <div className="form-actions">
              <Button
                variant="secondary"
                disabled={busy}
                onClick={() => setAction(null)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                variant={action.tipo === "eliminar" ? "danger" : "primary"}
                loading={busy}
              >
                {action.tipo === "eliminar"
                  ? "Eliminar borrador"
                  : action.tipo === "confirmar"
                    ? "Confirmar venta"
                    : "Anular venta"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
      {detail && (
        <Modal
          title={`Venta V-${String(detail.id).padStart(4, "0")}`}
          onClose={() => setDetail(null)}
        >
          <div className="detail-card">
            <Badge
              tone={
                detail.estado === "CONFIRMADA"
                  ? "good"
                  : detail.estado === "BORRADOR"
                    ? "warning"
                    : "neutral"
              }
            >
              {detail.estado}
            </Badge>
            <h3>{detail.concepto}</h3>
            <strong className="detail-total">{money(detail.total)}</strong>
            <dl>
              <dt>Cliente</dt>
              <dd>{nombres.get(detail.clienteId)}</dd>
              <dt>Fecha</dt>
              <dd>{dateOnly(detail.fecha)}</dd>
              {detail.motivoAnulacion && (
                <>
                  <dt>Motivo de anulación</dt>
                  <dd>{detail.motivoAnulacion}</dd>
                </>
              )}
            </dl>
          </div>
          <Button variant="secondary" onClick={() => setDetail(null)}>
            Cerrar
          </Button>
        </Modal>
      )}
    </>
  );
}
