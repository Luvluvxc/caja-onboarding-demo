import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCheck,
  faExclamation,
  faInfo,
  faXmark,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons'

export type Modo = 'exito' | 'aviso' | 'error' | 'info'

const GLIFOS: Record<Modo, { icono: IconDefinition; clases: string }> = {
  exito: { icono: faCheck, clases: 'border-siembras-700 bg-siembras-200 text-siembras-700' },
  aviso: { icono: faExclamation, clases: 'border-naranja-800 bg-naranja-200 text-naranja-800' },
  error: { icono: faXmark, clases: 'border-rojo-700 bg-rojo-200 text-rojo-700' },
  info: { icono: faInfo, clases: 'border-azul-700 bg-azul-200 text-azul-700' },
}

/** StatusGlyph del kit: relleno claro y trazo oscuro. Siempre acompaña a un texto. */
export function GlifoEstado({ modo, chico = false }: { modo: Modo; chico?: boolean }) {
  const { icono, clases } = GLIFOS[modo]
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full border-2 ${chico ? 'size-4 text-[8px]' : 'size-6 text-xs'} ${clases}`}
    >
      <FontAwesomeIcon icon={icono} />
    </span>
  )
}
