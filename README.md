# caja-onboarding-demo

Demo de tres pantallas del registro de agente bancario: **Documentos**, **Referencias** y **Resumen**.
React, TypeScript y Tailwind. Usa un back simulado y datos ficticios.

> Repo privado: lleva el diseño del cliente. No subir documentos ni datos reales.

## Correrla

Necesitas Node 22 o más nuevo.

```bash
npm install
npm run dev      # abre http://localhost:5173
npm test         # reglas de las historias
npm run build    # revisa tipos y compila
```

## Cómo mostrarla en 3 minutos

1. En el encabezado abre **Opciones de la demo** y elige "La constancia está vencida".
2. Toca **Llenar con datos de ejemplo**.
3. Toca **Revisar documentación**: la constancia sale con observación. Reemplázala con cualquier JPG o PDF y revisa otra vez.
4. **Continuar** a Referencias: agrega, edita o elimina una.
5. **Continuar** al Resumen: corrige algo y vuelve, acepta las condiciones y envía.

Los datos se guardan en el navegador. Si recargas, sigues donde ibas.

## Dónde está cada cosa

| Carpeta | Qué tiene |
| --- | --- |
| `src/paginas` | Una pantalla por archivo |
| `src/componentes` | Botón, campo, aviso, etiqueta, etc., según el UI kit |
| `src/dominio` | Reglas de las historias, sin React. Aquí están las pruebas |
| `src/dominio/configuracion.ts` | Lo que la HU pide configurable: cantidades, documentos, límites |
| `src/api/solicitudApi.ts` | Back simulado. Para conectar el real se cambia solo este archivo |
| `src/demo` | Panel de opciones y datos de ejemplo. Se borra en el producto |
| `src/index.css` | Colores y letra del UI kit |

## Qué es real y qué es simulado

- **Real en el front:** formato por contenido, 10 MB, archivos repetidos, teléfono de 8 dígitos, referencias duplicadas, ubicación (de la foto o del dispositivo) y bloqueo del doble envío.
- **Simulado:** legibilidad, vigencia, antigüedad de 365 días, que el documento sea el correcto y que los datos coincidan. Eso lo decide el back (OCR).

La cámara y la ubicación solo funcionan en `localhost` o con `https`.

## Por confirmar con el equipo

1. **Cuántas referencias.** La HU 007 pide 1 obligatoria y hasta 2; el mockup pide 2. La demo sigue la HU (`LIMITES_REFERENCIAS`).
2. **Dónde se crea el número de solicitud.** La HU 006-03 lo crea en Documentos con "Completar solicitud"; la HU 008, al enviar desde el Resumen. La demo lo crea al enviar, y en Documentos el botón dice "Continuar".
3. **Documentos de persona jurídica.** "Nombramiento del representante legal" es un supuesto.
4. **Texto oficial de las condiciones** y su versión.
5. **Catálogo de instituciones financieras.** La lista es de ejemplo.
