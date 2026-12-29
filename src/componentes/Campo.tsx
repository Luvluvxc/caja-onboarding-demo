import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faChevronDown } from '@fortawesome/free-solid-svg-icons'
import { useId } from 'react'
import type { ComponentProps, ReactNode } from 'react'
import { GlifoEstado } from './GlifoEstado'

/** Input/Molecule/Input del kit: etiqueta visible siempre, borde 1 px, foco 2 px y ayuda debajo. */
const CONTROL =
  'w-full rounded-md border bg-white px-4 py-3 text-base leading-6 text-bosque-900 placeholder:text-gris-600 focus:border-bosque-500 focus:shadow-[0_4px_2px_#00000029] focus:outline-2 focus:-outline-offset-2 focus:outline-bosque-500'

interface Comun {
  etiqueta: string
  ayuda?: string
  error?: string
}

function Marco({
  id,
  etiqueta,
  ayuda,
  error,
  children,
}: Comun & { id: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="leading-6 font-semibold">
        {etiqueta}
      </label>
      {children}
      {(error || ayuda) && (
        <p id={`${id}-ayuda`} className={error ? 'text-rojo-700' : 'text-gris-600'}>
          {error ?? ayuda}
        </p>
      )}
    </div>
  )
}

const accesible = (id: string, { ayuda, error }: Comun) => ({
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error || ayuda ? `${id}-ayuda` : undefined,
})

export function Campo({ etiqueta, ayuda, error, ...resto }: Comun & ComponentProps<'input'>) {
  const id = useId()
  const comun = { etiqueta, ayuda, error }
  return (
    <Marco id={id} {...comun}>
      <div className="relative">
        <input
          id={id}
          className={`${CONTROL} ${error ? 'border-rojo-700 pr-12' : 'border-gris-600'}`}
          {...accesible(id, comun)}
          {...resto}
        />
        {error && (
          <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center">
            <GlifoEstado modo="error" />
          </span>
        )}
      </div>
    </Marco>
  )
}

export function Selector({
  etiqueta,
  ayuda,
  error,
  opciones,
  ...resto
}: Comun & ComponentProps<'select'> & { opciones: string[] }) {
  const id = useId()
  const comun = { etiqueta, ayuda, error }
  return (
    <Marco id={id} {...comun}>
      <div className="relative">
        <select
          id={id}
          className={`${CONTROL} appearance-none pr-12 ${error ? 'border-rojo-700' : 'border-gris-600'}`}
          {...accesible(id, comun)}
          {...resto}
        >
          <option value="">Elige una opción</option>
          {opciones.map((opcion) => (
            <option key={opcion}>{opcion}</option>
          ))}
        </select>
        <FontAwesomeIcon
          icon={faChevronDown}
          className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-bosque-500"
        />
      </div>
    </Marco>
  )
}
