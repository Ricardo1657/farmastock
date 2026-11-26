import { Link } from "react-router";
export default function NotFoundPage() {
  return (
    <section className="empty-state">
      <p className="eyebrow">404</p>
      <h1>Página no encontrada</h1>
      <p>Vuelve al resumen para continuar.</p>
      <Link to="/" className="btn btn--primary">
        Ir al inicio
      </Link>
    </section>
  );
}
