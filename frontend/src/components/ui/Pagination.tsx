import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./Button";
export function Pagination({
  page,
  totalPages,
  total,
  size = 10,
  onChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  size?: number;
  onChange: (page: number) => void;
}) {
  return (
    <nav className="pagination" aria-label="Paginación">
      <span>
        {total
          ? `${(page - 1) * size + 1}–${Math.min(page * size, total)} de ${total} registros`
          : "0 registros"}
      </span>
      <div>
        <Button
          variant="ghost"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          aria-label="Página anterior"
        >
          <ChevronLeft size={16} />
        </Button>
        <span>
          Página <strong>{page}</strong> de {totalPages}
        </span>
        <Button
          variant="ghost"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
          aria-label="Página siguiente"
        >
          <ChevronRight size={16} />
        </Button>
      </div>
    </nav>
  );
}
