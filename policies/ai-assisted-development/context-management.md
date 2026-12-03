# Gestión de contexto

- `AGENTS.md` localiza las reglas del equipo, las instrucciones propias y la
  documentación vigente. Cada entrada indica cuándo aplica y dónde leerla.
  El archivo completo admite hasta 100 líneas, incluidas las vacías.
- Una política compartida tiene una fuente canónica. El proyecto documenta sus
  propios contratos en el [layout acordado](project-artifact-layout.md) y enlaza
  las reglas aplicables. Consulta la [precedencia](../precedence.md) ante conflictos.
- Cada fuente vigente debe ser alcanzable desde su índice. En el mismo cambio,
  corrige enlaces y reasigna destinos al mover o retirar una fuente.
- Guarda planes, borradores y evidencia en la
  [memoria por persona y rama](memory-and-continuity.md). Lo que sigue vigente
  se incorpora a su fuente permanente.
- En un consumidor, `.harness/core/` y el bloque administrado de `AGENTS.md`
  se actualizan desde la distribución. Las skills propias tienen su fuente en
  `.harness/project/skills/` y pueden publicarse para Codex y Claude.
- Auditar rutas permite inspeccionarlas. Cambiar instrucciones requiere el
  alcance de edición correspondiente y respeta las reglas locales del proyecto.
