# Inventario de composiciones y modelo canónico

**Rama auditada:** `cleanup/admin-api`  
**Commit de referencia de la auditoría:** `f32b572009ce24a6d5bf64bba14f5d050e404fce`  
**Módulo añadido:** `admin/section-model.js`

## 1. Inventario de consumidores

| Archivo | Campos | Lecturas | Escrituras / transformación | Papel |
|---|---|---|---|---|
| `admin/script.js` | `elements`, `blocks`, `layout` | `normalizeSectionToCanvas()` (líneas 134–142) prioriza `elements`, luego convierte `layout`, y finalmente `blocks`. El resto del editor consume `section.elements` (selección, render, capas, acciones, validación). | `buildSiteSections()` (180–182) hidrata `state.siteSections`; `syncSectionsToContent()` (184–194) copia los elementos a `C.sectionEditors[id].elements`; las operaciones del lienzo agregan, eliminan y actualizan elementos. | Modelo de edición actual y puente de guardado. Mantiene un estado en memoria separado del contenido persistente. |
| `admin/section-editors.js` | `sectionEditors[id].blocks`, `sectionEditors[id].layout` | `ensure()` normaliza ambas colecciones (19–20); `geom()` lee geometría por clave (27); renderizadores recorren bloques (71, 93, 95). | Alta, duplicación y eliminación de bloques (181–193); drag actualiza `state.layout[key]` (167, 194). | Editor heredado de bloques/ventanas. |
| `admin/workspace.js` | `customSections[].blocks`, `customSections[].layout`, `customSections[].editorLayout` | Lee bloques y layout público (102–120); `previewMarkup()` arma su propia lista de bloques (176–187, 200–203). | Duplicación/eliminación/alta de `section.blocks`; posiciones de ventanas en `section.editorLayout` (349–406). | Editor de secciones personalizadas con geometría y previsualización propias. |
| `index.html` | `customSections[].layout`, `customSections[].blocks`, `sectionEditors['custom-'+id].blocks` | Renderiza clases y orden según `item.layout`; prioriza `sectionEditors[editorKey].blocks` y usa `item.blocks` como fallback (342–396). | No escribe el JSON; construye DOM público. | Consumidor público que mantiene compatibilidad con el formato heredado de secciones personalizadas. |
| `api/admin.js` | `sectionEditors`, `sections[].elements` | `validateVisualSections()` recorre `sectionEditors` y `sections`; valida `elements`, recursos `src`, `link`, `backgroundImage`, `background` y algunos campos `style`. No valida ni normaliza semánticamente `blocks` o `layout`. | Persiste el objeto completo de `content.json` después de validar; no convierte modelos. | Frontera de validación y persistencia. Debe seguir siendo autoridad de seguridad. |
| `content.json` | `sectionEditors[id].blocks`, `sectionEditors[id].layout` | Datos iniciales heredados; actualmente contiene colecciones vacías y metadatos de título. | No aplica. | Fixture/dato persistido que demuestra que el formato heredado sigue existiendo. |
| `admin/public-renderer.js` | DOM público hidratado | No contiene accesos directos a los identificadores `elements`, `blocks` o `layout`; obtiene la composición ejecutando/hidratando el sitio público y la replica en canvas/miniaturas. | No serializa composiciones. | Renderizador basado en el DOM público, no consumidor directo del esquema JSON. |
| `admin/index.html` | Carga de módulos | No lee esos campos directamente. Carga `i18n.js`, `script.js` y `public-renderer.js`. | No aplica. | Punto de entrada; el nuevo modelo aún no está cargado ni integrado. |
| `admin/canvas-editor.js` | — | No se encontraron referencias directas a esos campos en el archivo auditado. | — | No es consumidor de estas estructuras en el estado actual. |
| `index (1).html` | — | No se encontraron referencias directas a esos campos en el archivo auditado. | — | Archivo alternativo presente en el repositorio; no debe confundirse con el `index.html` público activo. |

### Hallazgos de arquitectura

1. Existen al menos tres representaciones activas: lienzo (`elements`), editor avanzado (`blocks/layout`) y secciones personalizadas (`blocks/layout/editorLayout`). No son intercambiables.
2. `admin/script.js` usa precedencia excluyente: si hay `elements`, ignora `layout` y `blocks` al hidratar el lienzo. Los campos ignorados no se eliminan del objeto original, pero no se reflejan en el modelo editable.
3. `workspace.js` escribe `editorLayout`, mientras que el sitio público consume `item.layout`; son nombres distintos y no se deben fusionar sin un adaptador explícito.
4. `index.html` público consume bloques de `sectionEditors['custom-'+id].blocks` o `customSections[].blocks`, no `elements`. Guardar solo `elements` no garantiza que la composición pública antigua cambie.
5. `api/admin.js` valida recursos en `elements`, pero no adapta las estructuras heredadas. Añadir el modelo canónico no sustituye ni relaja esa validación.
6. `admin/public-renderer.js` refleja el DOM público y por eso puede mostrar una composición distinta a la que el lienzo de capas interpreta desde `elements`.

## 2. Contrato canónico

El nuevo modelo utiliza una única forma interna:

```js
{
  schemaVersion: 1,
  id: "welcome",
  height: 540,
  elements: [{
    id: "welcome-title",
    type: "text",
    geometry: {
      x: 40, y: 30, width: 880, height: 80,
      zIndex: 1, rotation: 0
    },
    props: { content: "Welcome", color: "#fff" },
    visible: true,
    locked: false,
    bindings: { value: null, valueField: null, content: null },
    legacy: { /* elemento original completo */ }
  }],
  meta: { title: "...", preset: "...", source: "elements" },
  legacy: { /* sección heredada completa, sin descartar blocks/layout */ }
}
```

- `geometry` concentra posición, tamaño, orden y rotación.
- `props` concentra presentación y contenido, incluyendo propiedades desconocidas.
- `bindings` concentra las referencias al contenido externo.
- `legacy` preserva el objeto de origen completo para permitir migraciones graduales y round-trip.
- `meta.source` informa qué formato se usó como fuente principal: `elements`, `layout` o `blocks`.

## 3. Adaptadores disponibles

En `admin/section-model.js`:

- `fromLegacySection(id, raw, options)`: convierte una sección antigua al contrato canónico. Conserva el objeto original y los campos desconocidos.
- `fromContent(content)`: construye un mapa canónico a partir de `content.sectionEditors` y de las secciones personalizadas que no tengan ya una entrada en `sectionEditors`.
- `toLegacySection(model)`: reconstruye una sección compatible con el editor actual, emitiendo `elements` canónicos y manteniendo `blocks` y `layout` heredados sin modificarlos.
- `toLegacyElement(element)`: devuelve la forma plana que consume el lienzo actual.
- `toCanvasElement(element)`: ofrece alias `content/src` compatibles con el editor de canvas.

### Regla de precedencia

La fuente principal de elementos sigue siendo `elements`, después `layout`, después `blocks`, igual que el comportamiento previo de `normalizeSectionToCanvas()`. La diferencia importante es que las colecciones secundarias permanecen intactas dentro de `legacy`; no se descartan ni se mezclan a ciegas con elementos que podrían representar duplicados.

## 4. Alcance deliberadamente limitado

Esta entrega añade el contrato y sus adaptadores, además del inventario. **Todavía no sustituye** `normalizeSectionToCanvas()`, `buildSiteSections()`, `syncSectionsToContent()`, `section-editors.js` ni `workspace.js`. Tampoco modifica `index.html`, `api/admin.js`, autenticación, Vercel Blob ni el contrato `api('save')`.

La integración debe ser una etapa separada: cargar el módulo antes de `script.js`, migrar cada consumidor a través de adaptadores, definir cómo se proyectan los cambios canónicos a los formatos que todavía necesita el sitio público y añadir pruebas de ida/vuelta con fixtures reales. No se debe borrar `blocks`, `layout` o `editorLayout` hasta que todos los lectores estén migrados y la vista pública haya sido verificada.
