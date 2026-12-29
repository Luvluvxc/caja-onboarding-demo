import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { obtenerSolicitud } from '../api/solicitudApi'
import type { Solicitud } from '../dominio/tipos'

interface Valor {
  solicitud: Solicitud
  /** Ejecuta una función de la API y pinta la solicitud que devuelve. */
  actualizar: (peticion: Promise<Solicitud>) => Promise<Solicitud>
}

const Contexto = createContext<Valor | null>(null)

export function SolicitudProvider({ children }: { children: ReactNode }) {
  const [solicitud, setSolicitud] = useState<Solicitud | null>(null)

  useEffect(() => {
    let vigente = true
    void obtenerSolicitud().then((respuesta) => {
      if (vigente) setSolicitud(respuesta)
    })
    return () => {
      vigente = false
    }
  }, [])

  const actualizar = useCallback(async (peticion: Promise<Solicitud>) => {
    const respuesta = await peticion
    setSolicitud(respuesta)
    return respuesta
  }, [])

  const valor = useMemo(
    () => (solicitud ? { solicitud, actualizar } : null),
    [solicitud, actualizar],
  )

  if (!valor) {
    return (
      <p role="status" className="p-12 text-center text-gris-700">
        Cargando tu solicitud…
      </p>
    )
  }
  return <Contexto value={valor}>{children}</Contexto>
}

export function useSolicitud() {
  const valor = useContext(Contexto)
  if (!valor) throw new Error('useSolicitud se usa dentro de SolicitudProvider')
  return valor
}
