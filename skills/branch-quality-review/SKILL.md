---
name: branch-quality-review
description: Revisa una rama, PR, rango de commits o patch contra su base para decidir si es entregable. Reporta defectos con evidencia y separa bloqueantes, recomendaciones y mejoras opcionales; no audita todo el repositorio.
---

# Branch Quality Review

Decidir si el cambio solicitado es entregable, sin ampliar la revisión a todo el repositorio.

## Alcance y restricciones

- Verificar artefacto, base real, rango, objetivo y criterios de aceptación.
  Revisar superficies modificadas; ampliar solo por una interacción o riesgo concreto.
- Aplicar las Policies de los dominios afectados y convenciones del proyecto.
  En operaciones críticas, verificar logging implementado y evidencia conforme a
  `development/logging.md`; su ausencia no es una tarea opcional posterior.
- No reportar deuda preexistente salvo que el cambio la agrave o dependa de ella.
  No imponer patrones, índices, locks ni abstracciones por preferencia.
- No modificar código, pruebas, migraciones ni configuración. No publicar comentarios, aprobar, mergear ni
  reescribir historia sin una petición adicional.
- Consultar `ai-assisted-development/change-review.md` para identificar los
  criterios aplicables a las superficies modificadas.

## Evidencia y clasificación

Cada hallazgo necesita ubicación, condición concreta, comportamiento/impacto,
evidencia, protecciones consideradas y corrección mínima. Una sospecha no basta;
si falta confirmación, registrar pregunta o limitación. No hay cuota de hallazgos.

- **Bloqueante:** defecto introducido/agravado, escenario realista, impacto material,
  protección insuficiente y confianza alta; incluye incumplir una Policy de entrega
  aplicable como logging obligatorio en el flujo crítico modificado.
- **Recomendado:** problema concreto con impacto limitado, poco probable o recuperable.
  Una prueba faltante no bloquea por sí sola salvo obligación o falta de otra
  evidencia razonable para un flujo crítico.
- **Opcional:** preferencia o mejora sin impacto demostrado; como máximo cinco,
  ninguna obligatoria para entregar.

El modelo decide cómo revisar y validar. Usar infraestructura aislada para validaciones;
una comprobación omitida es una limitación, no automáticamente un defecto.

## Reporte y veredicto

Comunicar el alcance, el veredicto, los hallazgos, las validaciones y sus límites.
Si se solicita un archivo, guardarlo según `ai-assisted-development/memory-and-continuity.md`.

Veredictos: **No entregable** si hay bloqueantes demostrados;
**Entregable con recomendaciones** si solo hay correcciones valiosas no obligatorias;
**Entregable** si no se encontraron defectos materiales.
Sin bloqueantes, declarar que recomendaciones/opcionales no impiden el merge.
