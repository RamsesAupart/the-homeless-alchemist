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
