# Herramientas del harness

Las fuentes editables viven aquí. El harness usa Node.js 22 o 24 nativo, Bash y Git,
sin dependencias npm. Los consumidores reciben el runtime y wrappers Bash bajo
`.harness/`; su preflight diagnostica faltantes antes de mutar el consumidor y no
instala herramientas en un check normal. `bash .harness/setup.sh` prepara el equipo
con una llamada; `check.sh --setup` prepara y luego valida. Las herramientas se
resuelven desde la caché del usuario sin PATH manual.

## Router por operación

| Operación | Fuente |
| --- | --- |
| Validar estructura, enlaces y políticas de la fuente | [validate-framework.mjs](validate-framework.mjs) |
| Ejecutar la suite nativa, con lint opcional | [run-validation.sh](run-validation.sh) |
| Sintaxis JS/Bash, ShellCheck, shfmt y patrones de credenciales | [lint-source.mjs](lint-source.mjs) |
| Planear/aplicar distribución administrada | [sync-consumer.mjs](sync-consumer.mjs) |
| Recuperar cambios propios de update interrumpido | [distribution-transaction.mjs](distribution-transaction.mjs) |
| Distribuir la skill de alta SOPS y adaptar skills propias | [harness-skills.mjs](harness-skills.mjs) |
| Comprobar instalación, contexto, documentación y skills locales | [harness-check.mjs](harness-check.mjs) |
| Validar secretos y contratos de deployment | [harness-assurance.mjs](harness-assurance.mjs) y [guía instalada](../checks/assurance/README.md) |
| Instalar explícitamente herramientas con checksums fijados | [harness-tool-install.mjs](harness-tool-install.mjs) |
| Preparar el equipo o diagnosticar requisitos sin instalar | [guía de setup](../checks/assurance/README.md#herramientas-transversales) |
| Motor interno de guías (usar check.sh o validate-framework) | [harness-guide-check.mjs](harness-guide-check.mjs) |
| Probar rutas, recursos y ejemplos en instalación nueva | [test-agent-discovery.mjs](test-agent-discovery.mjs) |
| Comprobar guías de monorepo sin alterar apps/CI del consumidor | [test-monorepo-guides.mjs](test-monorepo-guides.mjs) |
| Primera adopción | [bootstrap-harness.sh](bootstrap-harness.sh) y [INSTALL.md](../INSTALL.md) |

## Distribución y recuperación

`sync-consumer.mjs --check <raiz-git>` devuelve plan JSON sin escribir. Aplicar requiere
origen `GITHUB_REPOSITORY=lomaexpertos/engineering-framework` y `GITHUB_SHA` completo del
snapshot. `--allow-major` expresa aceptación de migración incompatible; `--recover`
restaura la operación propia interrumpida si no hubo ediciones posteriores.
`--repair` acepta reparar una divergencia administrada revisada; nunca autoriza
reemplazar contenido sin ownership. Integridad del manifest usa
[harness-manifest.mjs](harness-manifest.mjs).

El preflight protege rama, HEAD, índice, trabajo local, symlinks, destinos ignorados,
colisiones y ownership. AGENTS completo debe caber en 100 líneas antes de escribir.
Los journals y locks viven bajo runtime local. No se rompen locks desconocidos, se
hace reset ni se migra documentación propia como efecto de actualizar el núcleo.

## Skills propias del proyecto

Las skills de `.harness/project/skills/<nombre>/` generan copias `project-<nombre>`
para Codex y Claude cuando el consumidor aporta la fuente. La actualización protege
archivos propios ajenos al inventario y verifica hashes antes de retirar copias
administradas de instalaciones anteriores.

## Validación local reproducible

El ciclo de versión objetivo y `RELEASE_STATUS` se rige por
[versionado](../docs/governance/versioning.md). El validador admite mantener la
versión del borrador inicial; las pruebas de migraciones usan versiones sintéticas
aisladas, sin asumir releases instaladas.

La validación estructural se ejecuta con `node tooling/validate-framework.mjs`.
`node tooling/lint-source.mjs` requiere ShellCheck y shfmt además de Node, Bash y
Git, exclusivamente para mantenimiento de esta fuente.
`bash tooling/run-validation.sh` ejecuta la suite nativa sin exigir ShellCheck o shfmt;
`bash tooling/run-validation.sh --with-lint` incorpora esas comprobaciones.
