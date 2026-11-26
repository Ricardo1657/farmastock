import { describe, expect, it } from "vitest";
import { validarCliente } from "../features/clientes/utils/clienteValidation";
import { validarVenta } from "../features/ventas/utils/ventaValidation";
import { matchesText, paginate } from "../utils/collections";
const clientes = [
  {
    id: 1,
    nombre: "Ana",
    apellido: "Rojas",
    documento: "A1",
    telefono: "",
    email: "",
    activo: true,
  },
  {
    id: 2,
    nombre: "Luis",
    apellido: "Paz",
    documento: "B2",
    telefono: "",
    email: "",
    activo: false,
  },
];
describe("validaciones y búsqueda", () => {
  it("exige los datos del cliente y valida un email opcional", () => {
    expect(
      validarCliente({
        nombre: " ",
        apellido: "",
        documento: "",
        telefono: "",
        email: "incorrecto",
        activo: true,
      }),
    ).toMatchObject({
      nombre: expect.any(String),
      apellido: expect.any(String),
      documento: expect.any(String),
      email: expect.any(String),
    });
  });
  it("rechaza un cliente inactivo y un total con decimales excesivos", () => {
    expect(
      validarVenta(
        { clienteId: "2", concepto: "Prueba", total: "1.234" },
        clientes,
      ),
    ).toMatchObject({
      clienteId: expect.any(String),
      total: expect.any(String),
    });
  });
  it("acepta una venta válida", () => {
    expect(
      validarVenta(
        { clienteId: "1", concepto: "Prueba", total: "25.50" },
        clientes,
      ),
    ).toEqual({});
  });
  it("filtra antes de paginar y ajusta el límite de página", () => {
    const result = paginate(
      ["José", "Ana", "Jóse B"].filter((v) => matchesText(v, "JOSE")),
      8,
      1,
    );
    expect(result.page).toBe(2);
    expect(result.items).toEqual(["Jóse B"]);
  });
});
