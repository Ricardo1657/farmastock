import { useState } from "react";
import { Plus } from "lucide-react";
import { useClientes } from "../hooks/useClientes";
import { useTableState } from "../../../hooks/useTableState";
import { clienteService } from "../services/clienteService";
import type { Cliente } from "../models/Cliente";
import { ClienteForm } from "../components/ClienteForm";
import { ClienteTable } from "../components/ClienteTable";
import { PageHeading } from "../../../components/common/PageHeading";
import { Button } from "../../../components/ui/Button";
import { Select } from "../../../components/ui/Field";
import { SearchInput } from "../../../components/ui/SearchInput";
import { Pagination } from "../../../components/ui/Pagination";
import { Modal } from "../../../components/ui/Modal";
import {
  ErrorBanner,
  Loading,
  SuccessBanner,
} from "../../../components/ui/States";
import { matchesText } from "../../../utils/collections";
import { errorMessage } from "../../../services/http/apiClient";
export default function ClientesPage() {
  const resource = useClientes();
  const [estado, setEstado] = useState("");
  const [form, setForm] = useState<Cliente | "nuevo" | null>(null);
  const [removing, setRemoving] = useState<Cliente | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const table = useTableState(
    resource.data || [],
    (c, q) =>
      matchesText(`${c.nombre} ${c.apellido} ${c.documento} ${c.email}`, q),
    (c) => !estado || String(c.activo) === estado,
  );
  async function edit(id: number) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      setForm(await clienteService.obtenerPorId(id));
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!removing || busy) return;
    setBusy(true);
    setError("");
    try {
      await clienteService.eliminar(removing.id);
      setRemoving(null);
      setSuccess("Cliente eliminado correctamente.");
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
        eyebrow="ENTIDAD PADRE"
        title="Clientes"
        description="Registra a tus clientes y consulta sus ventas asociadas."
      >
        <Button
          onClick={() => {
            setError("");
            setForm("nuevo");
          }}
        >
          <Plus size={17} />
          Nuevo cliente
        </Button>
      </PageHeading>
      <SuccessBanner message={success} />
      {error && !removing && <ErrorBanner message={error} />}
      <section className="panel">
        <div className="toolbar">
          <SearchInput
            value={table.search}
            onChange={table.setSearch}
            placeholder="Buscar nombre, documento o email…"
          />
          <Select
            label="Estado"
            value={estado}
            onChange={(e) => {
              setEstado(e.target.value);
              table.setPage(1);
            }}
          >
            <option value="">Todos los clientes</option>
            <option value="true">Activos</option>
            <option value="false">Inactivos</option>
          </Select>
        </div>
        {resource.error ? (
          <ErrorBanner message={resource.error} retry={resource.reload} />
        ) : resource.loading ? (
          <Loading />
        ) : (
          <>
            <ClienteTable
              clientes={table.items}
              busy={busy}
              onEdit={(id) => {
                void edit(id);
              }}
              onDelete={(c) => {
                setError("");
                setRemoving(c);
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
        Un cliente con ventas asociadas puede inactivarse, pero no eliminarse.
      </p>
      {form && (
        <ClienteForm
          cliente={form === "nuevo" ? undefined : form}
          onClose={() => setForm(null)}
          onSaved={(c) => {
            setForm(null);
            setSuccess(`${c.nombre} ${c.apellido}: datos guardados.`);
            resource.reload();
          }}
        />
      )}
      {removing && (
        <Modal
          title="Eliminar cliente"
          onClose={() => setRemoving(null)}
          busy={busy}
        >
          <p>
            ¿Eliminar a{" "}
            <strong>
              {removing.nombre} {removing.apellido}
            </strong>
            ? La operación se rechazará si tiene ventas asociadas.
          </p>
          {error && <ErrorBanner message={error} />}
          <div className="form-actions">
            <Button
              variant="secondary"
              disabled={busy}
              onClick={() => setRemoving(null)}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              loading={busy}
              onClick={() => {
                void remove();
              }}
            >
              Eliminar cliente
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
