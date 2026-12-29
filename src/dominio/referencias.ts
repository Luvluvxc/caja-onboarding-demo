import { z } from 'zod'
import { LIMITES_REFERENCIAS, categoriasPara } from './configuracion'
import type { Categoria, DatosReferencia, Referencia, Solicitud } from './tipos'

/** Textos de la tabla "Mensajes de validación" de la HU 007. */
export const MENSAJES = {
  falta: 'Agrega una referencia para completar esta sección.',
  telefono: 'Ingresa un número de teléfono válido.',
  incompleta: 'Completa los datos de esta referencia.',
  duplicada: 'Esta referencia ya está registrada.',
  guardada: 'Referencia guardada correctamente.',
  eliminar: '¿Deseas eliminar esta referencia?',
  completas: 'Completaste las referencias requeridas.',
}

export const soloDigitos = (texto: string) => texto.replace(/\D/g, '')

/** 55550101 se muestra como 5555-0101. */
export const formatoTelefono = (telefono: string) => {
  const digitos = soloDigitos(telefono).slice(0, 8)
  return digitos.length > 4 ? `${digitos.slice(0, 4)}-${digitos.slice(4)}` : digitos
}

export const esquemaReferencia = z
  .object({
    categoria: z.enum(['personal', 'bancaria', 'comercial']),
    nombre: z.string().trim(),
    producto: z.string().trim(),
    telefono: z.string().transform(soloDigitos),
  })
  .superRefine((datos, contexto) => {
    const error = (path: string, message: string) =>
      contexto.addIssue({ code: 'custom', path: [path], message })

    if (!datos.nombre) {
      error(
        'nombre',
        datos.categoria === 'personal'
          ? 'Escribe el nombre y los apellidos.'
          : datos.categoria === 'bancaria'
            ? 'Elige una institución financiera.'
            : 'Escribe el nombre de la empresa o comercio.',
      )
    } else if (datos.categoria === 'personal' && !/\s/.test(datos.nombre)) {
      error('nombre', 'Escribe también los apellidos.')
    }
    if (datos.categoria === 'bancaria' && !datos.producto) {
      error('producto', 'Escribe el producto o servicio que tienes ahí.')
    }
    if (datos.telefono.length !== 8) {
      error('telefono', `${MENSAJES.telefono} Debe tener 8 dígitos.`)
    }
  })

export type FormularioReferencia = z.input<typeof esquemaReferencia>

const normalizar = (texto = '') => texto.trim().replace(/\s+/g, ' ').toLocaleLowerCase('es')

/** Duplicado exacto dentro de la misma categoría. `idPropio` evita compararse consigo misma al editar. */
export const esDuplicada = (
  datos: DatosReferencia,
  existentes: Referencia[],
  idPropio?: string,
) =>
  existentes.some(
    (otra) =>
      otra.id !== idPropio &&
      otra.categoria === datos.categoria &&
      normalizar(otra.nombre) === normalizar(datos.nombre) &&
      normalizar(otra.producto) === normalizar(datos.producto) &&
      soloDigitos(otra.telefono) === soloDigitos(datos.telefono),
  )

export const referenciasDe = (solicitud: Solicitud, categoria: Categoria) =>
  solicitud.referencias.filter((referencia) => referencia.categoria === categoria)

export interface AvanceCategoria {
  categoria: Categoria
  registradas: number
  completa: boolean
  llena: boolean
}

export const avanceReferencias = (solicitud: Solicitud): AvanceCategoria[] =>
  categoriasPara(solicitud.tipoPersona).map(({ id }) => {
    const registradas = referenciasDe(solicitud, id).length
    return {
      categoria: id,
      registradas,
      completa: registradas >= LIMITES_REFERENCIAS.minimo,
      llena: registradas >= LIMITES_REFERENCIAS.maximo,
    }
  })

export const referenciasCompletas = (solicitud: Solicitud) =>
  avanceReferencias(solicitud).every((avance) => avance.completa)
