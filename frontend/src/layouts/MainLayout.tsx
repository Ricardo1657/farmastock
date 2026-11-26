import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router";
import {
  LayoutDashboard,
  Users,
  ReceiptText,
  BookOpen,
  Menu,
  Plus,
  RefreshCw,
} from "lucide-react";
import { Button } from "../components/ui/Button";
const links = [
  { to: "/", label: "Resumen", icon: LayoutDashboard },
  { to: "/clientes", label: "Clientes", icon: Users },
  { to: "/ventas", label: "Ventas", icon: ReceiptText },
  { to: "/acerca", label: "Guía de defensa", icon: BookOpen },
];
export default function MainLayout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const title =
    links.find((l) => l.to === location.pathname)?.label ||
    "Página no encontrada";
  return (
    <div className={`shell ${open ? "menu-open" : ""}`}>
      <a className="skip-link" href="#contenido">
        Ir al contenido
      </a>
      {open && (
        <button
          className="backdrop"
          aria-label="Cerrar menú"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className="sidebar">
        <div className="brand">
          <span>
            <Plus size={25} />
          </span>
          <div>
            <strong>
              farmastock<span>360</span>
            </strong>
            <small>CLIENTES Y VENTAS</small>
          </div>
        </div>
        <p className="nav-label">MI ESPACIO</p>
        <nav aria-label="Navegación principal">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <link.icon size={19} />
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-note">
          <span className="small-dot" />
          Versión para defensa
          <p>
            Un flujo pequeño.
            <br />
            Una relación clara.
          </p>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div>
            <Button
              variant="ghost"
              className="mobile-menu"
              onClick={() => setOpen(!open)}
              aria-label="Abrir menú"
            >
              <Menu size={19} />
            </Button>
            <span>Farmastock</span>
            <b>/</b>
            <strong>{title}</strong>
          </div>
          <div>
            <span className="scope-badge">
              Cliente <b>1:N</b> Venta
            </span>
            <Button
              variant="ghost"
              aria-label="Actualizar información"
              onClick={() =>
                window.dispatchEvent(new Event("farmastock:refresh"))
              }
            >
              <RefreshCw size={17} />
            </Button>
          </div>
        </header>
        <main id="contenido" className="content">
          <Outlet />
        </main>
        <footer>
          Farmastock360 <span>Versión académica reducida · 2 entidades</span>
        </footer>
      </div>
    </div>
  );
}
