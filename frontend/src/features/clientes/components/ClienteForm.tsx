import { useState, type FormEvent } from "react";
import type { Cliente } from "../models/Cliente";
import type { ClienteFormData } from "../types/ClienteFormData";
import { validarCliente } from "../utils/clienteValidation";
import { clienteService } from "../services/clienteService";
import { Modal } from "../../../components/ui/Modal";
import { Input } from "../../../components/ui/Field";
import { Button } from "../../../components/ui/Button";
import { ErrorBanner } from "../../../components/ui/States";
import { ApiError, errorMessage } from "../../../services/http/apiClient";
export function ClienteForm({
  cliente,
  onSaved,
  onClose,
}: {
  cliente?: Cliente;
  onSaved: (c: Cliente) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<ClienteFormData>(
    cliente || {
      nombre: "",
      apellido: "",
      documento: "",
      telefono: "",
      email: "",
      activo: true,
    },
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  function change<K extends keyof ClienteFormData>(
    key: K,
    value: ClienteFormData[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    const validation = validarCliente(form);
    setErrors(validation);
    if (Object.keys(validation).length) return;
    setSaving(true);
    setError("");
    try {
      const { nombre, apellido, documento, telefono, email, activo } = form;
      onSaved(
        await clienteService.guardar(
          {
            nombre: nombre.trim(),
            apellido: apellido.trim(),
            documento: documento.trim(),
            telefono: telefono.trim(),
            email: email.trim(),
            activo,
          },
          cliente?.id,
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
      title={cliente ? "Editar cliente" : "Nuevo cliente"}
      onClose={onClose}
      busy={saving}
    >
      <form className="form-stack" onSubmit={submit} noValidate>
        {error && <ErrorBanner message={error} />}
        <div className="form-grid">
          <Input
            label="Nombre"
            required
            maxLength={80}
            value={form.nombre}
            error={errors.nombre}
            onChange={(e) => change("nombre", e.target.value)}
          />
          <Input
            label="Apellido"
            required
            maxLength={80}
            value={form.apellido}
            error={errors.apellido}
            onChange={(e) => change("apellido", e.target.value)}
          />
        </div>
        <Input
          label="Documento"
          required
          maxLength={30}
          value={form.documento}
          error={errors.documento}
          onChange={(e) => change("documento", e.target.value)}
          placeholder="Ej. CI-123456"
        />
        <div className="form-grid">
          <Input
            label="Teléfono"
            maxLength={30}
            value={form.telefono}
            onChange={(e) => change("telefono", e.target.value)}
          />
          <Input
            label="Email"
            type="email"
            maxLength={120}
            value={form.email}
            error={errors.email}
            onChange={(e) => change("email", e.target.value)}
          />
        </div>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={form.activo}
            onChange={(e) => change("activo", e.target.checked)}
          />
          Cliente activo
        </label>
        <div className="form-actions">
          <Button variant="secondary" disabled={saving} onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving}>
            Guardar cliente
          </Button>
        </div>
      </form>
    </Modal>
  );
}
