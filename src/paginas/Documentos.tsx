import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowLeft,
  faArrowRight,
  faBuilding,
  faCheck,
  faUser,
} from '@fortawesome/free-solid-svg-icons'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { revisarDocumentos } from '../api/solicitudApi'
import { Aviso } from '../componentes/Aviso'
import { Boton, EnlaceBoton } from '../componentes/Boton'
import { BarraAcciones, Marco, Tarjeta } from '../componentes/Marco'
import { TAMANO_MAXIMO_MB, requisitosPara } from '../dominio/configuracion'
import { avanceDocumentos } from '../dominio/documentos'
import { useSolicitud } from '../estado/SolicitudContext'
import { useVolverAlResumen } from '../estado/useVolverAlResumen'
import { FilaDocumento } from './FilaDocumento'

const REGLAS = [
  'Formato JPG o PDF.',
  `Hasta ${TAMANO_MAXIMO_MB} MB por archivo.`,
  'Vigentes y que se puedan leer.',
  'Con 1 año (365 días) de antigüedad cuando aplique.',
]

export function Documentos() {
  const { solicitud, actualizar } = useSolicitud()
  const navegar = useNavigate()
  const volver = useVolverAlResumen()
  const [revisando, setRevisando] = useState(false)
  const [error, setError] = useState('')

  const avance = avanceDocumentos(solicitud)
  const { porcentaje } = avance
  const individual = solicitud.tipoPersona === 'individual'

  const revisar = async () => {
    setRevisando(true)
    setError('')
    try {
      await actualizar(revisarDocumentos())
    } catch (causa) {
      setError((causa as Error).message)
    } finally {
      setRevisando(false)
    }
  }

  const irA = (id: string) => {
    const fila = document.getElementById(`documento-${id}`)
    fila?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    fila?.focus({ preventScroll: true })
  }

  return (
    <Marco
      paso={3}
      titulo="Documentos"
      descripcion="Sube los documentos de tu negocio. Puedes usar la cámara de tu teléfono."
    >
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <p>
            Los documentos marcados con{' '}
            <span className="font-bold text-rojo-700">*</span>{' '}
            son obligatorios.
            <span className="lg:hidden">
              {' '}
              Usa JPG o PDF de hasta {TAMANO_MAXIMO_MB} MB, vigentes y que se puedan leer.
            </span>
          </p>
          <ul className="flex flex-col gap-4">
            {requisitosPara(solicitud.tipoPersona).map((requisito) => (
              <FilaDocumento key={requisito.id} requisito={requisito} revisando={revisando} />
            ))}
          </ul>
        </div>

        <aside className="flex flex-col gap-4">
          <Tarjeta>
            <h2 className="mb-3 text-lg font-bold">Tipo de persona</h2>
            <p className="flex items-center gap-3 rounded-md bg-siembras-100 px-4 py-3 font-semibold text-bosque-500">
              <FontAwesomeIcon icon={individual ? faUser : faBuilding} />
              {individual ? 'Persona individual' : 'Persona jurídica'}
            </p>
          </Tarjeta>
          <Tarjeta>
            <h2 className="mb-3 text-lg font-bold">Cómo deben ser</h2>
            <ul className="flex flex-col gap-3">
              {REGLAS.map((regla) => (
                <li key={regla} className="flex gap-3">
                  <FontAwesomeIcon icon={faCheck} className="mt-1 text-siembras-600" />
                  {regla}
                </li>
              ))}
            </ul>
          </Tarjeta>
          <div className="hidden lg:block">
            <Aviso modo="info" titulo='Qué hace "Revisar documentación"'>
              <p>
                Comprueba que tus documentos estén vigentes y que los datos coincidan entre ellos:
                representante legal, nombre del comercio y NIT.
              </p>
            </Aviso>
          </div>
        </aside>
      </div>

      <Tarjeta aria-labelledby="avance-documentos">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="avance-documentos" className="text-lg font-bold">
            {avance.aprobado
              ? 'Documentación validada'
              : avance.pendientes.length === 0 && avance.observados.length === 0
                ? 'Documentación lista para revisión'
                : 'Avance de tu documentación'}
          </h2>
          <p className="font-bold whitespace-nowrap">{porcentaje}%</p>
        </div>
        <div
          role="progressbar"
          aria-labelledby="avance-documentos"
          aria-valuenow={porcentaje}
          aria-valuemin={0}
          aria-valuemax={100}
          className="my-3 h-2 overflow-hidden rounded-full bg-gris-200"
        >
          <div
            className="h-full rounded-full bg-siembras-600 transition-[width] duration-500"
            style={{ width: `${porcentaje}%` }}
          />
        </div>
        <p className="text-gris-700">
          {avance.cargados} de {avance.total} obligatorios cargados, {avance.validados} validados
          {avance.observados.length > 0 && `, ${avance.observados.length} por reemplazar`}.
        </p>
        {avance.pendientes.length > 0 && (
          <p className="mt-2">
            Te falta:{' '}
            {avance.pendientes.map((requisito, i) => (
              <span key={requisito.id}>
                {i > 0 && ', '}
                <button
                  type="button"
                  className="text-left font-semibold text-bosque-500 underline"
                  onClick={() => irA(requisito.id)}
                >
                  {requisito.titulo}
                </button>
              </span>
            ))}
            .
          </p>
        )}
      </Tarjeta>

      {avance.observados.length > 0 && (
        <Aviso modo="error" titulo="Hay documentos que debes reemplazar">
          <ul className="flex flex-col gap-1">
            {avance.observados.map((requisito) => (
              <li key={requisito.id}>
                <button
                  type="button"
                  className="text-left font-semibold underline"
                  onClick={() => irA(requisito.id)}
                >
                  {requisito.titulo}
                </button>
              </li>
            ))}
          </ul>
        </Aviso>
      )}
      {avance.aprobado && (
        <Aviso modo="exito" titulo="Tus documentos fueron cargados y validados correctamente." />
      )}
      {error && <Aviso modo="error" titulo={error} />}

      <BarraAcciones
        izquierda={
          !volver && (
            <EnlaceBoton to="/datos-negocio" icono={faArrowLeft}>
              Atrás
            </EnlaceBoton>
          )
        }
      >
        {avance.aprobado ? (
          <Boton
            iconoDerecho={faArrowRight}
            onClick={() => navegar(volver ? '/resumen' : '/referencias')}
          >
            {volver ? 'Volver al resumen' : 'Continuar'}
          </Boton>
        ) : (
          <div className="flex flex-col gap-2 sm:items-end">
            <Boton
              onClick={revisar}
              cargando={revisando}
              disabled={!avance.puedeRevisar}
              aria-describedby={avance.puedeRevisar ? undefined : 'motivo-revisar'}
            >
              {revisando ? 'Revisando documentación' : 'Revisar documentación'}
            </Boton>
            {!avance.puedeRevisar && (
              <p id="motivo-revisar" className="text-sm text-gris-700">
                {avance.observados.length > 0
                  ? 'Reemplaza los documentos señalados para revisar otra vez.'
                  : 'Se activa cuando subas todos los obligatorios.'}
              </p>
            )}
          </div>
        )}
      </BarraAcciones>
      {volver && !avance.aprobado && (
        <EnlaceBoton to="/resumen" icono={faArrowLeft} className="sm:self-start">
          Volver al resumen
        </EnlaceBoton>
      )}
    </Marco>
  )
}
