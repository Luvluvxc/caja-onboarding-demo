import { faSliders } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import {
  elegirResultado,
  guardarOpciones,
  leerOpciones,
  reiniciar,
  type ResultadoRevision,
} from '../api/solicitudApi'
import { Aviso } from '../componentes/Aviso'
import { Boton } from '../componentes/Boton'
import { Casilla } from '../componentes/Casilla'
import { Dialogo } from '../componentes/Dialogo'
import type { TipoPersona } from '../dominio/tipos'
import { useSolicitud } from '../estado/SolicitudContext'
import { llenarConEjemplos } from './ejemplos'

const RESULTADOS: [ResultadoRevision, string][] = [
  ['correcta', 'Todo sale bien'],
  ['vencida', 'La constancia está vencida'],
  ['borrosa', 'El DPI no se lee'],
  ['distinta', 'El nombre no coincide entre documentos'],
]

/** Solo existe en la demo: sustituye lo que decidiría el back. */
export function PanelDemo() {
  const [abierto, setAbierto] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="flex min-h-10 items-center gap-2 rounded-md border border-white px-3 text-sm font-bold hover:bg-white/10 focus-visible:outline-white"
      >
        <FontAwesomeIcon icon={faSliders} />
        <span>
          Opciones<span className="max-sm:sr-only"> de la demo</span>
        </span>
      </button>
      {abierto && <Contenido alCerrar={() => setAbierto(false)} />}
    </>
  )
}

function Contenido({ alCerrar }: { alCerrar: () => void }) {
  const { solicitud, actualizar } = useSolicitud()
  const navegar = useNavigate()
  const [opciones, setOpciones] = useState(leerOpciones)
  const [enCurso, setEnCurso] = useState<'' | 'llenar' | 'reiniciar'>('')
  const [error, setError] = useState('')

  const enviada = solicitud.fase !== 'conformacion'

  const elegir = async (resultado: ResultadoRevision) => {
    await actualizar(elegirResultado(resultado))
    setOpciones(leerOpciones())
  }

  const cambiarEnvio = (fallarEnvio: boolean) => {
    guardarOpciones({ fallarEnvio })
    setOpciones(leerOpciones())
  }

  const ejecutar = async (accion: 'llenar' | 'reiniciar', tipo: TipoPersona) => {
    setEnCurso(accion)
    setError('')
    try {
      await actualizar(accion === 'llenar' ? llenarConEjemplos(tipo) : reiniciar(tipo))
      void navegar('/documentos')
      alCerrar()
    } catch (causa) {
      setError((causa as Error).message)
      setEnCurso('')
    }
  }

  return (
    <Dialogo titulo="Opciones de la demo" alCerrar={alCerrar}>
      <div className="flex flex-col gap-6">
        <p className="text-gris-700">
          No es parte del producto. Sirve para mostrar casos que en el sistema real decide el back.
        </p>

        {enviada && (
          <Aviso modo="info" titulo="Esta solicitud ya se envió">
            <p>Para probar otro caso, llena los datos de ejemplo o empieza de cero.</p>
          </Aviso>
        )}

        <fieldset disabled={enviada || enCurso !== ''} className="disabled:text-gris-700">
          <legend className="mb-1 font-semibold">La próxima revisión de documentos</legend>
          <p className="text-sm text-gris-700">
            Se ve en Documentos, al tocar "Revisar documentación".
          </p>
          {RESULTADOS.map(([valor, texto]) => (
            <label key={valor} className="flex min-h-12 cursor-pointer items-center gap-3">
              <input
                type="radio"
                name="resultado"
                checked={opciones.resultado === valor}
                onChange={() => void elegir(valor)}
                className="size-5 accent-bosque-500"
              />
              {texto}
            </label>
          ))}
        </fieldset>

        <Casilla
          checked={opciones.fallarEnvio}
          disabled={enviada || enCurso !== ''}
          onChange={(evento) => cambiarEnvio(evento.target.checked)}
        >
          El próximo envío falla
          <span className="block text-sm text-gris-700">
            Se ve en Resumen, al tocar "Aceptar y enviar solicitud".
          </span>
        </Casilla>

        {error && <Aviso modo="error" titulo={error} />}

        <div className="flex flex-col gap-3">
          <Boton
            onClick={() => ejecutar('llenar', solicitud.tipoPersona)}
            cargando={enCurso === 'llenar'}
            disabled={enCurso !== ''}
          >
            Llenar con datos de ejemplo
          </Boton>
          <Boton
            visual="outlined"
            onClick={() => ejecutar('reiniciar', solicitud.tipoPersona)}
            disabled={enCurso !== ''}
          >
            Empezar de cero
          </Boton>
          <Boton
            visual="text"
            onClick={() =>
              ejecutar(
                'reiniciar',
                solicitud.tipoPersona === 'individual' ? 'juridica' : 'individual',
              )
            }
            disabled={enCurso !== ''}
          >
            Empezar como persona{' '}
            {solicitud.tipoPersona === 'individual' ? 'jurídica' : 'individual'}
          </Boton>
        </div>
      </div>
    </Dialogo>
  )
}
