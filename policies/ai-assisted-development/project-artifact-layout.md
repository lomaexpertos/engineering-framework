# Project artifact layout

## Purpose

Separar metodología distribuida, conocimiento duradero y trabajo descartable.

## Ownership

| Ruta del consumidor | Autoridad |
| --- | --- |
| `.harness/core/` y wrappers administrados | Salida generada; actualizar desde la fuente, no editar localmente. |
| `.harness/project/` | Policies y skills locales, y configuración de controles de secretos e infraestructura. |
| `docs/` | Conocimiento y planificación de alto nivel del proyecto. |
| `.harness_work/temporal/<persona>/<rama-normalizada>/` | Memoria y material temporal versionados por el proyecto. |
| `.harness_work/runtime/` | Locks y journals locales de actualización, ignorados en Git. |
| `.agents/skills/`, `.claude/skills/` administradas | Skill de alta SOPS y copias opcionales de las skills propias. |

## Requirements

1. El actualizador **MUST NOT** sobrescribir documentación, memoria, historial o
   extensiones locales. Retirar contenido requiere ownership demostrado.
2. `docs/README.md` **MUST** dirigir al conocimiento vigente. Se permiten fuentes
   temáticas por producto, sistema o dominio; un README basta para un dominio pequeño.
   La jerarquía, cobertura AS-IS e inventarios siguen
   [domain-documentation.md](domain-documentation.md).
3. `docs/decisions/` conserva decisiones duraderas, razones, consecuencias, estado y
   sucesor. Los ADR no se clasifican como evidencia descartable.
4. `docs/invariants.md` **SHOULD** ser un índice de fuentes canónicas, sin repetir
   explicaciones de invariantes de dominio. `docs/roadmap/` describe resultados
   futuros, avance y pendientes altos; no presenta TO-BE como comportamiento vigente.
5. Borradores, planes, reportes y evidencia temporal **MUST** guardarse según
   [memoria y continuidad](memory-and-continuity.md). La documentación permanente
   debe conservar sentido y utilidad después de retirarlos.
6. Código, tests, SQL, assets e infraestructura ejecutables **MUST** permanecer en las
   rutas productivas del proyecto.
7. No se deben crear carpetas o documentos vacíos para capacidades no utilizadas.
8. Migrar contenido heredado es una operación autorizada separada del update.
   **MUST NOT** producir dos fuentes canónicas ni borrar el contexto heredado por edad.
9. El productor **MAY** mantener fuentes visibles en `policies/`, `checks/`
    y `tooling/`, con conocimiento propio en `docs/`; no debe vendorizarse a sí mismo.

Las rutas SQL e infraestructura siguen en sus Policies especializadas.
