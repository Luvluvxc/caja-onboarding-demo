import { describe, expect, it } from 'vitest'
import { solicitudInicial } from '../api/datosIniciales'
import {
  avanceReferencias,
  esDuplicada,
  esquemaReferencia,
  formatoTelefono,
  referenciasCompletas,
} from './referencias'
import type { Referencia } from './tipos'

const ana: Referencia = {
  id: '1',
  categoria: 'personal',
  nombre: 'Ana Ejemplo',
  telefono: '55550101',
}
const errores = (datos: object) => {
  const resultado = esquemaReferencia.safeParse({ producto: '', ...datos })
  return resultado.success ? [] : resultado.error.issues.map((error) => error.path[0])
}

describe('HU 007: validación de una referencia', () => {
  it('acepta una referencia personal completa y limpia el teléfono', () => {
    const resultado = esquemaReferencia.parse({
      categoria: 'personal',
      nombre: ' Ana Ejemplo ',
      producto: '',
      telefono: '5555-0101',
    })
    expect(resultado).toMatchObject({ nombre: 'Ana Ejemplo', telefono: '55550101' })
  })

  it('pide apellidos, producto y teléfono de 8 dígitos', () => {
    expect(errores({ categoria: 'personal', nombre: 'Ana', telefono: '55550101' })).toEqual([
      'nombre',
    ])
    expect(errores({ categoria: 'bancaria', nombre: 'BAC', telefono: '5555010' })).toEqual([
      'producto',
      'telefono',
    ])
    expect(errores({ categoria: 'comercial', nombre: '', telefono: '' })).toEqual([
      'nombre',
      'telefono',
    ])
  })

  it('da formato al teléfono', () => {
    expect(formatoTelefono('55550101')).toBe('5555-0101')
    expect(formatoTelefono('5555-01019')).toBe('5555-0101')
    expect(formatoTelefono('555')).toBe('555')
  })
})

describe('HU 007: duplicados', () => {
  it('detecta la misma referencia aunque cambien espacios o mayúsculas', () => {
    expect(esDuplicada({ ...ana, nombre: ' ANA  ejemplo' }, [ana])).toBe(true)
  })
  it('permite el mismo contacto en otra categoría y al editarse a sí misma', () => {
    expect(esDuplicada({ ...ana, categoria: 'comercial' }, [ana])).toBe(false)
    expect(esDuplicada(ana, [ana], '1')).toBe(false)
  })
})

describe('HU 007: avance', () => {
  it('se completa con una referencia por categoría', () => {
    const solicitud = solicitudInicial()
    expect(referenciasCompletas(solicitud)).toBe(false)
    solicitud.referencias = [
      ana,
      { ...ana, id: '2', categoria: 'bancaria', producto: 'Ahorro' },
      { ...ana, id: '3', categoria: 'comercial' },
    ]
    expect(referenciasCompletas(solicitud)).toBe(true)
  })
  it('no pide referencias personales a una persona jurídica', () => {
    const categorias = avanceReferencias(solicitudInicial('juridica')).map((a) => a.categoria)
    expect(categorias).toEqual(['bancaria', 'comercial'])
  })
})
