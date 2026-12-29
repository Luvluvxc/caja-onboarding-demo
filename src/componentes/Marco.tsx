import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCheck, type IconDefinition } from '@fortawesome/free-solid-svg-icons'
import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { PanelDemo } from '../demo/PanelDemo'

const PASOS = ['Datos personales', 'Datos del negocio', 'Documentos', 'Referencias']

function Encabezado() {
  return (
    <header className="relative overflow-hidden bg-bosque-500 text-white">
      <div className="relative z-10 mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <span className="text-xl font-bold">Caja Banrural</span>
        <PanelDemo />
      </div>
      {/* Curvas de los mockups. Son decoración, por eso se ocultan al lector de pantalla. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 64"
        preserveAspectRatio="xMaxYMid slice"
        className="absolute inset-y-0 right-0 h-full w-24 sm:w-96"
      >
        <path d="M60 64C150 60 230 34 300 0h60C290 40 200 64 120 64Z" className="fill-lomas-500" />
        <path d="M120 64C200 64 290 40 360 0h22C320 42 240 64 170 64Z" className="fill-maiz-500" />
        <path d="M190 64C270 60 340 38 400 4v60Z" className="fill-naranja-500" />
      </svg>
    </header>
  )
}

/** `actual` va de 1 a 4. Con 5 los cuatro pasos salen completados: es el resumen. */
function Pasos({ actual }: { actual: number }) {
  const completados = actual - 1
  return (
    <nav aria-label="Avance del registro">
      <div className="sm:hidden">
        <p className="mb-2 font-semibold">
          {actual > PASOS.length
            ? 'Completaste los 4 pasos'
            : `Paso ${actual} de ${PASOS.length}: ${PASOS[actual - 1]}`}
        </p>
        <div className="flex gap-1" aria-hidden="true">
          {PASOS.map((paso, i) => (
            <span
              key={paso}
              className={`h-2 flex-1 rounded-full ${i < completados ? 'bg-siembras-600' : i === completados ? 'bg-bosque-500' : 'bg-gris-200'}`}
            />
          ))}
        </div>
      </div>

      <ol className="hidden sm:flex">
        {PASOS.map((paso, i) => {
          const hecho = i < completados
          const esActual = i === completados
          return (
            <li
              key={paso}
              aria-current={esActual ? 'step' : undefined}
              className="relative flex flex-1 flex-col items-center gap-2 text-center"
            >
              {i > 0 && (
                <span
                  aria-hidden="true"
                  className={`absolute top-5 right-1/2 h-0.5 w-full ${i <= completados ? 'bg-siembras-600' : 'bg-gris-200'}`}
                />
              )}
              <span
                className={`relative z-10 flex size-10 items-center justify-center rounded-full border-2 font-bold ${
                  hecho
                    ? 'border-siembras-600 bg-siembras-600 text-white'
                    : esActual
                      ? 'border-bosque-500 bg-bosque-500 text-white'
                      : 'border-gris-300 bg-white text-gris-700'
                }`}
              >
                {hecho ? <FontAwesomeIcon icon={faCheck} /> : i + 1}
              </span>
              <span className={esActual ? 'font-bold text-bosque-500' : 'text-gris-700'}>
                {paso}
                {hecho && <span className="sr-only"> (completado)</span>}
              </span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/** Marco de todas las pantallas. Al entrar lleva el foco al título. */
export function Marco({
  paso,
  titulo,
  descripcion,
  children,
}: {
  paso: number
  titulo: string
  descripcion: string
  children: ReactNode
}) {
  const ref = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    document.title = `${titulo} | Registro de Agente Bancario`
    window.scrollTo(0, 0)
    ref.current?.focus({ preventScroll: true })
  }, [titulo])

  return (
    <>
      <Encabezado />
      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-6 pb-24 sm:px-6 sm:pt-8">
        <p className="text-sm font-semibold text-gris-700">Registro de Agente Bancario</p>
        <Pasos actual={paso} />
        <div className="mt-2">
          <h1 ref={ref} tabIndex={-1} className="text-[1.75rem] leading-9 font-bold outline-none sm:text-[2rem] sm:leading-10">
            {titulo}
          </h1>
          <p className="mt-1 text-lg leading-7 text-gris-700">{descripcion}</p>
        </div>
        {children}
      </main>
    </>
  )
}

export function Tarjeta({
  children,
  className = '',
  ...resto
}: {
  children: ReactNode
  className?: string
  id?: string
  'aria-labelledby'?: string
}) {
  return (
    <section
      className={`rounded-xl border border-gris-200 bg-white p-4 sm:p-6 ${className}`}
      {...resto}
    >
      {children}
    </section>
  )
}

export function IconoTarjeta({ icono }: { icono: IconDefinition }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-siembras-100 text-xl text-siembras-700"
    >
      <FontAwesomeIcon icon={icono} />
    </span>
  )
}

/** En el teléfono la acción principal va arriba y a todo el ancho; en computadora, a la derecha. */
export function BarraAcciones({ izquierda, children }: { izquierda?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col sm:flex-row">{izquierda}</div>
      <div className="flex flex-col-reverse gap-3 sm:flex-row">{children}</div>
    </div>
  )
}
