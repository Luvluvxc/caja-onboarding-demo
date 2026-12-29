import { useState } from 'react'
import type { ReactNode } from 'react'
import { Aviso } from './Aviso'
import { Boton } from './Boton'
import { Dialogo } from './Dialogo'

/** Confirmación para acciones que no se pueden deshacer. */
export function Confirmar({
  titulo,
  accion,
  alConfirmar,
  alCerrar,
  children,
}: {
  titulo: string
  accion: string
  alConfirmar: () => Promise<unknown>
  alCerrar: () => void
  children?: ReactNode
}) {
  const [enCurso, setEnCurso] = useState(false)
  const [error, setError] = useState('')

  const confirmar = async () => {
    setEnCurso(true)
    setError('')
    try {
      await alConfirmar()
      alCerrar()
    } catch (causa) {
      setError((causa as Error).message)
      setEnCurso(false)
    }
  }

  return (
    <Dialogo titulo={titulo} alCerrar={alCerrar} ancho="sm:max-w-md">
      <div className="flex flex-col gap-6">
        {children}
        {error && <Aviso modo="error" titulo={error} />}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Boton visual="outlined" onClick={alCerrar} disabled={enCurso}>
            Cancelar
          </Boton>
          <Boton modo="error" onClick={confirmar} cargando={enCurso}>
            {accion}
          </Boton>
        </div>
      </div>
    </Dialogo>
  )
}
