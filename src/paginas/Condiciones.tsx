import { Aviso } from '../componentes/Aviso'
import { Boton } from '../componentes/Boton'
import { Dialogo } from '../componentes/Dialogo'

/** El texto legal lo entrega el banco. Aquí solo se muestra dónde y cómo se lee. */
export function Condiciones({ alCerrar }: { alCerrar: () => void }) {
  return (
    <Dialogo titulo="Condiciones de la solicitud" alCerrar={alCerrar} ancho="sm:max-w-2xl">
      <div className="flex flex-col gap-4">
        <Aviso modo="aviso" titulo="Texto de ejemplo para la demo">
          <p>Aquí irá el texto oficial y su versión.</p>
        </Aviso>
        <h3 className="font-bold">1. Información verdadera</h3>
        <p>Confirmas que los datos y documentos que entregaste son verdaderos y están vigentes.</p>
        <h3 className="font-bold">2. Verificación</h3>
        <p>Autorizas que se verifiquen tus datos, documentos y referencias para evaluar tu solicitud.</p>
        <h3 className="font-bold">3. Evaluación</h3>
        <p>Enviar la solicitud no garantiza que sea aprobada.</p>
        <Boton onClick={alCerrar} className="sm:self-end">
          Entendido
        </Boton>
      </div>
    </Dialogo>
  )
}
