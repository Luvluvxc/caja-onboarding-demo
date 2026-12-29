import { faCheck, faCopy } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useState } from 'react'
import { Navigate } from 'react-router'
import { Boton } from '../componentes/Boton'
import { Marco, Tarjeta } from '../componentes/Marco'
import { formatoFechaHora } from '../dominio/envio'
import { useSolicitud } from '../estado/SolicitudContext'

export function Enviada() {
  const { solicitud } = useSolicitud()
  const [copia, setCopia] = useState<'' | 'lista' | 'fallo'>('')
  const { envio } = solicitud

  if (!envio) return <Navigate to="/documentos" replace />

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(envio.numero)
      setCopia('lista')
    } catch {
      setCopia('fallo')
    }
  }

  return (
    <Marco paso={5} titulo="Solicitud enviada" descripcion="Guarda tu número para darle seguimiento.">
      <Tarjeta className="flex flex-col items-center gap-6 py-10 text-center">
        <span
          aria-hidden="true"
          className="flex size-20 items-center justify-center rounded-full bg-siembras-200 text-4xl text-siembras-700"
        >
          <FontAwesomeIcon icon={faCheck} />
        </span>
        <div>
          <p className="text-gris-700">Número de solicitud</p>
          <p className="text-[2rem] leading-10 font-bold">{envio.numero}</p>
        </div>
        <p className="max-w-xl text-lg leading-7">
          Tu solicitud <strong>{envio.numero}</strong> ha sido enviada con éxito, y se encuentra en
          periodo de evaluación. Puedes consultar los avances en el apartado "Mi solicitud".
        </p>
        <dl className="grid gap-4 text-left sm:grid-cols-2 sm:gap-12">
          <div>
            <dt className="text-sm text-gris-700">Fase actual</dt>
            <dd className="font-semibold">Evaluación del expediente</dd>
          </div>
          <div>
            <dt className="text-sm text-gris-700">Fecha de envío</dt>
            <dd className="font-semibold">{formatoFechaHora(envio.fecha)}</dd>
          </div>
        </dl>
        <Boton visual="outlined" icono={faCopy} onClick={copiar}>
          {copia === 'lista' ? 'Número copiado' : 'Copiar número'}
        </Boton>
        <p role="status" className={copia === 'fallo' ? 'text-rojo-700' : 'sr-only'}>
          {copia === 'lista' && 'Número copiado'}
          {copia === 'fallo' && 'No se pudo copiar. Anota el número, por favor.'}
        </p>
      </Tarjeta>
    </Marco>
  )
}
