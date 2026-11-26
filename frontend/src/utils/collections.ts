export function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}
export function matchesText(text: string, search: string) {
  return normalize(text).includes(normalize(search));
}
export function paginate<T>(rows: T[], requested: number, size: number) {
  const pageSize = Math.max(1, size);
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const page = Math.min(totalPages, Math.max(1, requested));
  return {
    items: rows.slice((page - 1) * pageSize, page * pageSize),
    page,
    totalPages,
    total: rows.length,
  };
}
