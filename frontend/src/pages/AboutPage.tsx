import { PageHeading } from "../components/common/PageHeading";
export default function AboutPage() {
  return (
    <>
      <PageHeading
        eyebrow="GUÍA DE DEFENSA"
        title="Sigue el recorrido de una venta"
        description="Identifica qué hace cada capa y demuestra el flujo con tus propios datos."
      />
      <section className="panel study">
        <h2>El flujo de extremo a extremo</h2>
        <p>
          Formulario React → ventaService → apiFetch → VentaController →
          VentaService → ClienteUseCase → repositorio y adaptador JPA →
          PostgreSQL → DTO → estado React → tabla.
        </p>
        <h2>Qué demostrar</h2>
        <ol>
          <li>Crea un cliente y localízalo por documento.</li>
          <li>Crea una venta seleccionando a ese cliente.</li>
          <li>Edita el borrador y cambia su cliente.</li>
          <li>Comprueba que un cliente con ventas no se puede eliminar.</li>
          <li>
            Confirma la venta y explica por qué ya no aparece Editar o Eliminar.
          </li>
          <li>Anula con motivo y comprueba que se conserva el registro.</li>
        </ol>
        <h2>Dos entidades, responsabilidades claras</h2>
        <p>
          Cliente y Venta son clases Java con atributos privados y constructores
          que validan reglas. Los records se reservan para DTO web. La relación
          JPA ManyToOne se queda en infraestructura; el dominio conserva
          clienteId.
        </p>
        <p className="info-note">
          Esta versión es una demostración académica reducida: no implementa
          inventario, productos, detalle de artículos, usuarios ni facturación
          fiscal.
        </p>
      </section>
    </>
  );
}
