import type { ReactNode } from 'react'
import { GlifoEstado, type Modo } from './GlifoEstado'

const CLASES: Record<Modo | 'neutral', string> = {
  exito: 'bg-siembras-100 text-siembras-700',
  aviso: 'bg-naranja-200 text-naranja-800',
  error: 'bg-rojo-200 text-rojo-800',
  info: 'bg-azul-200 text-azul-700',
  neutral: 'bg-bosque-50 text-gris-700',
}

/** StatusTag del kit: 32 px de alto, con texto para no depender solo del color. */
export function Etiqueta({
  modo,
  children,
}: {
  modo: Modo | 'neutral'
  children: ReactNode
}) {
  return (
    <span
      className={`inline-flex min-h-8 w-fit items-center gap-2 rounded-full px-3 text-sm font-semibold whitespace-nowrap ${CLASES[modo]}`}
    >
      {modo !== 'neutral' && <GlifoEstado modo={modo} chico />}
      {children}
    </span>
  )
}
