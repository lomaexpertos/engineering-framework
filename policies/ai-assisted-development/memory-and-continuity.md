# Memoria y continuidad

Guardar el material temporal del proyecto en
`.harness_work/temporal/<persona>/<rama-normalizada>/`. Usar el alias estable de
la persona y el nombre completo de la rama de trabajo. Para `aloranca` en
`feat/pagos`, la carpeta es `.harness_work/temporal/aloranca/feat__pagos/`.

## Nombre de la carpeta

Aplicar cada sustitución al nombre original de la rama.

1. Conservar letras ASCII, números, puntos, guiones medios y guiones bajos
   simples. Para reservar `__` como separador, escapar cada guion bajo original
   que forme parte de una secuencia de guiones bajos o sea adyacente a una
   diagonal. El escape de un guion bajo es `%5F`.
2. Escapar el `%` original como `%25` y los demás caracteres fuera del conjunto
   anterior, salvo la diagonal, como bytes UTF-8 en formato `%HH`.
3. Representar cada `/` original con `__`.

| Rama | Carpeta |
| --- | --- |
| `feat/pagos` | `feat__pagos` |
| `feat-pagos` | `feat-pagos` |
| `feat_pagos` | `feat_pagos` |
| `feat__pagos` | `feat%5F%5Fpagos` |
| `feat_/pagos` | `feat%5F__pagos` |
| `feat/_pagos` | `feat__%5Fpagos` |

## Material y retención

- Crear la carpeta si hay un borrador, análisis, plan, reporte o evidencia
  temporal que guardar. Para retomar, consultar esa carpeta. Un `resume.md`
  opcional puede reunir el estado, los pendientes y el siguiente paso.
- Versionar el material temporal con Git. Un commit publicado en la rama remota
  permite recuperar esos archivos en otro checkout. Al retirar una rama sin
  integrar, la recuperación depende de que exista otra referencia publicada a
  esos commits. Los registros temporales deben quedar libres de secretos y
  valores privados.
- Mantener las explicaciones, reglas y decisiones que siguen vigentes en su
  [fuente canónica](project-artifact-layout.md). El conocimiento permanente debe
  seguir siendo comprensible después de retirar la evidencia temporal.
- Retirar el material cuando deja de servir. Los 60 días desde la última
  actualización útil de la carpeta orientan la revisión de material inactivo.
  Conservar el contexto que aún permite retomar un pendiente. Registrar el retiro
  con un commit ordinario para que se refleje en las demás copias.
