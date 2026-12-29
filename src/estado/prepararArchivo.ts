import type { Archivo, Ubicacion } from '../dominio/tipos'
import { detectarTipo } from '../dominio/documentos'

const huellaDe = async (contenido: ArrayBuffer) => {
  const resumen = await crypto.subtle.digest('SHA-256', contenido)
  return Array.from(new Uint8Array(resumen), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** Lee el archivo una vez y saca lo que las validaciones necesitan. */
export const prepararArchivo = async (
  original: File,
): Promise<Omit<Archivo, 'tipo'> & { tipo: Archivo['tipo'] | null }> => {
  const contenido = await original.arrayBuffer()
  return {
    id: crypto.randomUUID(),
    nombre: original.name,
    tamano: original.size,
    tipo: detectarTipo(new Uint8Array(contenido.slice(0, 8))),
    huella: await huellaDe(contenido),
  }
}

/** HU 006-02: primero la ubicación que trae la foto (EXIF). */
export const ubicacionDeFoto = async (foto: Blob): Promise<Ubicacion | undefined> => {
  try {
    const { default: exifr } = await import('exifr')
    const gps = await exifr.gps(foto)
    if (!gps || !Number.isFinite(gps.latitude) || !Number.isFinite(gps.longitude)) return undefined
    return { latitud: gps.latitude, longitud: gps.longitude, origen: 'fotografia' }
  } catch {
    return undefined
  }
}

/** Si la foto no la trae, se le pide al teléfono o a la computadora. */
export const ubicacionDelDispositivo = () =>
  new Promise<Ubicacion>((resolver, rechazar) => {
    if (!('geolocation' in navigator)) {
      rechazar(new Error('Este dispositivo no puede dar tu ubicación.'))
      return
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolver({ latitud: coords.latitude, longitud: coords.longitude, origen: 'dispositivo' }),
      (error) =>
        rechazar(
          new Error(
            error.code === error.PERMISSION_DENIED
              ? 'No diste permiso para usar tu ubicación. Actívalo en tu navegador y vuelve a intentar.'
              : 'No pudimos obtener tu ubicación. Revisa que el GPS esté encendido y vuelve a intentar.',
          ),
        ),
      { enableHighAccuracy: true, timeout: 15_000 },
    )
  })
