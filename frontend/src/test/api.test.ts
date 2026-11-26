import { afterEach, expect, it, vi } from "vitest";
import { apiFetch } from "../services/http/apiClient";
afterEach(() => vi.unstubAllGlobals());
it("maneja DELETE 204 sin intentar leer JSON", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(new Response(null, { status: 204 })),
  );
  await expect(
    apiFetch("/clientes/1", { method: "DELETE" }),
  ).resolves.toBeUndefined();
});
it("conserva un conflicto 409 y su mensaje", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue(
        Response.json(
          { message: "El cliente tiene ventas asociadas" },
          { status: 409 },
        ),
      ),
  );
  await expect(
    apiFetch("/clientes/1", { method: "DELETE" }),
  ).rejects.toMatchObject({
    status: 409,
    message: "El cliente tiene ventas asociadas",
  });
});
it("muestra un mensaje comprensible cuando no hay conexión", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
  );
  await expect(apiFetch("/clientes")).rejects.toMatchObject({
    status: 0,
    message: expect.stringContaining("backend"),
  });
});
