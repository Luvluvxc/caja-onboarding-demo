import { faArrowLeft, faArrowRight } from '@fortawesome/free-solid-svg-icons'
import { useNavigate } from 'react-router'
import { Aviso } from '../componentes/Aviso'
import { Boton, EnlaceBoton } from '../componentes/Boton'
import { BarraAcciones, Marco, Tarjeta } from '../componentes/Marco'
import { formatoTelefono } from '../dominio/referencias'
import { useSolicitud } from '../estado/SolicitudContext'
import { useVolverAlResumen } from '../estado/useVolverAlResumen'

/**
 * Los pasos 1 y 2 no son parte de esta demo (HU 003 y 005). Se muestran sus datos
 * para que "Atrás" y "Corregir" tengan a dónde llegar.
 */
export function PasoAnterior({ paso }: { paso: 1 | 2 }) {
  const { solicitud } = useSolicitud()
  const navegar = useNavigate()
  const volver = useVolverAlResumen()
  const { representante, negocio } = solicitud

  const datos =
    paso === 1
      ? [
          ['Nombre completo', representante.nombre],
          ['DPI', representante.dpi],
          ['Teléfono', formatoTelefono(representante.telefono)],
          ['Correo', representante.correo],
        ]
      : [
          ['Nombre del negocio', negocio.nombre],
          ['NIT', negocio.nit],
          ['Dirección', negocio.direccion],
          ['Municipio', negocio.municipio],
          ['Actividad', negocio.actividad],
        ]

  return (
    <Marco
      paso={paso}
      titulo={paso === 1 ? 'Datos personales' : 'Datos del negocio'}
      descripcion="Este paso no es parte de la demo."
    >
      <Aviso modo="info" titulo="Aquí irá el formulario de este paso">
        <p>Por ahora mostramos los datos de ejemplo que usa el resumen.</p>
      </Aviso>
      <Tarjeta>
        <dl className="grid gap-4 sm:grid-cols-2">
          {datos.map(([nombre, valor]) => (
            <div key={nombre}>
              <dt className="text-sm text-gris-700">{nombre}</dt>
              <dd className="font-semibold">{valor}</dd>
            </div>
          ))}
        </dl>
      </Tarjeta>
      <BarraAcciones
        izquierda={
          paso === 2 &&
          !volver && (
            <EnlaceBoton to="/datos-personales" icono={faArrowLeft}>
              Atrás
            </EnlaceBoton>
          )
        }
      >
        <Boton
          iconoDerecho={faArrowRight}
          onClick={() =>
            navegar(volver ? '/resumen' : paso === 1 ? '/datos-negocio' : '/documentos')
          }
        >
          {volver ? 'Volver al resumen' : 'Continuar'}
        </Boton>
      </BarraAcciones>
    </Marco>
  )
}
