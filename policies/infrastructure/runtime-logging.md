# Captura de logs del runtime

Las aplicaciones backend emiten según [la política de logging](../development/logging.md).
La configuración versionada de cada servicio **MUST** declarar cómo captura y
rota ambos streams. Usar la infraestructura adoptada por el proyecto.

## Capacidad y fiabilidad

- Dimensionar al menos **50 MB diarios durante 10 días** por instancia de backend
  y ampliar la capacidad según el volumen real. Verificar la ventana efectiva,
  el espacio necesario y el efecto de reemplazar instancias.
- La captura **MUST NOT** bloquear el backend. Detectar saturación y fallos de
  captura, y conservar la evidencia de auditoría que no pueda perderse mediante
  persistencia durable separada.
- Los recolectores externos **MUST** usar las interfaces soportadas por el runtime.
  Preservar identidades estables, evitar duplicados y aplicar
  [los límites de cardinalidad](../development/logging.md#campos-y-cardinalidad).

## Verificación

- El doctor previo al arranque **MUST** comprobar configuración declarada,
  espacio e identidades. Después de arrancar, comprobar ambos streams, JSON,
  correlación, no duplicación y filtrado por ruta normalizada con datos saneados.
- Alloy y Loki son servicios externos de recolección. Su ausencia, permisos,
  timeout o ingestión sin confirmar **MUST NOT** bloquear instalación, arranque,
  despliegue, CI o entrega. Reportar esas condiciones como observaciones y mantener
  las credenciales y endpoints del recolector fuera de la aplicación. La captura
  local y la emisión de la aplicación siguen siendo requisitos.
