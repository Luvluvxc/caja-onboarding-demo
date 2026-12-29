import { useSearchParams } from 'react-router'

/** Verdadero cuando la persona llegó desde "Corregir" en el resumen (HU 008). */
export const useVolverAlResumen = () => useSearchParams()[0].get('volver') === 'resumen'
