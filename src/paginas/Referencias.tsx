import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowLeft,
  faArrowRight,
  faBuildingColumns,
  faPen,
  faPlus,
  faStore,
  faTrashCan,
  faUser,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { eliminarReferencia, guardarBorrador } from '../api/solicitudApi'
import { Aviso } from '../componentes/Aviso'
import { Boton, BotonIcono, EnlaceBoton } from '../componentes/Boton'
import { Confirmar } from '../componentes/Confirmar'
import { Etiqueta } from '../componentes/Etiqueta'
import { BarraAcciones, IconoTarjeta, Marco, Tarjeta } from '../componentes/Marco'
import { LIMITES_REFERENCIAS, categoriasPara } from '../dominio/configuracion'
import { formatoFecha, venceBorrador } from '../dominio/envio'
import {
  MENSAJES,
  avanceReferencias,
  formatoTelefono,
  referenciasCompletas,
  referenciasDe,
} from '../dominio/referencias'
import type { Categoria, Referencia } from '../dominio/tipos'
import { useSolicitud } from '../estado/SolicitudContext'
import { useVolverAlResumen } from '../estado/useVolverAlResumen'
import { FormularioReferencia } from './FormularioReferencia'

const ICONOS: Record<Categoria, IconDefinition> = {
  personal: faUser,
  bancaria: faBuildingColumns,
  comercial: faStore,
}

type Ventana =
  | { tipo: 'nueva'; categoria: Categoria }
  | { tipo: 'editar'; referencia: Referencia }
  | { tipo: 'eliminar'; referencia: Referencia }

export function Referencias() {
  const { solicitud, actualizar } = useSolicitud()
  const navegar = useNavigate()
  const volver = useVolverAlResumen()
  const [ventana, setVentana] = useState<Ventana | null>(null)
  const [guardadaEn, setGuardadaEn] = useState<Categoria | null>(null)
  const [mostrarFaltantes, setMostrarFaltantes] = useState(false)
  const [borrador, setBorrador] = useState<'' | 'guardando' | 'guardado'>('')

  const { minimo, maximo } = LIMITES_REFERENCIAS
  const categorias = categoriasPara(solicitud.tipoPersona)
  const avance = avanceReferencias(solicitud)
  const completas = referenciasCompletas(solicitud)

  const abrir = (nueva: Ventana) => {
    setGuardadaEn(null)
    setBorrador('')
    setVentana(nueva)
  }

  const guardarAvances = async () => {
    setBorrador('guardando')
    await actualizar(guardarBorrador())
    setBorrador('guardado')
  }

  const continuar = () => {
    const faltante = avance.find((a) => !a.completa)
    if (!faltante) {
      void navegar('/resumen')
      return
    }
    setMostrarFaltantes(true)
    document.getElementById(`agregar-${faltante.categoria}`)?.focus()
  }

  return (
    <Marco
      paso={4}
      titulo="Referencias"
      descripcion="Personas y empresas que te conocen y pueden hablar de ti."
    >
      <Aviso
        modo="info"
        titulo={`Registra al menos ${minimo} por categoría. Puedes agregar hasta ${maximo}.`}
      >
        <p>Usaremos estos datos solo para verificar tus referencias.</p>
      </Aviso>

      {categorias.map((categoria) => {
        const referencias = referenciasDe(solicitud, categoria.id)
        const { completa, llena, registradas } = avance.find((a) => a.categoria === categoria.id)!
        const falta = mostrarFaltantes && !completa

        return (
          <Tarjeta
            key={categoria.id}
            aria-labelledby={`titulo-${categoria.id}`}
            className={falta ? 'border-rojo-700' : ''}
          >
            <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
              <div className="flex gap-4">
                <IconoTarjeta icono={ICONOS[categoria.id]} />
                <div className="flex flex-col gap-3">
                  <div>
                    <h2 id={`titulo-${categoria.id}`} className="text-lg leading-7 font-bold">
                      {categoria.titulo}
                    </h2>
                    <p className="text-gris-700">{categoria.descripcion}</p>
                  </div>
                  <Etiqueta modo={completa ? 'exito' : 'aviso'}>
                    {completa ? 'Completa' : 'Pendiente'} ({registradas} de {maximo})
                  </Etiqueta>
                </div>
              </div>

              <div className="flex min-w-0 flex-col gap-3">
                {guardadaEn === categoria.id && <Aviso modo="exito" titulo={MENSAJES.guardada} />}

                {referencias.length > 0 && (
                  <ul className="flex flex-col gap-3">
                    {referencias.map((referencia) => (
                      <li
                        key={referencia.id}
                        className="flex items-center gap-3 rounded-md border border-gris-200 p-3 pl-4"
                      >
                        <div className="grid min-w-0 flex-1 gap-x-4 gap-y-1 sm:grid-cols-3">
                          <p
                            className={`font-semibold wrap-anywhere ${referencia.producto ? '' : 'sm:col-span-2'}`}
                          >
                            {referencia.nombre}
                          </p>
                          {referencia.producto && (
                            <p className="wrap-anywhere text-gris-700">{referencia.producto}</p>
                          )}
                          <p>
                            <span className="sr-only">Teléfono: </span>
                            {formatoTelefono(referencia.telefono)}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <BotonIcono
                            etiqueta={`Editar ${referencia.nombre}`}
                            icono={faPen}
                            onClick={() => abrir({ tipo: 'editar', referencia })}
                          />
                          <BotonIcono
                            etiqueta={`Eliminar ${referencia.nombre}`}
                            icono={faTrashCan}
                            onClick={() => abrir({ tipo: 'eliminar', referencia })}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {!llena && (
                  <button
                    type="button"
                    id={`agregar-${categoria.id}`}
                    aria-describedby={falta ? `falta-${categoria.id}` : undefined}
                    onClick={() => abrir({ tipo: 'nueva', categoria: categoria.id })}
                    className={`flex min-h-14 items-center justify-center gap-2 rounded-md border-2 border-dashed px-4 py-3 font-bold transition-colors ${
                      falta
                        ? 'border-rojo-700 bg-rojo-50 text-rojo-700'
                        : 'border-siembras-600 text-bosque-500 hover:bg-siembras-50'
                    }`}
                  >
                    <FontAwesomeIcon icon={faPlus} />
                    {registradas > 0 ? 'Agregar otra' : 'Agregar'} {categoria.singular}
                    {completa && <span className="font-normal text-gris-700">(opcional)</span>}
                  </button>
                )}
                {falta && (
                  <p id={`falta-${categoria.id}`} role="alert" className="text-rojo-700">
                    {MENSAJES.falta}
                  </p>
                )}
              </div>
            </div>
          </Tarjeta>
        )
      })}

      {completas && <Aviso modo="exito" titulo={MENSAJES.completas} />}
      {borrador === 'guardado' && (
        <Aviso
          modo="exito"
          titulo={`Borrador guardado. Tienes hasta el ${formatoFecha(venceBorrador(solicitud))} para completarlo.`}
        />
      )}

      <BarraAcciones
        izquierda={
          !volver && (
            <EnlaceBoton to="/documentos" icono={faArrowLeft}>
              Atrás
            </EnlaceBoton>
          )
        }
      >
        <Boton visual="outlined" onClick={guardarAvances} cargando={borrador === 'guardando'}>
          Guardar avances
        </Boton>
        <Boton iconoDerecho={faArrowRight} onClick={continuar}>
          {volver ? 'Volver al resumen' : 'Continuar'}
        </Boton>
      </BarraAcciones>

      {(ventana?.tipo === 'nueva' || ventana?.tipo === 'editar') && (
        <FormularioReferencia
          categoriaInicial={
            ventana.tipo === 'nueva' ? ventana.categoria : ventana.referencia.categoria
          }
          referencia={ventana.tipo === 'editar' ? ventana.referencia : undefined}
          alGuardar={(categoria) => {
            setGuardadaEn(categoria)
            setVentana(null)
          }}
          alCerrar={() => setVentana(null)}
        />
      )}

      {ventana?.tipo === 'eliminar' && (
        <Confirmar
          titulo={MENSAJES.eliminar}
          accion="Eliminar"
          alConfirmar={() => actualizar(eliminarReferencia(ventana.referencia.id))}
          alCerrar={() => setVentana(null)}
        >
          <p>
            <strong>{ventana.referencia.nombre}</strong>,{' '}
            {formatoTelefono(ventana.referencia.telefono)}
          </p>
        </Confirmar>
      )}
    </Marco>
  )
}
