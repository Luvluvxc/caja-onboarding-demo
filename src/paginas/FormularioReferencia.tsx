import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { guardarReferencia } from '../api/solicitudApi'
import { Aviso } from '../componentes/Aviso'
import { Boton } from '../componentes/Boton'
import { Campo, Selector } from '../componentes/Campo'
import { Dialogo } from '../componentes/Dialogo'
import { INSTITUCIONES, categoriasPara } from '../dominio/configuracion'
import {
  MENSAJES,
  avanceReferencias,
  esDuplicada,
  esquemaReferencia,
  formatoTelefono,
  type FormularioReferencia as Valores,
} from '../dominio/referencias'
import type { Categoria, DatosReferencia, Referencia } from '../dominio/tipos'
import { useSolicitud } from '../estado/SolicitudContext'

const NOMBRES_CORTOS: Record<Categoria, string> = {
  personal: 'Personal',
  bancaria: 'Bancaria',
  comercial: 'Comercial',
}

export function FormularioReferencia({
  categoriaInicial,
  referencia,
  alGuardar,
  alCerrar,
}: {
  categoriaInicial: Categoria
  /** Si viene, se está editando y la categoría no cambia. */
  referencia?: Referencia
  alGuardar: (categoria: Categoria) => void
  alCerrar: () => void
}) {
  const { solicitud, actualizar } = useSolicitud()
  const [errorGeneral, setErrorGeneral] = useState('')
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(esquemaReferencia),
    defaultValues: {
      categoria: categoriaInicial,
      nombre: referencia?.nombre ?? '',
      producto: referencia?.producto ?? '',
      telefono: formatoTelefono(referencia?.telefono ?? ''),
    } satisfies Valores,
  })

  const categoria = watch('categoria')
  const config = categoriasPara(solicitud.tipoPersona).find((c) => c.id === categoria)!
  const avance = avanceReferencias(solicitud)

  const guardar = handleSubmit(
    async (valores) => {
      const datos: DatosReferencia = {
        categoria: valores.categoria,
        nombre: valores.nombre,
        telefono: valores.telefono,
        ...(valores.categoria === 'bancaria' && { producto: valores.producto }),
      }
      if (esDuplicada(datos, solicitud.referencias, referencia?.id)) {
        setErrorGeneral(MENSAJES.duplicada)
        return
      }
      setErrorGeneral('')
      try {
        await actualizar(guardarReferencia(datos, referencia?.id))
        alGuardar(datos.categoria)
      } catch (error) {
        setErrorGeneral((error as Error).message)
      }
    },
    () => setErrorGeneral(MENSAJES.incompleta),
  )

  return (
    <Dialogo titulo={referencia ? 'Editar referencia' : 'Nueva referencia'} alCerrar={alCerrar}>
      <form onSubmit={guardar} noValidate className="flex flex-col gap-5">
        {!referencia && (
          <fieldset>
            <legend className="mb-2 font-semibold">Tipo de referencia</legend>
            <div className="flex flex-wrap gap-2">
              {avance.map(({ categoria: opcion, llena }) => (
                <label
                  key={opcion}
                  className="flex min-h-12 cursor-pointer items-center rounded-full border border-gris-600 px-4 font-semibold has-checked:border-bosque-500 has-checked:bg-bosque-500 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-bosque-500 has-disabled:cursor-not-allowed has-disabled:border-gris-200 has-disabled:text-gris-600"
                >
                  <input
                    type="radio"
                    value={opcion}
                    className="sr-only"
                    {...register('categoria', {
                      onChange: () => {
                        setValue('nombre', '')
                        setValue('producto', '')
                        clearErrors()
                        setErrorGeneral('')
                      },
                    })}
                    disabled={llena}
                  />
                  {NOMBRES_CORTOS[opcion]}
                  {llena && ' (completa)'}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {categoria === 'bancaria' ? (
          <>
            <Selector
              etiqueta={config.etiquetaNombre}
              opciones={INSTITUCIONES}
              error={errors.nombre?.message}
              {...register('nombre')}
            />
            <Campo
              etiqueta="Producto o servicio"
              ayuda="Por ejemplo, cuenta de ahorro o préstamo."
              maxLength={60}
              error={errors.producto?.message}
              {...register('producto')}
            />
          </>
        ) : (
          <Campo
            key={categoria}
            etiqueta={config.etiquetaNombre}
            maxLength={80}
            autoComplete="off"
            error={errors.nombre?.message}
            {...register('nombre')}
          />
        )}

        <Campo
          etiqueta="Número de teléfono"
          ayuda="8 dígitos."
          type="tel"
          inputMode="numeric"
          autoComplete="off"
          placeholder="0000-0000"
          error={errors.telefono?.message}
          {...register('telefono', {
            onChange: (evento: { target: HTMLInputElement }) =>
              setValue('telefono', formatoTelefono(evento.target.value)),
          })}
        />

        {errorGeneral && <Aviso modo="error" titulo={errorGeneral} />}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Boton visual="outlined" onClick={alCerrar}>
            Cancelar
          </Boton>
          <Boton type="submit" cargando={isSubmitting}>
            {referencia ? 'Guardar cambios' : 'Registrar referencia'}
          </Boton>
        </div>
      </form>
    </Dialogo>
  )
}
