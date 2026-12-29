import { faLocationDot } from '@fortawesome/free-solid-svg-icons'
import { useState } from 'react'
import { Aviso } from '../componentes/Aviso'
import { Boton } from '../componentes/Boton'
import { Dialogo } from '../componentes/Dialogo'
import { ContenidoArchivo } from '../componentes/VistaPrevia'
import type { Archivo, Ubicacion } from '../dominio/tipos'
import { ubicacionDelDispositivo } from '../estado/prepararArchivo'

/** HU 006-02: la foto se ve antes de confirmarla y la fachada no se acepta sin ubicación. */
export function ConfirmarFoto({
  titulo,
  archivo,
  contenido,
  ubicacionInicial,
  pideUbicacion,
  alUsar,
  alTomarOtra,
  alCerrar,
}: {
  titulo: string
  archivo: Archivo
  contenido: Blob
  ubicacionInicial?: Ubicacion
  pideUbicacion: boolean
  alUsar: (ubicacion?: Ubicacion) => Promise<void>
  alTomarOtra: () => void
  alCerrar: () => void
}) {
  const [ubicacion, setUbicacion] = useState(ubicacionInicial)
  const [ocupado, setOcupado] = useState<'' | 'ubicando' | 'subiendo'>('')
  const [error, setError] = useState('')
  const falta = pideUbicacion && !ubicacion

  const intentar = async (estado: 'ubicando' | 'subiendo', accion: () => Promise<void>) => {
    setOcupado(estado)
    setError('')
    try {
      await accion()
    } catch (causa) {
      setError((causa as Error).message)
    }
    setOcupado('')
  }

  return (
    <Dialogo titulo={titulo} alCerrar={alCerrar} ancho="sm:max-w-2xl">
      <div className="flex flex-col gap-4">
        <ContenidoArchivo contenido={contenido} tipo={archivo.tipo} nombre={archivo.nombre} />

        {pideUbicacion &&
          (ubicacion ? (
            <Aviso modo="exito" titulo="Ya tenemos la ubicación del negocio">
              <p>
                Latitud {ubicacion.latitud.toFixed(4)}, longitud {ubicacion.longitud.toFixed(4)}.{' '}
                {ubicacion.origen === 'fotografia'
                  ? 'La tomamos de la fotografía.'
                  : 'La tomamos de tu dispositivo.'}
              </p>
            </Aviso>
          ) : (
            <Aviso modo="aviso" titulo="Falta la ubicación del negocio">
              <p>La foto no la trae. Si estás en el negocio, toca "Agregar ubicación".</p>
            </Aviso>
          ))}

        {error && <Aviso modo="error" titulo={error} />}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Boton visual="outlined" onClick={alTomarOtra} disabled={ocupado !== ''}>
            Tomar otra
          </Boton>
          {falta ? (
            <Boton
              icono={faLocationDot}
              cargando={ocupado === 'ubicando'}
              onClick={() =>
                intentar('ubicando', async () => setUbicacion(await ubicacionDelDispositivo()))
              }
            >
              Agregar ubicación
            </Boton>
          ) : (
            <Boton
              cargando={ocupado === 'subiendo'}
              onClick={() => intentar('subiendo', () => alUsar(ubicacion))}
            >
              Usar esta foto
            </Boton>
          )}
        </div>
      </div>
    </Dialogo>
  )
}
