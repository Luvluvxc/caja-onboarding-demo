export type TipoPersona = 'individual' | 'juridica'

export type Categoria = 'personal' | 'bancaria' | 'comercial'

export interface DatosReferencia {
  categoria: Categoria
  /** Nombre de la persona, de la institución financiera o de la empresa. */
  nombre: string
  /** Solo en las bancarias: cuenta de ahorro, préstamo, etc. */
  producto?: string
  /** Ocho dígitos, sin guion. */
  telefono: string
}

export interface Referencia extends DatosReferencia {
  id: string
}

export type RequisitoId =
  | 'patente'
  | 'dpi'
  | 'nombramiento'
  | 'constancia'
  | 'fachada'
  | 'internas'
  | 'adicional'

export interface Archivo {
  id: string
  nombre: string
  tipo: 'image/jpeg' | 'application/pdf'
  tamano: number
  /** SHA-256 del contenido. Sirve para detectar el mismo archivo subido dos veces. */
  huella: string
}

/**
 * "Cargado" y "validado" no son lo mismo: cargado quiere decir que el archivo
 * ya está en el expediente; validado, que además pasó la revisión.
 */
export type EstadoDocumento = 'pendiente' | 'cargado' | 'validado' | 'observado'

export interface Observacion {
  motivo: string
  accion: string
}

export interface Ubicacion {
  latitud: number
  longitud: number
  origen: 'fotografia' | 'dispositivo'
}

export interface Documento {
  requisito: RequisitoId
  archivos: Archivo[]
  estado: EstadoDocumento
  observacion?: Observacion
  ubicacion?: Ubicacion
}

export interface Envio {
  numero: string
  fecha: string
  versionCondiciones: string
}

export interface Evento {
  fecha: string
  accion: string
}

export interface Solicitud {
  id: string
  creada: string
  tipoPersona: TipoPersona
  fase: 'conformacion' | 'evaluacion'
  representante: { nombre: string; dpi: string; telefono: string; correo: string }
  negocio: { nombre: string; nit: string; direccion: string; municipio: string; actividad: string }
  canal: string
  promotor: string
  documentos: Documento[]
  referencias: Referencia[]
  envio?: Envio
  bitacora: Evento[]
}
