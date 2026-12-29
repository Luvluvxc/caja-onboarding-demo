import { faXmark } from '@fortawesome/free-solid-svg-icons'
import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { BotonIcono } from './Boton'

/**
 * Usa <dialog> nativo: el navegador atrapa el foco, cierra con Esc y devuelve
 * el foco al botón que lo abrió. En el teléfono sale desde abajo.
 */
export function Dialogo({
  titulo,
  alCerrar,
  children,
  ancho = 'sm:max-w-lg',
}: {
  titulo: string
  alCerrar: () => void
  children: ReactNode
  ancho?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const encabezado = useRef<HTMLHeadingElement>(null)
  const id = useId()

  useEffect(() => {
    const dialogo = ref.current
    dialogo?.showModal()
    encabezado.current?.focus()
    return () => dialogo?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(evento) => {
        // Elegir un archivo y cancelar también dispara "cancel" y sube hasta aquí.
        if (evento.target !== evento.currentTarget) return
        evento.preventDefault()
        alCerrar()
      }}
      className={`mx-auto mt-auto mb-0 max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-t-xl bg-white p-6 text-bosque-900 backdrop:bg-bosque-900/60 sm:my-auto sm:rounded-xl ${ancho}`}
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2
          ref={encabezado}
          id={id}
          tabIndex={-1}
          className="pt-2 text-xl leading-7 font-semibold outline-none"
        >
          {titulo}
        </h2>
        <BotonIcono etiqueta="Cerrar" icono={faXmark} onClick={alCerrar} className="border-transparent" />
      </div>
      {children}
    </dialog>
  )
}
