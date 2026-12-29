/**
 * Back simulado. Las pantallas solo conocen estas funciones, así que para usar
 * el back real se cambia el contenido de cada una por su `fetch` y nada más.
 *
 * Todas devuelven la solicitud completa: el back es la única fuente de verdad
 * y la pantalla pinta lo que él responde.
 */
import { LIMITES_REFERENCIAS, VERSION_CONDICIONES, requisitosPara } from '../dominio/configuracion'
import { avanceDocumentos, documentoDe } from '../dominio/documentos'
import { pendientesDeEnvio } from '../dominio/envio'
import { MENSAJES, esDuplicada, referenciasDe } from '../dominio/referencias'
import type {
  Archivo,
  DatosReferencia,
  Documento,
  Observacion,
  RequisitoId,
  Solicitud,
  TipoPersona,
  Ubicacion,
} from '../dominio/tipos'
import { borrarArchivo, borrarTodo, guardarArchivo } from './archivosLocales'
import { solicitudInicial } from './datosIniciales'

export class ErrorApi extends Error {}

const CLAVE = 'caja-demo:solicitud'

const espera = (ms = 350) => new Promise((resolver) => setTimeout(resolver, ms))

const leer = (): Solicitud => {
  const guardada = localStorage.getItem(CLAVE)
  if (guardada) return JSON.parse(guardada) as Solicitud
  const nueva = solicitudInicial()
  localStorage.setItem(CLAVE, JSON.stringify(nueva))
  return nueva
}

/** Aplica un cambio y deja constancia en la bitácora (la trazabilidad real la lleva el back). */
const modificar = (accion: string, cambio: (solicitud: Solicitud) => void): Solicitud => {
  const solicitud = leer()
  if (solicitud.fase !== 'conformacion') {
    throw new ErrorApi('Tu solicitud ya fue enviada y no se puede cambiar.')
  }
  cambio(solicitud)
  solicitud.bitacora.push({ fecha: new Date().toISOString(), accion })
  localStorage.setItem(CLAVE, JSON.stringify(solicitud))
  return solicitud
}

const reemplazarDocumento = (solicitud: Solicitud, documento: Documento) => {
  solicitud.documentos = [
    ...solicitud.documentos.filter((otro) => otro.requisito !== documento.requisito),
    documento,
  ]
}

// --- Solicitud ---------------------------------------------------------------

export const obtenerSolicitud = async () => {
  await espera()
  return leer()
}

export const guardarBorrador = async () => {
  await espera()
  return modificar('Guardó el borrador', () => {})
}

// --- Referencias (HU 007) ----------------------------------------------------

export const guardarReferencia = async (datos: DatosReferencia, id?: string) => {
  await espera()
  return modificar(id ? 'Modificó una referencia' : 'Registró una referencia', (solicitud) => {
    if (esDuplicada(datos, solicitud.referencias, id)) throw new ErrorApi(MENSAJES.duplicada)

    if (id) {
      solicitud.referencias = solicitud.referencias.map((otra) =>
        otra.id === id ? { ...datos, id } : otra,
      )
      return
    }
    if (referenciasDe(solicitud, datos.categoria).length >= LIMITES_REFERENCIAS.maximo) {
      throw new ErrorApi(`Puedes registrar hasta ${LIMITES_REFERENCIAS.maximo} por categoría.`)
    }
    solicitud.referencias.push({ ...datos, id: crypto.randomUUID() })
  })
}

export const eliminarReferencia = async (id: string) => {
  await espera()
  return modificar('Eliminó una referencia', (solicitud) => {
    solicitud.referencias = solicitud.referencias.filter((referencia) => referencia.id !== id)
  })
}

// --- Documentos (HU 006, 006-01, 006-02 y 006-03) ----------------------------

export const subirArchivo = async (
  requisito: RequisitoId,
  archivo: Archivo,
  contenido: Blob,
  ubicacion?: Ubicacion,
) => {
  await espera(700)
  await guardarArchivo(archivo.id, contenido)
  let reemplazados: Archivo[] = []
  try {
    const solicitud = modificar(`Subió un archivo: ${requisito}`, (actual) => {
      const documento = documentoDe(actual, requisito)
      const { maxArchivos } = requisitosPara(actual.tipoPersona).find((r) => r.id === requisito)!
      // Con observación se reemplaza todo; si no, se agrega hasta llegar al máximo.
      const conservar =
        documento.estado === 'observado' || maxArchivos === 1 ? [] : documento.archivos
      if (conservar.length >= maxArchivos) {
        throw new ErrorApi(`Aquí puedes subir hasta ${maxArchivos} archivos.`)
      }
      reemplazados = documento.archivos.filter((otro) => !conservar.includes(otro))
      reemplazarDocumento(actual, {
        requisito,
        archivos: [...conservar, archivo],
        estado: 'cargado',
        ubicacion,
      })
    })
    await Promise.all(reemplazados.map((otro) => borrarArchivo(otro.id)))
    return solicitud
  } catch (error) {
    await borrarArchivo(archivo.id)
    throw error
  }
}

export const guardarUbicacion = async (requisito: RequisitoId, ubicacion: Ubicacion) => {
  await espera()
  return modificar('Agregó la ubicación del negocio', (solicitud) =>
    reemplazarDocumento(solicitud, { ...documentoDe(solicitud, requisito), ubicacion }),
  )
}

export const eliminarArchivo = async (requisito: RequisitoId, archivoId: string) => {
  await espera()
  const solicitud = modificar(`Eliminó un archivo: ${requisito}`, (actual) => {
    const documento = documentoDe(actual, requisito)
    const archivos = documento.archivos.filter((archivo) => archivo.id !== archivoId)
    reemplazarDocumento(
      actual,
      archivos.length > 0
        ? { ...documento, archivos, estado: 'cargado', observacion: undefined }
        : { requisito, archivos, estado: 'pendiente' },
    )
  })
  await borrarArchivo(archivoId)
  return solicitud
}

/**
 * La legibilidad, la vigencia y la consistencia las decide el back (OCR).
 * Aquí el resultado se elige en el panel "Opciones de la demo".
 */
export const revisarDocumentos = async () => {
  await espera(1600)
  const { resultado, observaciones } = leerEscenario()
  const solicitud = modificar(`Revisó la documentación: ${resultado}`, (actual) => {
    if (!avanceDocumentos(actual).puedeRevisar) {
      throw new ErrorApi('Sube todos los documentos obligatorios antes de revisar.')
    }
    actual.documentos = actual.documentos.map((documento) => {
      if (documento.archivos.length === 0) return documento
      const observacion = observaciones[documento.requisito]
      return observacion
        ? { ...documento, estado: 'observado', observacion }
        : { ...documento, estado: 'validado', observacion: undefined }
    })
  })
  // El problema se muestra una vez: al reemplazar el archivo, la siguiente revisión pasa.
  guardarOpciones({ resultado: 'correcta' })
  return solicitud
}

// --- Envío (HU 008) ----------------------------------------------------------

export const enviarSolicitud = async (versionCondiciones: string) => {
  await espera(1400)

  const actual = leer()
  // Si ya existe un envío se devuelve el mismo número: repetir la llamada no crea otra solicitud.
  if (actual.envio) return actual

  if (leerOpciones().fallarEnvio) {
    guardarOpciones({ fallarEnvio: false })
    throw new ErrorApi('No pudimos enviar tu solicitud. Tus datos siguen guardados.')
  }
  if (versionCondiciones !== VERSION_CONDICIONES) {
    throw new ErrorApi('Las condiciones cambiaron. Léelas otra vez y vuelve a aceptar.')
  }
  return modificar('Aceptó las condiciones y envió la solicitud', (solicitud) => {
    if (pendientesDeEnvio(solicitud).length > 0) {
      throw new ErrorApi('Todavía falta información para enviar la solicitud.')
    }
    solicitud.envio = {
      numero: `DEMO-${String(Math.floor(Math.random() * 1_000_000)).padStart(6, '0')}`,
      fecha: new Date().toISOString(),
      versionCondiciones,
    }
    solicitud.fase = 'evaluacion'
  })
}

// --- Opciones de la demo -----------------------------------------------------

export type ResultadoRevision = 'correcta' | 'vencida' | 'borrosa' | 'distinta'

const ESCENARIOS: Record<ResultadoRevision, Partial<Record<RequisitoId, Observacion>>> = {
  correcta: {},
  vencida: {
    constancia: {
      motivo: 'El documento está vencido.',
      accion: 'Sube un recibo de los últimos meses.',
    },
  },
  borrosa: {
    dpi: {
      motivo: 'No se alcanza a leer el documento.',
      accion: 'Toma la foto otra vez, con buena luz y sin reflejos.',
    },
  },
  distinta: {
    patente: {
      motivo: 'El nombre del propietario no es el mismo que aparece en el DPI.',
      accion: 'Sube la patente que está a nombre de la misma persona.',
    },
  },
}

interface Opciones {
  resultado: ResultadoRevision
  fallarEnvio: boolean
}

const CLAVE_OPCIONES = 'caja-demo:opciones'

export const leerOpciones = (): Opciones => ({
  resultado: 'correcta',
  fallarEnvio: false,
  ...(JSON.parse(localStorage.getItem(CLAVE_OPCIONES) ?? '{}') as Partial<Opciones>),
})

export const guardarOpciones = (cambio: Partial<Opciones>) =>
  localStorage.setItem(CLAVE_OPCIONES, JSON.stringify({ ...leerOpciones(), ...cambio }))

/**
 * Elige qué dirá la próxima revisión. Si los documentos ya se habían revisado,
 * vuelven a "cargado" para que se puedan revisar otra vez.
 */
export const elegirResultado = async (resultado: ResultadoRevision) => {
  guardarOpciones({ resultado })
  if (!leer().documentos.some(({ estado }) => estado === 'validado' || estado === 'observado')) {
    return leer()
  }
  return modificar(`Demo: la próxima revisión será ${resultado}`, (solicitud) => {
    solicitud.documentos = solicitud.documentos.map((documento) =>
      documento.archivos.length > 0
        ? { ...documento, estado: 'cargado', observacion: undefined }
        : documento,
    )
  })
}

const leerEscenario = () => {
  const { resultado } = leerOpciones()
  return { resultado, observaciones: ESCENARIOS[resultado] }
}

/** Conserva las opciones elegidas: se pueden marcar antes o después de llenar los datos. */
export const reiniciar = async (tipoPersona: TipoPersona = 'individual') => {
  await borrarTodo()
  const nueva = solicitudInicial(tipoPersona)
  localStorage.setItem(CLAVE, JSON.stringify(nueva))
  return nueva
}
