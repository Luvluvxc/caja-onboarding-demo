import { guardarReferencia, reiniciar, subirArchivo } from '../api/solicitudApi'
import { requisitosPara } from '../dominio/configuracion'
import type { DatosReferencia, TipoPersona } from '../dominio/tipos'
import { prepararArchivo } from '../estado/prepararArchivo'

/** Dibuja un JPG sencillo para no usar documentos reales en la demo. */
const imagenDeEjemplo = async (titulo: string, nombre: string) => {
  const lienzo = document.createElement('canvas')
  lienzo.width = 900
  lienzo.height = 600
  const pincel = lienzo.getContext('2d')!
  pincel.fillStyle = '#e8edeb'
  pincel.fillRect(0, 0, 900, 600)
  pincel.fillStyle = '#ffffff'
  pincel.fillRect(60, 60, 780, 480)
  pincel.fillStyle = '#124734'
  pincel.font = 'bold 34px sans-serif'
  pincel.fillText(titulo, 100, 140, 700)
  pincel.font = '26px sans-serif'
  pincel.fillText('Documento de ejemplo, sin datos reales', 100, 190, 700)
  pincel.fillStyle = '#cdd0cf'
  for (let i = 0; i < 6; i++) pincel.fillRect(100, 250 + i * 42, i % 2 ? 520 : 680, 16)
  const contenido = await new Promise<Blob>((resolver) =>
    lienzo.toBlob((blob) => resolver(blob!), 'image/jpeg', 0.85),
  )
  return new File([contenido], nombre, { type: 'image/jpeg' })
}

const REFERENCIAS: DatosReferencia[] = [
  { categoria: 'personal', nombre: 'Ana Ejemplo Uno', telefono: '55550101' },
  { categoria: 'personal', nombre: 'Carlos Ejemplo Dos', telefono: '55550102' },
  {
    categoria: 'bancaria',
    nombre: 'Banco Industrial',
    producto: 'Cuenta de ahorro',
    telefono: '55550103',
  },
  { categoria: 'comercial', nombre: 'Distribuidora de Ejemplo', telefono: '55550104' },
]

/** Deja la solicitud con todo cargado y sin revisar, para mostrar el flujo rápido. */
export const llenarConEjemplos = async (tipoPersona: TipoPersona) => {
  let solicitud = await reiniciar(tipoPersona)
  for (const requisito of requisitosPara(tipoPersona).filter((r) => r.obligatorio)) {
    const foto = await imagenDeEjemplo(requisito.titulo, `${requisito.id}_ejemplo.jpg`)
    const { tipo, ...datos } = await prepararArchivo(foto)
    solicitud = await subirArchivo(
      requisito.id,
      { ...datos, tipo: tipo ?? 'image/jpeg' },
      foto,
      requisito.pideUbicacion
        ? { latitud: 14.6611, longitud: -90.8194, origen: 'dispositivo' }
        : undefined,
    )
  }
  for (const referencia of REFERENCIAS) {
    if (referencia.categoria === 'personal' && tipoPersona === 'juridica') continue
    solicitud = await guardarReferencia(referencia)
  }
  return solicitud
}
