import { DIAS_BORRADOR } from './configuracion'
import { avanceDocumentos } from './documentos'
import { referenciasCompletas } from './referencias'
import type { Solicitud } from './tipos'

export interface Pendiente {
  texto: string
  ruta: string
}

/** Qué impide enviar. Lista vacía quiere decir "lista para enviarse". */
export const pendientesDeEnvio = (solicitud: Solicitud): Pendiente[] => {
  const pendientes: Pendiente[] = []
  const documentos = avanceDocumentos(solicitud)

  if (documentos.pendientes.length > 0) {
    pendientes.push({
      texto: `Falta subir: ${documentos.pendientes.map((r) => r.titulo).join(', ')}.`,
      ruta: '/documentos',
    })
  }
  if (documentos.observados.length > 0) {
    pendientes.push({
      texto: `Hay que reemplazar: ${documentos.observados.map((r) => r.titulo).join(', ')}.`,
      ruta: '/documentos',
    })
  }
  if (pendientes.length === 0 && !documentos.aprobado) {
    pendientes.push({ texto: 'Falta revisar la documentación.', ruta: '/documentos' })
  }
  if (!referenciasCompletas(solicitud)) {
    pendientes.push({ texto: 'Faltan referencias obligatorias.', ruta: '/referencias' })
  }
  return pendientes
}

export const venceBorrador = (solicitud: Solicitud) => {
  const fecha = new Date(solicitud.creada)
  fecha.setDate(fecha.getDate() + DIAS_BORRADOR)
  return fecha
}

export const formatoFecha = (fecha: Date | string) =>
  new Intl.DateTimeFormat('es-GT', { dateStyle: 'long' }).format(new Date(fecha))

export const formatoFechaHora = (fecha: Date | string) =>
  new Intl.DateTimeFormat('es-GT', { dateStyle: 'long', timeStyle: 'short' }).format(
    new Date(fecha),
  )
