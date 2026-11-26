import { Route, Routes } from "react-router";
import MainLayout from "../layouts/MainLayout";
import DashboardPage from "../pages/DashboardPage";
import AboutPage from "../pages/AboutPage";
import NotFoundPage from "../pages/NotFoundPage";
import ClientesPage from "../features/clientes/pages/ClientesPage";
import VentasPage from "../features/ventas/pages/VentasPage";
export default function AppRouter() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="clientes" element={<ClientesPage />} />
        <Route path="ventas" element={<VentasPage />} />
        <Route path="acerca" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
