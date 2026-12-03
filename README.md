# Engineering Harness

Convenciones del equipo para base de datos, infraestructura, secretos y código,
con documentación y memoria de trabajo en Git.

La fuente se mantiene visible en `policies/`, `checks/` y `tooling/`.
El productor no instala una copia de sí mismo. Los consumidores separan:

| Ruta | Contenido y ownership |
| --- | --- |
| `.harness/core/` y wrappers | Núcleo distribuido, administrado por versión/SHA e integridad. |
| `.harness/project/` | Políticas y skills propias, y configuración de controles de secretos e infraestructura. |
| `docs/` | Conocimiento duradero, decisiones, invariantes y roadmap del proyecto. |
| `.harness_work/temporal/` | Material de trabajo versionado por persona y rama. |

## Empezar

- Instalar, actualizar o migrar: [INSTALL.md](INSTALL.md).
- Estructura del consumidor: [CONSUMER_STRUCTURE.md](CONSUMER_STRUCTURE.md).
- Reglas por tipo de cambio: [policies/](policies/README.md).
- Arquitectura y límites: [docs/architecture/](docs/architecture/README.md).
- Decisiones y pendientes: [docs/governance/](docs/governance/README.md).
- Validaciones: [checks/](checks/README.md) y [tooling/](tooling/README.md).

## Contratos principales

Las preguntas de negocio, otros sistemas o deber ser se responden en conversación.
Analizar un módulo del repositorio actual permite documentar su AS-IS, respetando
«solo analiza» o «sin archivos». El
[conocimiento de dominios](docs/architecture/domain-knowledge.md) relaciona reglas,
frontend, backend, datos y dependencias para futuros cambios.

`AGENTS.md` dirige a las fuentes pertinentes. La
[guía de memoria](policies/ai-assisted-development/memory-and-continuity.md)
localiza borradores y notas de continuidad en Git por persona y rama.
Codex y Claude Code comparten el mismo `AGENTS.md` mediante `CLAUDE.md`.

El harness opera con Node.js 22 o 24, Bash y Git, sin dependencias npm. Cada
proyecto mantiene sus comandos de compilación, pruebas y lint.

## Distribución

La versión objetivo inicial es 0.1.0, aún no publicada ni instalada. Requiere Node.js
nativo. Cada operación fija un SHA antes de validar/aplicar. La actualización conserva
extensiones, documentación, memoria y cambios ajenos al contenido administrado.
No crea commits, push, PR ni altera rama o índice del consumidor.

Las actualizaciones se solicitan explícitamente. Los workflows de GitHub Actions
permanecen retirados.
La disponibilidad pública de una revisión depende de su publicación por el mantenedor.
