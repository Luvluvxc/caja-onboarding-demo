import type { ReactNode } from 'react'
import { GlifoEstado, type Modo } from './GlifoEstado'

const CLASES: Record<Modo, string> = {
  exito: 'border-siembras-200 bg-siembras-50 text-siembras-900',
  aviso: 'border-naranja-200 bg-naranja-50 text-naranja-900',
  error: 'border-rojo-200 bg-rojo-50 text-rojo-900',
  info: 'border-azul-200 bg-azul-50 text-azul-900',
}

/** Notification del kit. Los errores interrumpen al lector de pantalla; los demás esperan turno. */
export function Aviso({
  modo,
  titulo,
  children,
}: {
  modo: Modo
  titulo?: string
  children?: ReactNode
}) {
  return (
    <div
      role={modo === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-xl border p-4 leading-6 ${CLASES[modo]}`}
    >
      <GlifoEstado modo={modo} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {titulo && <p className="font-bold">{titulo}</p>}
        {children}
      </div>
    </div>
  )
}
