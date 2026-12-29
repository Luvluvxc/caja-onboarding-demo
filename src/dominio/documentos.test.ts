import { describe, expect, it } from 'vitest'
import { solicitudInicial } from '../api/datosIniciales'
import { REQUISITOS, requisitosPara } from './configuracion'
import { avanceDocumentos, detectarTipo, validarArchivo } from './documentos'
import { pendientesDeEnvio } from './envio'
import type { EstadoDocumento, Solicitud } from './tipos'

const requisito = (id: string) => REQUISITOS.find((r) => r.id === id)!
const archivo = { tamano: 1000, tipo: 'image/jpeg' as const, huella: 'a' }

const conDocumentos = (estado: EstadoDocumento): Solicitud => ({
  ...solicitudInicial(),
  documentos: requisitosPara('individual')
    .filter((r) => r.obligatorio)
    .map((r) => ({
      requisito: r.id,
      estado,
      archivos: [{ ...archivo, id: r.id, nombre: `${r.id}.jpg`, huella: r.id }],
      ubicacion: r.pideUbicacion
        ? { latitud: 14.6, longitud: -90.8, origen: 'dispositivo' as const }
        : undefined,
    })),
})

describe('HU 006: archivos', () => {
  it('reconoce el tipo por su contenido', () => {
    expect(detectarTipo(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe('image/jpeg')
    expect(detectarTipo(new TextEncoder().encode('%PDF-1.7'))).toBe('application/pdf')
    expect(detectarTipo(new TextEncoder().encode('MZ otro'))).toBeNull()
  })

  it('rechaza formato, tamaño, vacíos y repetidos', () => {
    const solicitud = conDocumentos('cargado')
    const validar = (cambio: object, id = 'adicional') =>
      validarArchivo({ ...archivo, ...cambio }, requisito(id), solicitud)

    expect(validar({})).toBeNull()
    expect(validar({ tamano: 0 })).toContain('vacío')
    expect(validar({ tamano: 10 * 1024 * 1024 + 1 })).toContain('10 MB')
    expect(validar({ tipo: null })).toContain('JPG o PDF')
    expect(validar({ tipo: 'application/pdf' }, 'fachada')).toContain('fotografía')
    expect(validar({ huella: 'dpi' })).toContain('DPI')
  })
})

describe('HU 006-02 y 006-03: avance del expediente', () => {
  it('no cuenta la fachada si le falta la ubicación', () => {
    const solicitud = conDocumentos('cargado')
    solicitud.documentos.find((d) => d.requisito === 'fachada')!.ubicacion = undefined
    const avance = avanceDocumentos(solicitud)
    expect(avance.pendientes.map((r) => r.id)).toEqual(['fachada'])
    expect(avance.puedeRevisar).toBe(false)
  })

  it('cargado permite revisar, pero no es lo mismo que aprobado', () => {
    expect(avanceDocumentos(conDocumentos('cargado'))).toMatchObject({
      puedeRevisar: true,
      aprobado: false,
    })
    expect(avanceDocumentos(conDocumentos('validado'))).toMatchObject({
      puedeRevisar: false,
      aprobado: true,
    })
  })

  it('un documento observado baja el avance y bloquea la revisión', () => {
    const solicitud = conDocumentos('validado')
    solicitud.documentos[0]!.estado = 'observado'
    expect(avanceDocumentos(solicitud)).toMatchObject({
      porcentaje: 80,
      puedeRevisar: false,
      aprobado: false,
    })
  })
})

describe('HU 008: qué impide enviar', () => {
  it('lista lo que falta y queda vacía cuando todo está listo', () => {
    expect(pendientesDeEnvio(solicitudInicial()).map((p) => p.ruta)).toEqual([
      '/documentos',
      '/referencias',
    ])
    const solicitud = conDocumentos('validado')
    solicitud.referencias = (['personal', 'bancaria', 'comercial'] as const).map((categoria) => ({
      id: categoria,
      categoria,
      nombre: 'Ejemplo Uno',
      telefono: '55550101',
    }))
    expect(pendientesDeEnvio(solicitud)).toEqual([])
  })
})
