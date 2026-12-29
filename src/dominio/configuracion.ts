import type { Categoria, RequisitoId, TipoPersona } from './tipos'

/**
 * Todo lo que las historias piden "configurable" vive aquí. En el proyecto
 * real estos valores llegan del back; las pantallas no los tienen escritos.
 */

/** HU 007: 1 obligatoria por categoría y hasta 2. */
export const LIMITES_REFERENCIAS = { minimo: 1, maximo: 2 }

/** HU 002: plazo propuesto para completar un borrador. */
export const DIAS_BORRADOR = 30

export const TAMANO_MAXIMO_MB = 10

export const VERSION_CONDICIONES = 'demo-1'

interface CategoriaConfig {
  id: Categoria
  titulo: string
  singular: string
  descripcion: string
  etiquetaNombre: string
  aplicaA: TipoPersona[]
}

export const CATEGORIAS: CategoriaConfig[] = [
  {
    id: 'personal',
    titulo: 'Referencias personales',
    singular: 'referencia personal',
    descripcion: 'Personas que te conozcan y puedan dar referencia de ti.',
    etiquetaNombre: 'Nombre y apellidos',
    aplicaA: ['individual'],
  },
  {
    id: 'bancaria',
    titulo: 'Referencias bancarias',
    singular: 'referencia bancaria',
    descripcion: 'Instituciones financieras donde tienes un producto o servicio.',
    etiquetaNombre: 'Institución financiera',
    aplicaA: ['individual', 'juridica'],
  },
  {
    id: 'comercial',
    titulo: 'Referencias comerciales',
    singular: 'referencia comercial',
    descripcion: 'Empresas o comercios con los que tienes relación comercial.',
    etiquetaNombre: 'Nombre de la empresa o comercio',
    aplicaA: ['individual', 'juridica'],
  },
]

export const categoriasPara = (tipo: TipoPersona) =>
  CATEGORIAS.filter((categoria) => categoria.aplicaA.includes(tipo))

/** Lista de ejemplo. El catálogo oficial lo entrega el back. */
export const INSTITUCIONES = [
  'BAC',
  'Banco Agromercantil',
  'Banco G&T Continental',
  'Banco Industrial',
  'Banco Promerica',
  'Banrural',
  'Cooperativa de ahorro y crédito',
]

export interface Requisito {
  id: RequisitoId
  titulo: string
  ayuda: string
  obligatorio: boolean
  maxArchivos: number
  /** Foto tomada en el momento: abre la cámara en el teléfono y pide confirmar. */
  esFoto?: boolean
  pideUbicacion?: boolean
  aplicaA: TipoPersona[]
}

const TODOS: TipoPersona[] = ['individual', 'juridica']

export const REQUISITOS: Requisito[] = [
  {
    id: 'patente',
    titulo: 'Patente de comercio',
    ayuda: 'Con al menos 1 año (365 días) de emitida.',
    obligatorio: true,
    maxArchivos: 1,
    aplicaA: TODOS,
  },
  {
    id: 'dpi',
    titulo: 'DPI del propietario o representante legal',
    ayuda: 'Los dos lados, legible y vigente. Puedes subir un archivo por lado.',
    obligatorio: true,
    maxArchivos: 2,
    aplicaA: TODOS,
  },
  {
    // Supuesto de la demo: el listado oficial para persona jurídica está por confirmar.
    id: 'nombramiento',
    titulo: 'Nombramiento del representante legal',
    ayuda: 'Vigente e inscrito en el registro.',
    obligatorio: true,
    maxArchivos: 1,
    aplicaA: ['juridica'],
  },
  {
    id: 'constancia',
    titulo: 'Constancia de ubicación del negocio',
    ayuda: 'Por ejemplo, un recibo reciente de agua, luz o teléfono.',
    obligatorio: true,
    maxArchivos: 1,
    aplicaA: TODOS,
  },
  {
    id: 'fachada',
    titulo: 'Fotografía de la fachada del negocio',
    ayuda: 'Tómala frente al negocio. Debe verse el nombre.',
    obligatorio: true,
    maxArchivos: 1,
    esFoto: true,
    pideUbicacion: true,
    aplicaA: TODOS,
  },
  {
    id: 'internas',
    titulo: 'Fotografías internas del negocio',
    ayuda: 'Muestra el área de atención y la mercadería. Hasta 3 fotos.',
    obligatorio: true,
    maxArchivos: 3,
    esFoto: true,
    aplicaA: TODOS,
  },
  {
    id: 'adicional',
    titulo: 'Documentación adicional',
    ayuda: 'Otros documentos que apoyen tu solicitud. Hasta 3 archivos.',
    obligatorio: false,
    maxArchivos: 3,
    aplicaA: TODOS,
  },
]

export const requisitosPara = (tipo: TipoPersona) =>
  REQUISITOS.filter((requisito) => requisito.aplicaA.includes(tipo))
