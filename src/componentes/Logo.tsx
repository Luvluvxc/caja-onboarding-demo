import banrural from '../assets/logo/banrural.svg'
import caja from '../assets/logo/caja.svg'
import isotipo from '../assets/logo/iso.svg'
import lema from '../assets/logo/lema.svg'
import sol from '../assets/logo/sol.svg'

/** "Logo Caja Rural" del UI kit, versión para fondo oscuro. Las piezas y posiciones son las del Figma. */
const PIEZAS = [
  [isotipo, 'inset-[0_67.38%_0_0]'],
  [sol, 'inset-[48.36%_70.45%_32.89%_18.83%]'],
  [caja, 'inset-[1.89%_27.64%_50.11%_35.81%]'],
  [banrural, 'inset-[45.27%_0.16%_17.54%_35.73%]'],
  [lema, 'inset-[87.49%_0_1.89%_35.65%]'],
] as const

export function Logo() {
  return (
    <span role="img" aria-label="Caja Banrural" className="relative aspect-[423/137] h-12 shrink-0">
      {PIEZAS.map(([pieza, posicion]) => (
        <span key={posicion} className={`absolute ${posicion}`}>
          <img src={pieza} alt="" className="block size-full max-w-none" />
        </span>
      ))}
    </span>
  )
}
