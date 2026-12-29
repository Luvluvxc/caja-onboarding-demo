import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router'
import { SolicitudProvider, useSolicitud } from './estado/SolicitudContext'
import { Documentos } from './paginas/Documentos'
import { Enviada } from './paginas/Enviada'
import { PasoAnterior } from './paginas/PasoAnterior'
import { Referencias } from './paginas/Referencias'
import { Resumen } from './paginas/Resumen'

/** Después de enviar ya no se edita: cualquier paso lleva a la confirmación. */
function SoloMientrasSePuedeEditar() {
  const { solicitud } = useSolicitud()
  return solicitud.fase === 'conformacion' ? <Outlet /> : <Navigate to="/enviada" replace />
}

export function App() {
  return (
    <SolicitudProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<SoloMientrasSePuedeEditar />}>
            <Route path="/datos-personales" element={<PasoAnterior key="1" paso={1} />} />
            <Route path="/datos-negocio" element={<PasoAnterior key="2" paso={2} />} />
            <Route path="/documentos" element={<Documentos />} />
            <Route path="/referencias" element={<Referencias />} />
            <Route path="/resumen" element={<Resumen />} />
          </Route>
          <Route path="/enviada" element={<Enviada />} />
          <Route path="*" element={<Navigate to="/documentos" replace />} />
        </Routes>
      </BrowserRouter>
    </SolicitudProvider>
  )
}
