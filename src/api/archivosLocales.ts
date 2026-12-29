/**
 * Guarda los archivos en IndexedDB para que la vista previa siga funcionando
 * al recargar. En el proyecto real van al almacenamiento de archivos del back.
 */
const abrir = () =>
  new Promise<IDBDatabase>((resolver, rechazar) => {
    const peticion = indexedDB.open('caja-demo', 1)
    peticion.onupgradeneeded = () => peticion.result.createObjectStore('archivos')
    peticion.onsuccess = () => resolver(peticion.result)
    peticion.onerror = () => rechazar(peticion.error)
  })

const ejecutar = async <T>(
  modo: IDBTransactionMode,
  accion: (almacen: IDBObjectStore) => IDBRequest<T>,
) => {
  const base = await abrir()
  try {
    return await new Promise<T>((resolver, rechazar) => {
      const transaccion = base.transaction('archivos', modo)
      const peticion = accion(transaccion.objectStore('archivos'))
      transaccion.oncomplete = () => resolver(peticion.result)
      transaccion.onerror = () => rechazar(transaccion.error)
      transaccion.onabort = () => rechazar(transaccion.error)
    })
  } finally {
    base.close()
  }
}

export const guardarArchivo = (id: string, contenido: Blob) =>
  ejecutar('readwrite', (almacen) => almacen.put(contenido, id))

export const leerArchivo = (id: string) =>
  ejecutar<Blob | undefined>('readonly', (almacen) => almacen.get(id))

export const borrarArchivo = (id: string) =>
  ejecutar('readwrite', (almacen) => almacen.delete(id))

export const borrarTodo = () => ejecutar('readwrite', (almacen) => almacen.clear())
