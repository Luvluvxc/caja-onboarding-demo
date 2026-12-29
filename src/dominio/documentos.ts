import { TAMANO_MAXIMO_MB, requisitosPara, type Requisito } from './configuracion'
import type { Archivo, Documento, RequisitoId, Solicitud } from './tipos'

export const documentoDe = (solicitud: Solicitud, requisito: RequisitoId): Documento =>
  solicitud.documentos.find((documento) => documento.requisito === requisito) ?? {
    requisito,
    archivos: [],
    estado: 'pendiente',
  }

/**
 * El tipo se lee de los primeros bytes y no del nombre: un .exe renombrado a
 * .pdf no pasa. El back debe repetir esta validación.
 */
export const detectarTipo = (bytes: Uint8Array): Archivo['tipo'] | null => {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
  if (String.fromCharCode(...bytes.slice(0, 5)) === '%PDF-') return 'application/pdf'
  return null
}

export const validarArchivo = (
  archivo: { tamano: number; tipo: Archivo['tipo'] | null; huella: string },
  requisito: Requisito,
  solicitud: Solicitud,
): string | null => {
  if (archivo.tamano === 0) return 'El archivo está vacío. Elige otro.'
  if (archivo.tamano > TAMANO_MAXIMO_MB * 1024 * 1024) {
    return `El archivo pesa más de ${TAMANO_MAXIMO_MB} MB. Elige uno más liviano.`
  }
  if (!archivo.tipo) return 'Este formato no se puede usar. Sube un archivo JPG o PDF.'
  if (requisito.esFoto && archivo.tipo !== 'image/jpeg') return 'Aquí va una fotografía en JPG.'

  const repetido = solicitud.documentos.find((documento) =>
    documento.archivos.some((otro) => otro.huella === archivo.huella),
  )
  if (repetido) {
    const titulo = requisitosPara(solicitud.tipoPersona).find(
      (otro) => otro.id === repetido.requisito,
    )?.titulo
    return `Ya subiste este mismo archivo${titulo ? ` en "${titulo}"` : ''}. Elige otro.`
  }
  return null
}

/** Tiene archivo y, si el requisito la pide, también la ubicación. */
export const estaCargado = (documento: Documento, requisito: Requisito) =>
  documento.archivos.length > 0 && (!requisito.pideUbicacion || Boolean(documento.ubicacion))

export const avanceDocumentos = (solicitud: Solicitud) => {
  const obligatorios = requisitosPara(solicitud.tipoPersona).filter((r) => r.obligatorio)
  const estados = obligatorios.map((requisito) => ({
    requisito,
    documento: documentoDe(solicitud, requisito.id),
  }))
  const cargados = estados.filter(({ requisito, documento }) => estaCargado(documento, requisito))
  const conProblema = cargados.filter(({ documento }) => documento.estado === 'observado')
  const validados = cargados.filter(({ documento }) => documento.estado === 'validado')
  // Un documento opcional con observación también hay que resolverlo.
  const observados = requisitosPara(solicitud.tipoPersona).filter(
    (requisito) => documentoDe(solicitud, requisito.id).estado === 'observado',
  )
  const sinRevisar = requisitosPara(solicitud.tipoPersona).filter(
    (requisito) => documentoDe(solicitud, requisito.id).estado === 'cargado',
  )

  return {
    total: obligatorios.length,
    cargados: cargados.length,
    validados: validados.length,
    /** Un documento por reemplazar no cuenta como cumplido. */
    porcentaje: Math.round(
      ((cargados.length - conProblema.length) / obligatorios.length) * 100,
    ),
    pendientes: estados
      .filter(({ requisito, documento }) => !estaCargado(documento, requisito))
      .map(({ requisito }) => requisito),
    observados,
    puedeRevisar:
      cargados.length === obligatorios.length && observados.length === 0 && sinRevisar.length > 0,
    aprobado:
      validados.length === obligatorios.length &&
      observados.length === 0 &&
      sinRevisar.length === 0,
  }
}

export const formatoTamano = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`
