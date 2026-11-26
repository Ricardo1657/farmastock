import type { ReactNode } from "react";
import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  PackageSearch,
} from "lucide-react";
import { Button } from "./Button";
export function ErrorBanner({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) {
  return (
    <div className="message message--error" role="alert">
      <AlertCircle size={20} />
      <span>{message}</span>
      {retry && (
        <Button variant="ghost" onClick={retry}>
          Reintentar
        </Button>
      )}
    </div>
  );
}
export function SuccessBanner({ message }: { message: string }) {
  return message ? (
    <div className="message message--success" role="status">
      <CheckCircle2 size={19} />
      <span>{message}</span>
    </div>
  ) : null;
}
export function Loading() {
  return (
    <div className="loading-state" role="status">
      <LoaderCircle size={25} className="spin" />
      <span>Cargando información…</span>
    </div>
  );
}
export function EmptyState({
  title = "Sin resultados",
  children,
}: {
  title?: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty-state" role="status">
      <PackageSearch size={32} />
      <h3>{title}</h3>
      <p>
        {children || "Prueba con otra búsqueda o registra el primer elemento."}
      </p>
    </div>
  );
}
