# UI consistency

## Requirements

1. Todo cambio de UI **MUST** respetar las convenciones documentadas del proyecto.
   En cualquier frontend, incluidas las SPA, si hay una biblioteca de componentes
   identificada, **MUST** usarse sus componentes, variantes y estilos
   estandarizados. Tipografías, tamaños y espaciados **MUST** seguir los valores de
   la biblioteca. El agente **MUST NOT** introducir estilos o decisiones visuales
   fuera de ese sistema.
2. Estados equivalentes **SHOULD** usar patrones equivalentes de carga, vacío, error,
   éxito, confirmación y permisos.
3. Cambios visuales **MUST NOT** alterar flujos, navegación o contratos de datos sin
   alcance explícito.
4. Componentes interactivos **MUST** conservar semántica, navegación por teclado,
   foco y etiquetas accesibles aplicables.
5. El comportamiento **MUST** validarse en los tamaños de viewport y estados
   afectados por el cambio y sus interacciones. Una corrección de texto sin impacto
   visual material puede comprobar contenido; un cambio de CSS/layout requiere
   observación visual focalizada. **MUST NOT** imponer una matriz global para una
   modificación local ni omitir accesibilidad afectada.
6. Una nueva convención visual o de interacción **MUST** documentarse en la fuente
   canónica del proyecto.

## Navegación y búsquedas

La URL **MUST** representar la vista actual en cualquier tecnología, incluidas
las SPA. Los parámetros que determinan una búsqueda y sus resultados, como
término, filtros, orden y página, **MUST** quedar en los parámetros de consulta
de la URL (`GET`). Al abrir el enlace en otro navegador con los mismos permisos
y datos, debe reconstruirse la misma vista o búsqueda.
