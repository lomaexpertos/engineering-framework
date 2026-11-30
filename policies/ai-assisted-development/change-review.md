# Revisión de cambios

## Aplicabilidad

La tabla orienta qué examinar al revisar un cambio según las superficies afectadas.

| Dimensión | Trigger y evidencia |
| --- | --- |
| Código | Código modificado: corrección, contratos, compatibilidad, integración y regresiones. |
| Seguridad | Auth, permisos, secretos, entradas o dependencias: amenazas alcanzables y controles afectados. |
| Integridad | Escrituras críticas/concurrencia/reintentos: invariantes, duplicados y recuperación. |
| UI | Interfaz visible: coherencia, estados, responsive y accesibilidad afectada. |
| UX | Flujos/interacciones: comprensión, feedback, errores, vacíos y recuperación. |
| Comentarios | Código afectado: razones e invariantes no evidentes; comentarios vigentes y sin secretos. |
| Logging | Flujos críticos o diagnóstico: eventos útiles y correlacionados, éxito/falla y datos permitidos. |
| Documentación | Cambio material: fuentes canónicas afectadas y su independencia del material temporal. |

## Contrato

1. La revisión **MUST** evaluar el cambio integrado y sus interacciones concretas,
   no auditar todo el repositorio por defecto.
2. Hallazgos **MUST** incluir ubicación, condición, impacto y evidencia; separar
   bloqueantes demostrados, recomendaciones y mejoras opcionales. No imponer cuotas
   ni convertir preferencias estéticas en defectos materiales.
3. Verificación omitida **MUST** distinguirse de éxito. Leer UI no es observación visual;
   si falta entorno o captura requerida, esa aceptación sigue pendiente.
4. Comentarios **SHOULD** explicar por qué o qué invariante se conserva. **MUST NOT**
   exigirse comentarios/logs por función ni instrumentación sin valor diagnóstico.
5. Logging crítico sigue [logging.md](../development/logging.md); su ausencia requerida
   impide completar la entrega, no es una mejora opcional.
6. Los reportes o la evidencia temporal se guardan según
   [memoria y continuidad](memory-and-continuity.md). La revisión no concede permisos
   para publicar, mergear o modificar producción.
