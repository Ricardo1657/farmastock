/** Bs 35.50 — siempre dos decimales, igual que el backend (scale 2). */
export function formatBs(monto: number): string {
  return `Bs ${monto.toFixed(2)}`;
}

/** Fecha de hoy en Bolivia (UTC-4, sin horario de verano) como AAAA-MM-DD. */
export function fechaHoyLaPaz(ahora: Date = new Date()): string {
  return new Date(ahora.getTime() - 4 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** 2026-11-28 -> 28/11/2026 */
export function formatFecha(iso: string): string {
  const [a, m, d] = iso.split('-');
  return a && m && d ? `${d}/${m}/${a}` : iso;
}
