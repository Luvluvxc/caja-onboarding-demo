import type { Solicitud, TipoPersona } from '../dominio/tipos'

/** Datos ficticios. Nada de esto corresponde a una persona o negocio real. */
export const solicitudInicial = (tipoPersona: TipoPersona = 'individual'): Solicitud => ({
  id: crypto.randomUUID(),
  creada: new Date().toISOString(),
  tipoPersona,
  fase: 'conformacion',
  representante: {
    nombre: 'María Ejemplo Prueba',
    dpi: '0000 00000 0101',
    telefono: '55550100',
    correo: 'maria@example.com',
  },
  negocio: {
    nombre: tipoPersona === 'individual' ? 'Tienda La Muestra' : 'Comercial La Muestra, S. A.',
    nit: '000000-0',
    direccion: '1a. calle 1-01, zona 1',
    municipio: 'Chimaltenango, Chimaltenango',
    actividad: 'Tienda de productos de consumo diario',
  },
  canal: 'Página web',
  promotor: 'Pedro Ejemplo',
  documentos: [],
  referencias: [],
  bitacora: [],
})
