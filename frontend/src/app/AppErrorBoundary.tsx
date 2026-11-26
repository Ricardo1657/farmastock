import { Component, type ReactNode } from "react";
export class AppErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main className="fatal-error" role="alert">
        <h1>No pudimos mostrar esta pantalla.</h1>
        <p>Recarga la aplicación para volver a intentarlo.</p>
        <button onClick={() => window.location.reload()}>Recargar</button>
      </main>
    ) : (
      this.props.children
    );
  }
}
