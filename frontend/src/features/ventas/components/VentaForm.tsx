import { useState, type FormEvent } from "react";
import type { Venta } from "../models/Venta";
import type { Cliente } from "../../clientes/models/Cliente";
import type { VentaFormData } from "../types/VentaFormData";
import { validarVenta } from "../utils/ventaValidation";
import { ventaService } from "../services/ventaService";
import { Modal } from "../../../components/ui/Modal";
import { Input, Select } from "../../../components/ui/Field";
import { Button } from "../../../components/ui/Button";
import { ErrorBanner } from "../../../components/ui/States";
import { ApiError, errorMessage } from "../../../services/http/apiClient";
export function VentaForm({
  venta,
  clientes,
  onSaved,
  onClose,
}: {
  venta?: Venta;
  clientes: Cliente[];
  onSaved: (v: Venta) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<VentaFormData>(
    venta
      ? {
          clienteId: String(venta.clienteId),
          concepto: venta.concepto,
          total: String(venta.total),
        }
      : { clienteId: "", concepto: "", total: "" },
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    const validation = validarVenta(form, clientes);
    setErrors(validation);
    if (Object.keys(validation).length) return;
    setSaving(true);
    setError("");
    try {
      onSaved(
        await ventaService.guardar(
          {
            clienteId: Number(form.clienteId),
            concepto: form.concepto.trim(),
            total: Number(form.total),
          },
          venta?.id,
        ),
      );
    } catch (reason) {
      setError(errorMessage(reason));
      if (reason instanceof ApiError) setErrors(reason.fieldErrors);
    } finally {
      setSaving(false);
    }
  }
  return (
    <Modal
      title={venta ? `Editar venta V-${venta.id}` : "Nueva venta"}
      onClose={onClose}
      busy={saving}
    >
      <form className="form-stack" onSubmit={submit} noValidate>
        {error && <ErrorBanner message={error} />}
        <Select
          label="Cliente"
          required
          value={form.clienteId}
          error={errors.clienteId}
          onChange={(e) => setForm({ ...form, clienteId: e.target.value })}
        >
          <option value="">Selecciona un cliente</option>
          {clientes
            .filter((c) => c.activo || c.id === venta?.clienteId)
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre} {c.apellido} · {c.documento}
                {!c.activo ? " (inactivo)" : ""}
              </option>
            ))}
        </Select>
        <Input
          label="Concepto de la venta"
          required
          maxLength={200}
          value={form.concepto}
          error={errors.concepto}
          onChange={(e) => setForm({ ...form, concepto: e.target.value })}
          placeholder="Descripción breve de la operación"
        />
        <Input
          label="Total (Bs)"
          required
          type="number"
          min="0.01"
          max="9999999999.99"
          step="0.01"
          value={form.total}
          error={errors.total}
          onChange={(e) => setForm({ ...form, total: e.target.value })}
        />
        <p className="info-note">
          Se guarda como borrador. Podrás editarlo, cambiar de cliente o
          eliminarlo antes de confirmar.
        </p>
        <div className="form-actions">
          <Button variant="secondary" disabled={saving} onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving}>
            Guardar venta
          </Button>
        </div>
      </form>
    </Modal>
  );
}
