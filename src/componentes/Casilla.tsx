import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCheck } from '@fortawesome/free-solid-svg-icons'
import type { ComponentProps, ReactNode } from 'react'

/** CheckboxItem del kit: toda la fila responde al toque. */
export function Casilla({ children, ...resto }: ComponentProps<'input'> & { children: ReactNode }) {
  return (
    <label className="flex min-h-12 cursor-pointer items-start gap-3 py-3 has-disabled:cursor-not-allowed">
      <span className="relative mt-0.5 flex size-5 shrink-0">
        <input
          type="checkbox"
          className="peer size-5 appearance-none rounded-sm border-2 border-bosque-500 bg-white checked:bg-bosque-500 disabled:border-gris-300 disabled:bg-gris-100"
          {...resto}
        />
        <FontAwesomeIcon
          icon={faCheck}
          className="pointer-events-none absolute inset-0 m-auto text-xs text-white opacity-0 peer-checked:opacity-100"
        />
      </span>
      <span>{children}</span>
    </label>
  )
}
