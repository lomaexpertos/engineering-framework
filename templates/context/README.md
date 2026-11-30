# Plantillas opcionales de contexto

Estas plantillas ayudan a crear una fuente solo cuando hay conocimiento real que
conservar. No se instalan como árbol completo ni autorizan migrar documentación.
El actualizador distribuye los recursos bajo el núcleo, pero no los aplica sobre
`docs/` ni sobre la memoria del consumidor.

Antes de usar una, localizar la fuente existente y actualizarla si ya es autoridad.
Conservar únicamente secciones útiles, reemplazar las preguntas por hechos confirmados
y enlazar el resultado desde su router. No publicar esta guía como estado del producto.

## Conocimiento duradero

| Necesidad | Recurso | Destino sugerido |
| --- | --- | --- |
| Elegir conocimiento por tarea | [docs/router.md](docs/router.md) | `docs/README.md` |
| Explicar propósito y lenguaje | [docs/product.md](docs/product.md) | `docs/product/README.md` |
| Arquitectura transversal | [docs/system.md](docs/system.md) | `docs/system/README.md` |
| Comportamiento, flujos y datos de un dominio existente | [docs/domain.md](docs/domain.md) | `docs/domains/<dominio>/README.md` |
| Decisión con consecuencias duraderas | [docs/decision.md](docs/decision.md) | `docs/decisions/<id>.md` |
| Localizar invariantes | [docs/invariants.md](docs/invariants.md) | `docs/invariants.md` |
| Dirección y resultados futuros | [docs/roadmap.md](docs/roadmap.md) | `docs/roadmap/README.md` |
| Resultado de alto nivel | [docs/milestone.md](docs/milestone.md) | `docs/roadmap/milestones/<id>.md` |
| Pendientes de producto o capacidad | [docs/backlog.md](docs/backlog.md) | `docs/roadmap/backlog.md` |

No crear enlaces de conocimiento permanente a material temporal, tests aplicados, ramas
ni reportes necesarios para entender el sistema. Los ejemplos de destinos están en
código: solo convertirlos en enlaces cuando el archivo de destino exista.

Para investigar un módulo del sistema vigente, usar
[`spec-documentar`](../../skills/spec-documentar/SKILL.md) y su referencia de
investigación de dominio. La plantilla de dominio sostiene una visión general
moderadamente detallada. Separar datos, flujos o dependencias solo por consulta
independiente, con routing desde el README del dominio; no generar ese árbol de
antemano. Estas fuentes describen AS-IS y se actualizan de forma incremental.

## Continuidad y trabajo

| Necesidad | Recurso | Destino sugerido |
| --- | --- | --- |
| Retomar trabajo | [work/resume.md](work/resume.md) | `resume.md` en la carpeta temporal de la persona y rama |

La [guía de memoria](../../policies/ai-assisted-development/memory-and-continuity.md)
define la ruta y el tratamiento de estos archivos en Git.
