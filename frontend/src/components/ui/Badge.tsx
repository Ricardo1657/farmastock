import type { ReactNode } from "react";
export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "good" | "warning" | "danger" | "neutral" | "blue";
}) {
  return (
    <span className={`badge badge--${tone}`}>
      <i />
      {children}
    </span>
  );
}
export function StatusBadge({ active }: { active: boolean }) {
  return (
    <Badge tone={active ? "good" : "neutral"}>
      {active ? "Activo" : "Inactivo"}
    </Badge>
  );
}
