import {
  faArrowLeft,
  faBuilding,
  faFileLines,
  faRoute,
  faUser,
  faUserGroup,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons'
import { useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { enviarSolicitud } from '../api/solicitudApi'
import { Aviso } from '../componentes/Aviso'
import { Boton, EnlaceBoton } from '../componentes/Boton'
import { Casilla } from '../componentes/Casilla'
import { Etiqueta } from '../componentes/Etiqueta'
import { BarraAcciones, IconoTarjeta, Marco, Tarjeta } from '../componentes/Marco'
import { VERSION_CONDICIONES, categoriasPara, requisitosPara } from '../dominio/configuracion'
import { avanceDocumentos, documentoDe } from '../dominio/documentos'
import { pendientesDeEnvio } from '../dominio/envio'
import { formatoTelefono, referenciasDe } from '../dominio/referencias'
import type { EstadoDocumento } from '../dominio/tipos'
import { useSolicitud } from '../estado/SolicitudContext'
import { Condiciones } from './Condiciones'

const TEXTO_ESTADO: Record<
  EstadoDocumento,
  { texto: string; modo: 'neutral' | 'info' | 'exito' | 'error' }
> = {
  pendiente: { texto: 'Sin archivo', modo: 'neutral' },
  cargado: { texto: 'Cargado, sin revisar', modo: 'info' },
  validado: { texto: 'Validado', modo: 'exito' },
  observado: { texto: 'Requiere reemplazo', modo: 'error' },
}

function Seccion({
  id,
  titulo,
  icono,
  corregir,
  children,
}: {
  id: string
  titulo: string
  icono: IconDefinition
  corregir?: string
  children: ReactNode
}) {
  return (
    <Tarjeta aria-labelledby={id}>
      <div className="mb-4 flex items-center gap-4">
        <IconoTarjeta icono={icono} />
        <h2 id={id} className="flex-1 text-lg leading-7 font-bold">
          {titulo}
        </h2>
        {corregir && (
          <Link
            to={`${corregir}?volver=resumen`}
            className="flex min-h-12 items-center px-2 font-bold text-bosque-500 underline"
          >
            Corregir<span className="sr-only"> {titulo.toLowerCase()}</span>
          </Link>
        )}
      </div>
      {children}
    </Tarjeta>
  )
}

function Datos({ filas }: { filas: [string, string][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      {filas.map(([nombre, valor]) => (
        <div key={nombre}>
          <dt className="text-sm text-gris-700">{nombre}</dt>
          <dd className="font-semibold wrap-anywhere">{valor}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Resumen() {
  const { solicitud, actualizar } = useSolicitud()
  const navegar = useNavigate()
  const [acepta, setAcepta] = useState(false)
  const [verCondiciones, setVerCondiciones] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  // El estado de React tarda un render en deshabilitar el botón; esto frena el segundo toque al instante.
  const enCurso = useRef(false)

  const { representante, negocio } = solicitud
  const documentos = avanceDocumentos(solicitud)
  const pendientes = pendientesDeEnvio(solicitud)
  const lista = pendientes.length === 0

  const enviar = async () => {
    if (enCurso.current) return
    enCurso.current = true
    setEnviando(true)
    setError('')
    try {
      await actualizar(enviarSolicitud(VERSION_CONDICIONES))
      void navegar('/enviada', { replace: true })
    } catch (causa) {
      setError((causa as Error).message)
      setEnviando(false)
    } finally {
      enCurso.current = false
    }
  }

  return (
    <Marco
      paso={5}
      titulo="Revisa y envía tu solicitud"
      descripcion="Este es el último paso. Confirma que todo esté bien antes de enviar."
    >
      {lista ? (
        <Aviso modo="exito" titulo="Tu solicitud está lista para enviarse" />
      ) : (
        <Aviso modo="aviso" titulo="Todavía no puedes enviar tu solicitud">
          <ul className="flex flex-col gap-2">
            {pendientes.map((pendiente) => (
              <li key={pendiente.texto}>
                {pendiente.texto}{' '}
                <Link to={`${pendiente.ruta}?volver=resumen`} className="font-bold underline">
                  Completar
                </Link>
              </li>
            ))}
          </ul>
        </Aviso>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_24rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <Seccion id="r-negocio" titulo="Negocio" icono={faBuilding} corregir="/datos-negocio">
            <Datos
              filas={[
                ['Nombre del negocio', negocio.nombre],
                ['NIT', negocio.nit],
                ['Dirección', negocio.direccion],
                ['Municipio', negocio.municipio],
                ['Actividad', negocio.actividad],
              ]}
            />
          </Seccion>

          <Seccion
            id="r-representante"
            titulo="Representante"
            icono={faUser}
            corregir="/datos-personales"
          >
            <Datos
              filas={[
                ['Nombre completo', representante.nombre],
                ['DPI', representante.dpi],
                ['Teléfono', formatoTelefono(representante.telefono)],
                ['Correo', representante.correo],
              ]}
            />
          </Seccion>

          <Seccion id="r-referencias" titulo="Referencias" icono={faUserGroup} corregir="/referencias">
            <div className="flex flex-col gap-4">
              {categoriasPara(solicitud.tipoPersona).map((categoria) => {
                const referencias = referenciasDe(solicitud, categoria.id)
                return (
                  <div key={categoria.id}>
                    <h3 className="text-sm text-gris-700">{categoria.titulo}</h3>
                    {referencias.length === 0 ? (
                      <p>Sin registrar</p>
                    ) : (
                      <ul>
                        {referencias.map((referencia) => (
                          <li key={referencia.id} className="wrap-anywhere">
                            <strong className="font-semibold">{referencia.nombre}</strong>
                            {referencia.producto && `, ${referencia.producto}`},{' '}
                            {formatoTelefono(referencia.telefono)}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )
              })}
            </div>
          </Seccion>

          <Seccion id="r-canal" titulo="Canal y promotor" icono={faRoute}>
            <Datos
              filas={[
                ['Canal de origen', solicitud.canal],
                ['Promotor asignado', solicitud.promotor],
              ]}
            />
          </Seccion>
        </div>

        {/* HU 008: el estado de los documentos va aparte de los datos que escribió la persona. */}
        <Seccion
          id="r-documentos"
          titulo="Estado de tus documentos"
          icono={faFileLines}
          corregir="/documentos"
        >
          <dl className="mb-4 grid grid-cols-2 gap-3 text-center">
            <div className="flex flex-col-reverse rounded-md bg-gris-100 p-3">
              <dt className="text-sm text-gris-700">Cargados</dt>
              <dd className="text-xl font-bold">
                {documentos.cargados} de {documentos.total}
              </dd>
            </div>
            <div className="flex flex-col-reverse rounded-md bg-siembras-100 p-3">
              <dt className="text-sm text-gris-700">Validados</dt>
              <dd className="text-xl font-bold">
                {documentos.validados} de {documentos.total}
              </dd>
            </div>
          </dl>
          <ul className="divide-y divide-gris-200">
            {requisitosPara(solicitud.tipoPersona)
              .filter(
                (requisito) =>
                  requisito.obligatorio || documentoDe(solicitud, requisito.id).archivos.length > 0,
              )
              .map((requisito) => {
                const estado = TEXTO_ESTADO[documentoDe(solicitud, requisito.id).estado]
                return (
                  <li key={requisito.id} className="flex flex-col gap-2 py-3">
                    {requisito.titulo}
                    <Etiqueta modo={estado.modo}>{estado.texto}</Etiqueta>
                  </li>
                )
              })}
          </ul>
        </Seccion>
      </div>

      <Tarjeta aria-labelledby="r-condiciones">
        <h2 id="r-condiciones" className="text-lg font-bold">
          Condiciones
        </h2>
        <p className="mt-1">
          Antes de enviar, lee las{' '}
          <button
            type="button"
            className="font-bold text-bosque-500 underline"
            onClick={() => setVerCondiciones(true)}
          >
            condiciones completas
          </button>
          .
        </p>
        <Casilla
          checked={acepta}
          disabled={enviando}
          onChange={(evento) => setAcepta(evento.target.checked)}
        >
          Leí y acepto las condiciones, y confirmo que la información que di es verdadera.
        </Casilla>
      </Tarjeta>

      {error && (
        <Aviso modo="error" titulo={error}>
          <p>Revisa tu conexión y toca otra vez "Aceptar y enviar solicitud".</p>
        </Aviso>
      )}

      <BarraAcciones
        izquierda={
          <EnlaceBoton to="/referencias" icono={faArrowLeft}>
            Atrás
          </EnlaceBoton>
        }
      >
        <div className="flex flex-col gap-2 sm:items-end">
          <Boton
            onClick={enviar}
            cargando={enviando}
            disabled={!lista || !acepta}
            aria-describedby={lista && acepta ? undefined : 'motivo-enviar'}
          >
            {enviando ? 'Enviando solicitud' : 'Aceptar y enviar solicitud'}
          </Boton>
          {!(lista && acepta) && (
            <p id="motivo-enviar" className="text-sm text-gris-700">
              {lista
                ? 'Marca la casilla de condiciones para enviar.'
                : 'Completa lo que falta para poder enviar.'}
            </p>
          )}
        </div>
      </BarraAcciones>

      {verCondiciones && <Condiciones alCerrar={() => setVerCondiciones(false)} />}
    </Marco>
  )
}
