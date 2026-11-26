import { afterEach, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { VentaForm } from "../features/ventas/components/VentaForm";
import { VentaTable } from "../features/ventas/components/VentaTable";
import { ventaService } from "../features/ventas/services/ventaService";
import { Pagination } from "../components/ui/Pagination";
const clientes = [
  {
    id: 3,
    nombre: "Ana",
    apellido: "Rojas",
    documento: "A1",
    telefono: "",
    email: "",
    activo: true,
  },
  {
    id: 4,
    nombre: "Carlos",
    apellido: "Méndez",
    documento: "B2",
    telefono: "",
    email: "",
    activo: true,
  },
];
afterEach(() => vi.restoreAllMocks());
it("muestra el nombre del cliente a partir de clienteId", () => {
  render(
    <VentaTable
      clientes={clientes}
      ventas={[
        {
          id: 1,
          clienteId: 3,
          concepto: "Prueba",
          total: 25.5,
          fecha: "2026-10-29",
          estado: "BORRADOR",
          motivoAnulacion: null,
        },
      ]}
      busy={false}
      onEdit={vi.fn()}
      onDetail={vi.fn()}
      onAction={vi.fn()}
    />,
  );
  expect(screen.getByText("Ana Rojas")).toBeInTheDocument();
});
it("el formulario convierte el selector y total a números al crear", async () => {
  const save = vi
    .spyOn(ventaService, "guardar")
    .mockResolvedValue({
      id: 1,
      clienteId: 3,
      concepto: "Insumos",
      total: 25.5,
      fecha: "2026-10-29",
      estado: "BORRADOR",
      motivoAnulacion: null,
    });
  const saved = vi.fn();
  render(<VentaForm clientes={clientes} onSaved={saved} onClose={vi.fn()} />);
  await userEvent.selectOptions(screen.getByLabelText(/^Cliente/), "3");
  await userEvent.type(screen.getByLabelText(/^Concepto/), "Insumos");
  await userEvent.type(screen.getByLabelText(/^Total/), "25.50");
  await userEvent.click(screen.getByRole("button", { name: "Guardar venta" }));
  expect(save).toHaveBeenCalledWith(
    { clienteId: 3, concepto: "Insumos", total: 25.5 },
    undefined,
  );
  expect(saved).toHaveBeenCalledOnce();
});
it("permite cambiar el padre en una venta borrador mediante PUT", async () => {
  const original = {
    id: 7,
    clienteId: 3,
    concepto: "Prueba",
    total: 20,
    fecha: "2026-10-29",
    estado: "BORRADOR" as const,
    motivoAnulacion: null,
  };
  const save = vi
    .spyOn(ventaService, "guardar")
    .mockResolvedValue({ ...original, clienteId: 4 });
  render(
    <VentaForm
      venta={original}
      clientes={clientes}
      onSaved={vi.fn()}
      onClose={vi.fn()}
    />,
  );
  await userEvent.selectOptions(screen.getByLabelText(/^Cliente/), "4");
  await userEvent.click(screen.getByRole("button", { name: "Guardar venta" }));
  expect(save).toHaveBeenCalledWith(
    expect.objectContaining({ clienteId: 4 }),
    7,
  );
});
it("deshabilita la página anterior y permite avanzar", async () => {
  const change = vi.fn();
  render(<Pagination page={1} totalPages={2} total={12} onChange={change} />);
  expect(
    screen.getByRole("button", { name: "Página anterior" }),
  ).toBeDisabled();
  await userEvent.click(
    screen.getByRole("button", { name: "Página siguiente" }),
  );
  expect(change).toHaveBeenCalledWith(2);
});
