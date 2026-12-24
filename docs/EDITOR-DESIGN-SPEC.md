# Especificación del editor visual — The Homeless Alchemist

**Estado:** especificación vigente  
**Rama de trabajo:** `cleanup/admin-api`  
**Ámbito:** únicamente el Panel del Alquimista y su editor administrativo.  
**Referencia visual del proyecto:** `file_tv.png` (en esta misma rama).  
**Última revisión:** 17 de diciembre de 2026.

## 1. Principio rector

El editor debe ofrecer una experiencia de edición visual inspirada en la facilidad de uso y libertad de composición de Canva, sin copiar su marca ni depender de Canva como servicio externo. No debe parecer un escritorio de sistema operativo, un administrador antiguo ni una interfaz de ventanas de Windows XP.

El editor proporciona herramientas; el usuario decide la composición y la apariencia del contenido. La interfaz no debe imponer un estilo visual fijo a los diseños que se están creando.

## 2. Correcciones obligatorias a criterios anteriores

Quedan sustituidas las especificaciones que imponían como apariencia predeterminada u obligatoria:
- ventanas de edición azul marino;
- superficies translúcidas azul marino;
- encabezados, bordes, fondos o sombras azules obligatorios;
- una apariencia uniforme para todas las secciones.

El azul marino translúcido puede existir únicamente como una opción de estilo elegible. No es el tema obligatorio del editor ni de los elementos diseñados.

Se prohíbe la estética tipo Windows XP: marcos gruesos, biseles, relieves, barras de título de sistema operativo, botones anticuados, bordes pesados y paneles rígidos.

## 3. Experiencia y composición del editor

- Presentar un lienzo de edición visual claro y central, con herramientas contextuales y capas accesibles.
- Permitir seleccionar, mover, redimensionar, alinear, duplicar, bloquear, ocultar, mostrar y eliminar elementos.
- Permitir reorganizar elementos y capas con interacción directa y controles accesibles.
- Ofrecer guías, ajuste/alineación, zoom, deshacer y rehacer cuando la arquitectura actual lo permita.
- Permitir edición independiente por sección y conservar el contenido de cada sección.
- Las ventanas o paneles flotantes de herramientas deben poder moverse y redimensionarse. Deben sentirse ligeros y contemporáneos, no como ventanas de escritorio antiguas.
- Cerrar u ocultar un panel de herramientas no debe borrar el contenido que edita. Debe existir una forma clara de volver a abrirlo.
- Los controles deben funcionar tanto con mouse como con interacción táctil; la experiencia debe ser adaptable a escritorio y móvil.
- Mantener una jerarquía visual sencilla: lienzo, selección, herramientas, capas y acciones de guardado/publicación claramente diferenciadas.

## 4. Personalización visual del contenido

El usuario debe poder personalizar, según el tipo de sección o elemento:
- fondo: color, imagen y, cuando sea viable, degradado;
- color del texto y de otros elementos;
- transparencia/opacidad;
- bordes, radio, grosor y estilo;
- sombras;
- tipografía, tamaño, peso, alineación, interlineado y espaciado;
- dimensiones, posición y orden de capas.

No aplicar una paleta global obligatoria a los diseños. Los controles de apariencia deben afectar al elemento o sección seleccionados, sin recolorear accidentalmente el fondo general del panel administrativo.

## 5. Relación con el sitio público

- El lienzo debe representar la composición y el contenido real que se publican en el sitio, no una maqueta desconectada.
- El editor y la web pública deben compartir el mismo modelo de contenido y reglas de renderizado siempre que sea viable.
- La edición debe conservar compatibilidad con el contrato de contenido existente: `/content.json`.
- No cambiar la ruta a `/contenido.json`.
- Los cambios de contenido deben reflejarse en la vista previa de la sección correspondiente y persistir mediante el flujo de guardado existente.
- Distinguir claramente entre guardar borrador, guardar cambios y publicar. No publicar automáticamente al editar.

## 6. Contenido y herramientas

Conservar y ampliar de forma coherente la edición de:
- títulos y texto;
- imágenes y biblioteca multimedia;
- videos;
- bloques adicionales;
- secciones personalizadas;
- galerías y contenido de contacto.

Incluir controles tipográficos y multimedia contextuales. La interfaz debe permitir agregar, duplicar, reordenar y eliminar bloques sin perder contenido existente.

## 7. Restricciones técnicas y operativas

- Trabajar sobre `cleanup/admin-api`, que es la rama de trabajo vigente acordada para el editor.
- No crear ramas nuevas.
- No modificar `main`.
- No tocar el sitio público raíz ni la rama `experiment/public-redesign`.
- No fusionar ramas ni copiar indiscriminadamente código de `feature/canva-admin-editor` o `feature/unmask-visual-editor`. Esas ramas solo se consultan como referencia selectiva cuando aporten una capacidad concreta y compatible.
- No eliminar ramas ni archivos históricos.
- No cambiar, regenerar, borrar ni revelar variables de entorno, tokens, secretos o configuración de autenticación.
- No realizar despliegues a producción. La validación se hará en Preview.
- Mantener la autenticación y las APIs administrativas existentes salvo que una auditoría demuestre un defecto y se autorice un cambio específico.
- No alterar el sitio público ni el contenido público como efecto colateral de los cambios del editor.

## 8. Criterios de aceptación

El trabajo no se considera terminado solo porque la página cargue o el despliegue indique READY. Debe comprobarse en Preview que:
1. El panel inicia y conserva su autenticación.
2. El editor presenta una experiencia visual moderna, sin estética Windows XP ni tema azul obligatorio.
3. Se pueden mover y redimensionar paneles/elementos con mouse y tacto.
4. Se pueden seleccionar, ordenar, ocultar/mostrar, duplicar, bloquear y eliminar elementos sin pérdida accidental de contenido.
5. Se pueden personalizar fondo, colores, transparencia, bordes y tipografía de los diseños.
6. La vista previa refleja el contenido y estilo que corresponde al sitio público.
7. Guardar y volver a cargar conserva los cambios.
8. Las vistas de escritorio y móvil siguen siendo utilizables.
9. El sitio público raíz, `main` y las variables de entorno permanecen intactos.

## 9. Método de implementación

Antes de modificar código:
1. Inspeccionar el estado actual de `admin/index.html`, `admin/workspace.js`, `admin/section-editors.js`, `admin/script.js` y `api/admin.js`.
2. Identificar reglas CSS duplicadas o contradictorias y determinar qué estilos están imponiendo el tema azul.
3. Auditar las capacidades reales de movimiento, redimensionamiento, capas, cierre/restauración, guardado y vista previa.
4. Comparar selectivamente las ramas históricas solo para recuperar funciones faltantes, sin reemplazar el trabajo vigente.
5. Implementar cambios pequeños y coherentes, probarlos y publicar únicamente un Preview.
6. Informar con precisión qué se modificó, qué se probó y qué queda pendiente.

Esta especificación reemplaza cualquier instrucción anterior que contradiga los principios de diseño o las restricciones anteriores.

## 10. Fidelidad del lienzo al sitio público

- Cada lienzo de edición debe abrir con el contenido público existente, completo y en su composición real: textos, imágenes, videos, botones, orden, proporciones, alineación, estilos y relaciones entre elementos.
- No se debe iniciar con un lienzo vacío, una lista de campos que sustituya la composición ni una maqueta aproximada.
- El lienzo debe reutilizar el mismo modelo de contenido y, siempre que sea viable, el mismo renderer/componentes que producen la página pública. Los controles de edición se superponen sin modificar por sí mismos el diseño.
- Abrir, cerrar, ocultar o restaurar una ventana no debe reconstruir, duplicar, borrar ni reordenar contenido.
- Guardar una sección no debe reemplazarla por un subconjunto de campos ni descartar propiedades públicas que el editor no haya modificado. Se requieren identidad estable por elemento, actualización selectiva y validación de cambios.
- Las distribuciones de escritorio y móvil deben conservar sus reglas responsive propias. La geometría de escritorio no se debe imponer a móvil.
- Antes de activar guardado de geometría o bloques, se debe resolver la relación entre los modelos heredados `customSections[].editorLayout/blocks` y `sectionEditors[].layout/blocks/closed`, y evitar que dos subsistemas escriban versiones incompatibles.

## 11. Jerarquía real del contenido y navegación

- La jerarquía del editor se deriva del DOM/renderizado público y del modelo de contenido, no de que un elemento aparezca como botón en el menú.
- Un enlace de navegación no crea por sí mismo una sección ni una ventana de edición.
- Galería se administra como contenido de la sección pública a la que pertenece; no se debe convertir en un editor independiente solo porque exista un enlace o botón que la mencione.
- Contacto conserva su ubicación y composición reales en la página pública; no se debe crear una ventana paralela solo por su presencia en la navegación. Sus datos y elementos se editan dentro de su contexto público.
- La tienda aún no está implementada. No crear una sección, ventana o destino ficticio. El modelo de navegación sí debe permitir añadirla cuando exista contenido y destino reales.
- Las siete ventanas o editores sugeridos anteriormente son una organización exploratoria, no una arquitectura definitiva. Se conserva el patrón de lienzos flotantes e independientes que el usuario aprobó, pero la cantidad y agrupación de lienzos se determina por la estructura real del sitio.

## 12. Editor de navegación y botones

Debe existir un espacio/herramienta dedicada a administrar navegación y botones, con dos ámbitos diferenciados:

1. **Navegación global:** el botón de menú hamburguesa de la esquina superior derecha, su apertura/cierre y la lista de enlaces que despliega.
2. **Botones de acción del contenido:** botones y enlaces dentro de Hero y de otras secciones, además de futuros botones en otras zonas del sitio.

La herramienta debe permitir, según el tipo de control:
- cambiar etiqueta/texto, destino (ancla interna, URL externa u otra ruta real), orden, visibilidad y comportamiento;
- agregar, duplicar, reordenar y eliminar enlaces o botones;
- editar posición, alineación, separación, dimensiones, estilos, estados e iconografía cuando corresponda;
- configurar accesibilidad: nombre accesible, foco/teclado y estados expandidos para el menú;
- distinguir enlaces de navegación, acciones y botones de interfaz (por ejemplo, controles de carrusel), sin cambiar su semántica;
- previsualizar el resultado en escritorio y móvil y verificar que los destinos existan.

Los botones deben conservar IDs/identidad estable y referencias a destinos válidos. La herramienta no debe crear anclas vacías ni romper enlaces al renombrar o mover contenido. Agregar una opción de menú para la futura tienda solo se habilitará cuando exista una ruta o sección real. Los botones que ya existen en la página pública deben cargarse en el editor; no se deben volver a crear desde cero.

El modelo de navegación actual (`menu`) y los botones incrustados en el HTML deben auditarse y migrarse de forma compatible antes de sustituirlos. No eliminar ni reescribir los botones actuales durante la introducción de la herramienta.

## 13. Criterios adicionales de aceptación

10. Al abrir cada lienzo, aparece la composición pública existente y se puede editar sin reconstruir la sección.
11. Guardar cambios limitados conserva intactos los elementos y propiedades no modificados.
12. La herramienta de navegación edita el menú hamburguesa real y sus enlaces, y no confunde enlaces con secciones.
13. Los botones de acción ya existentes (incluidos los del Hero) aparecen para edición y conservan sus destinos.
14. Galería y Contacto no se duplican ni se convierten en editores independientes solo por estar representados en la navegación.
15. La futura tienda no aparece como destino activo hasta que exista una página o sección real.

