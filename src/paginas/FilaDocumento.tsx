import {
  faCamera,
  faEye,
  faFileLines,
  faIdCard,
  faLocationDot,
  faReceipt,
  faStore,
  faTrashCan,
  faUpload,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useRef, useState } from 'react'
import { eliminarArchivo, guardarUbicacion, subirArchivo } from '../api/solicitudApi'
import { Aviso } from '../componentes/Aviso'
import { Boton, BotonIcono } from '../componentes/Boton'
import { Confirmar } from '../componentes/Confirmar'
import { Etiqueta } from '../componentes/Etiqueta'
import type { Modo } from '../componentes/GlifoEstado'
import { IconoTarjeta } from '../componentes/Marco'
import { VistaPrevia } from '../componentes/VistaPrevia'
import type { Requisito } from '../dominio/configuracion'
import { documentoDe, formatoTamano, validarArchivo } from '../dominio/documentos'
import type { Archivo, EstadoDocumento, RequisitoId, Ubicacion } from '../dominio/tipos'
import { useSolicitud } from '../estado/SolicitudContext'
import { prepararArchivo, ubicacionDeFoto, ubicacionDelDispositivo } from '../estado/prepararArchivo'
import { ConfirmarFoto } from './ConfirmarFoto'

const ICONOS: Record<RequisitoId, IconDefinition> = {
  patente: faFileLines,
  dpi: faIdCard,
  nombramiento: faFileLines,
  constancia: faReceipt,
  fachada: faStore,
  internas: faCamera,
  adicional: faFileLines,
}

const ESTADOS: Record<EstadoDocumento, { texto: string; modo: Modo | 'neutral' }> = {
  pendiente: { texto: 'Pendiente', modo: 'neutral' },
  cargado: { texto: 'Cargado', modo: 'info' },
  validado: { texto: 'Validado', modo: 'exito' },
  observado: { texto: 'Requiere reemplazo', modo: 'error' },
}

type Ventana =
  | { tipo: 'confirmar'; archivo: Archivo; contenido: File; ubicacion?: Ubicacion }
  | { tipo: 'ver'; archivo: Archivo }
  | { tipo: 'eliminar'; archivo: Archivo }

export function FilaDocumento({
  requisito,
  revisando,
}: {
  requisito: Requisito
  revisando: boolean
}) {
  const { solicitud, actualizar } = useSolicitud()
  const entrada = useRef<HTMLInputElement>(null)
  const [ventana, setVentana] = useState<Ventana | null>(null)
  const [ocupado, setOcupado] = useState<'' | 'subiendo' | 'ubicando'>('')
  const [error, setError] = useState('')

  const documento = documentoDe(solicitud, requisito.id)
  const { archivos, observacion } = documento
  const observado = documento.estado === 'observado'
  const faltaUbicacion =
    requisito.pideUbicacion && archivos.length > 0 && !documento.ubicacion && !observado
  const hayEspacio = archivos.length < requisito.maxArchivos
  const reemplaza = archivos.length > 0 && (observado || requisito.maxArchivos === 1)

  const elegir = () => {
    setError('')
    entrada.current?.click()
  }

  const recibir = async (original: File) => {
    setOcupado('subiendo')
    setError('')
    try {
      const { tipo, ...datos } = await prepararArchivo(original)
      const problema = validarArchivo({ ...datos, tipo }, requisito, solicitud)
      if (problema || !tipo) {
        setError(problema ?? 'Este archivo no se puede usar.')
        return
      }
      const archivo: Archivo = { ...datos, tipo }
      if (requisito.esFoto) {
        const ubicacion = requisito.pideUbicacion ? await ubicacionDeFoto(original) : undefined
        setVentana({ tipo: 'confirmar', archivo, contenido: original, ubicacion })
        return
      }
      await actualizar(subirArchivo(requisito.id, archivo, original))
    } catch (causa) {
      setError((causa as Error).message || 'No pudimos subir el archivo. Inténtalo otra vez.')
    } finally {
      setOcupado('')
    }
  }

  const capturarUbicacion = async () => {
    setOcupado('ubicando')
    setError('')
    try {
      await actualizar(guardarUbicacion(requisito.id, await ubicacionDelDispositivo()))
    } catch (causa) {
      setError((causa as Error).message)
    } finally {
      setOcupado('')
    }
  }

  const estado = ESTADOS[documento.estado]
  const textoBoton = reemplaza
    ? 'Reemplazar'
    : requisito.esFoto
      ? archivos.length > 0
        ? 'Agregar otra foto'
        : 'Tomar foto'
      : archivos.length > 0
        ? 'Agregar otro archivo'
        : 'Subir archivo'

  return (
    <li
      id={`documento-${requisito.id}`}
      tabIndex={-1}
      className={`flex flex-col gap-4 rounded-xl border bg-white p-4 sm:p-5 ${observado ? 'border-rojo-700' : 'border-gris-200'}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex min-w-0 flex-1 gap-4">
          <IconoTarjeta icono={ICONOS[requisito.id]} />
          <div className="min-w-0">
            <h3 className="font-bold">
              {requisito.titulo}
              {requisito.obligatorio ? (
                <>
                  <span aria-hidden="true" className="text-rojo-700">
                    {' '}
                    *
                  </span>
                  <span className="sr-only"> (obligatorio)</span>
                </>
              ) : (
                <span className="font-normal text-gris-700"> (Opcional)</span>
              )}
            </h3>
            <p className="text-gris-700">{requisito.ayuda}</p>
          </div>
        </div>
        <div role="status" className="shrink-0">
          {ocupado === 'subiendo' ? (
            <Etiqueta modo="neutral">Subiendo…</Etiqueta>
          ) : revisando && archivos.length > 0 ? (
            <Etiqueta modo="neutral">Revisando…</Etiqueta>
          ) : faltaUbicacion ? (
            <Etiqueta modo="aviso">Falta la ubicación</Etiqueta>
          ) : (
            <Etiqueta modo={estado.modo}>{estado.texto}</Etiqueta>
          )}
        </div>
      </div>

      {observacion && (
        <Aviso modo="error" titulo={observacion.motivo}>
          <p>{observacion.accion}</p>
        </Aviso>
      )}

      {archivos.length > 0 && (
        <ul className="flex flex-col gap-2">
          {archivos.map((archivo) => (
            <li key={archivo.id} className="flex items-center gap-2 rounded-md bg-gris-100 p-2 pl-4">
              <p className="min-w-0 flex-1 truncate" title={archivo.nombre}>
                {archivo.nombre}{' '}
                <span className="text-sm text-gris-700">{formatoTamano(archivo.tamano)}</span>
              </p>
              <BotonIcono
                etiqueta={`Ver ${archivo.nombre}`}
                icono={faEye}
                onClick={() => setVentana({ tipo: 'ver', archivo })}
              />
              <BotonIcono
                etiqueta={`Eliminar ${archivo.nombre}`}
                icono={faTrashCan}
                disabled={revisando}
                onClick={() => setVentana({ tipo: 'eliminar', archivo })}
              />
            </li>
          ))}
        </ul>
      )}

      {documento.ubicacion && (
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md bg-siembras-50 px-4 py-3 text-siembras-900">
          <FontAwesomeIcon icon={faLocationDot} className="text-siembras-700" />
          <strong>Ubicación del negocio guardada</strong>
          <span>
            Latitud {documento.ubicacion.latitud.toFixed(4)}, longitud{' '}
            {documento.ubicacion.longitud.toFixed(4)}
          </span>
        </p>
      )}

      {error && <Aviso modo="error" titulo={error} />}

      {(faltaUbicacion || hayEspacio || reemplaza) && (
        <div className="flex flex-col gap-3 sm:flex-row">
          {faltaUbicacion && (
            <Boton
              visual="tonal"
              icono={faLocationDot}
              onClick={capturarUbicacion}
              cargando={ocupado === 'ubicando'}
            >
              Agregar ubicación
            </Boton>
          )}
          <Boton
            visual={archivos.length === 0 || observado ? 'tonal' : 'outlined'}
            icono={requisito.esFoto ? faCamera : faUpload}
            onClick={elegir}
            disabled={revisando || ocupado !== ''}
            aria-label={`${textoBoton}: ${requisito.titulo}`}
          >
            {textoBoton}
          </Boton>
        </div>
      )}

      <input
        ref={entrada}
        type="file"
        hidden
        data-requisito={requisito.id}
        accept={requisito.esFoto ? 'image/jpeg' : 'image/jpeg,application/pdf'}
        capture={requisito.esFoto ? 'environment' : undefined}
        onChange={(evento) => {
          const elegido = evento.target.files?.[0]
          evento.target.value = ''
          if (elegido) void recibir(elegido)
        }}
      />

      {ventana?.tipo === 'confirmar' && (
        <ConfirmarFoto
          titulo={requisito.titulo}
          archivo={ventana.archivo}
          contenido={ventana.contenido}
          ubicacionInicial={ventana.ubicacion}
          pideUbicacion={Boolean(requisito.pideUbicacion)}
          alUsar={async (ubicacion) => {
            await actualizar(
              subirArchivo(requisito.id, ventana.archivo, ventana.contenido, ubicacion),
            )
            setVentana(null)
          }}
          alTomarOtra={() => {
            setVentana(null)
            elegir()
          }}
          alCerrar={() => setVentana(null)}
        />
      )}
      {ventana?.tipo === 'ver' && (
        <VistaPrevia archivo={ventana.archivo} alCerrar={() => setVentana(null)} />
      )}
      {ventana?.tipo === 'eliminar' && (
        <Confirmar
          titulo="¿Deseas eliminar este archivo?"
          accion="Eliminar"
          alConfirmar={() => actualizar(eliminarArchivo(requisito.id, ventana.archivo.id))}
          alCerrar={() => setVentana(null)}
        >
          <p className="wrap-anywhere">
            <strong>{ventana.archivo.nombre}</strong>. Tendrás que subirlo de nuevo si lo necesitas.
          </p>
        </Confirmar>
      )}
    </li>
  )
}
