import { useEffect, useState } from 'react'
import { leerArchivo } from '../api/archivosLocales'
import type { Archivo } from '../dominio/tipos'
import { Aviso } from './Aviso'
import { Dialogo } from './Dialogo'

export function ContenidoArchivo({
  contenido,
  tipo,
  nombre,
}: {
  contenido: Blob
  tipo: Archivo['tipo']
  nombre: string
}) {
  const [url, setUrl] = useState('')

  useEffect(() => {
    const nueva = URL.createObjectURL(new Blob([contenido], { type: tipo }))
    setUrl(nueva)
    return () => URL.revokeObjectURL(nueva)
  }, [contenido, tipo])

  if (!url) return null
  return tipo === 'image/jpeg' ? (
    <img src={url} alt={`Vista previa de ${nombre}`} className="mx-auto max-h-[60dvh] rounded-md" />
  ) : (
    <div className="flex flex-col gap-3">
      <iframe src={url} title={nombre} className="h-[60dvh] w-full rounded-md border border-gris-200" />
      <a href={url} target="_blank" rel="noreferrer" className="font-semibold text-bosque-500 underline">
        Abrir en otra pestaña
      </a>
    </div>
  )
}

export function VistaPrevia({ archivo, alCerrar }: { archivo: Archivo; alCerrar: () => void }) {
  const [contenido, setContenido] = useState<Blob | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    leerArchivo(archivo.id).then(
      (guardado) => (guardado ? setContenido(guardado) : setError(true)),
      () => setError(true),
    )
  }, [archivo.id])

  return (
    <Dialogo titulo={archivo.nombre} alCerrar={alCerrar} ancho="sm:max-w-3xl">
      {error ? (
        <Aviso modo="error" titulo="No pudimos abrir el archivo. Súbelo otra vez." />
      ) : contenido ? (
        <ContenidoArchivo contenido={contenido} tipo={archivo.tipo} nombre={archivo.nombre} />
      ) : (
        <p role="status">Abriendo…</p>
      )}
    </Dialogo>
  )
}
