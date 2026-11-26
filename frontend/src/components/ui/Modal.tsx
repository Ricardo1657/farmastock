import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "./Button";
export function Modal({
  title,
  children,
  onClose,
  busy = false,
  wide = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  busy?: boolean;
  wide?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className={`modal ${wide ? "modal--wide" : ""}`}
      aria-labelledby={id}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <header className="modal-header">
        <div>
          <p className="eyebrow">Farmastock360</p>
          <h2 id={id}>{title}</h2>
        </div>
        <Button
          variant="ghost"
          disabled={busy}
          onClick={onClose}
          aria-label="Cerrar diálogo"
        >
          <X size={20} />
        </Button>
      </header>
      <div className="modal-body">{children}</div>
    </dialog>
  );
}
