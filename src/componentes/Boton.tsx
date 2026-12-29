import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSpinner, type IconDefinition } from '@fortawesome/free-solid-svg-icons'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router'

type Visual = 'filled' | 'tonal' | 'outlined' | 'text'

/** Button/Atom/Button del kit: MD (48 px), radio 8, Label/LG Bold. */
const BASE =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-6 py-3 text-base leading-5 font-bold transition-colors'

const NEUTRAL: Record<Visual, string> = {
  filled: 'bg-bosque-500 text-white hover:bg-bosque-600 active:bg-lomas-900',
  tonal: 'bg-siembras-200 text-bosque-500 hover:bg-siembras-100 active:bg-lomas-900 active:text-white',
  outlined:
    'border border-bosque-500 bg-white text-bosque-500 hover:bg-siembras-50 active:bg-lomas-900 active:text-white',
  text: 'text-bosque-500 hover:underline',
}

const ERROR = 'bg-rojo-700 text-white hover:bg-rojo-800'
const DESHABILITADO =
  'disabled:border-transparent disabled:bg-gris-200 disabled:text-gris-700 disabled:no-underline'

interface BotonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  visual?: Visual
  modo?: 'neutral' | 'error'
  icono?: IconDefinition
  iconoDerecho?: IconDefinition
  cargando?: boolean
  children: ReactNode
}

export function Boton({
  visual = 'filled',
  modo = 'neutral',
  icono,
  iconoDerecho,
  cargando = false,
  className = '',
  children,
  disabled,
  ...resto
}: BotonProps) {
  return (
    <button
      type="button"
      className={`${BASE} ${modo === 'error' ? ERROR : NEUTRAL[visual]} ${DESHABILITADO} ${className}`}
      disabled={disabled || cargando}
      aria-busy={cargando || undefined}
      {...resto}
    >
      {cargando ? (
        <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
      ) : (
        icono && <FontAwesomeIcon icon={icono} />
      )}
      {children}
      {iconoDerecho && !cargando && <FontAwesomeIcon icon={iconoDerecho} />}
    </button>
  )
}

/** Se ve como botón, pero navega. El kit pide usar enlace cuando lleva a otra página. */
export function EnlaceBoton({
  to,
  visual = 'text',
  icono,
  className = '',
  children,
}: {
  to: string
  visual?: Visual
  icono?: IconDefinition
  className?: string
  children: ReactNode
}) {
  return (
    <Link to={to} className={`${BASE} ${NEUTRAL[visual]} ${className}`}>
      {icono && <FontAwesomeIcon icon={icono} />}
      {children}
    </Link>
  )
}

export function BotonIcono({
  etiqueta,
  icono,
  className = '',
  ...resto
}: ButtonHTMLAttributes<HTMLButtonElement> & { etiqueta: string; icono: IconDefinition }) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      title={etiqueta}
      className={`inline-flex size-12 shrink-0 items-center justify-center rounded-md border border-gris-200 bg-white text-bosque-500 transition-colors hover:border-bosque-500 hover:bg-siembras-50 disabled:opacity-50 ${className}`}
      {...resto}
    >
      <FontAwesomeIcon icon={icono} />
    </button>
  )
}
