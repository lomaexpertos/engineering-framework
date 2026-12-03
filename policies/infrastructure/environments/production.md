# Production environment

## Purpose

Organizar las unidades productivas y hacer que su instalación, operación y
recuperación sean repetibles y auditables.

## Requirements

1. Producción **MUST** identificar cada unidad desplegable, su runtime, topología,
   servicios, configuración, secretos y responsable de automatización.
2. Los servicios que compartan host, red, ciclo operativo o controlador de tráfico
   **MAY** agruparse en una unidad principal.
3. Una unidad con host, aislamiento o ciclo diferente **MUST** declararse y operarse de
   forma independiente.
4. Cada unidad independiente **MUST** contar con artefacto de ejecución, configuración
   y secretos identificables, health check, automatización de instalación/actualización
   y procedimiento de recuperación.
5. La separación física en otro host **MUST NOT** utilizarse como justificación para
   mantener un deployment manual o no auditable.
6. Producción **MUST** documentar prerrequisitos, el checkout usado para `git pull`,
   [inicialización del runtime](../deployment/automation.md), prechecks, instalación, deployment,
   estado, diagnóstico, estrategias por servicio y operaciones restringidas.
7. Archivos descifrados, locks y estado generado **MUST NOT** formar parte de las
   fuentes versionadas.
8. La raíz de estado operativo **MUST** ser `/home/appmanager/<project>-runtime`,
   conforme a [runtime-state.md](../runtime-state.md). No se deriva del layout de
   fuentes ni admite otra raíz por decisión técnica del agente.
9. Cada repositorio con runtime productivo propio **MUST** implementar el
   [doctor de preparación](../deployment/doctor.md), documentarlo y exigir su
   aprobación antes del primer arranque y de activar una versión/configuración nueva.

La estructura de artefactos versionados puede variar por tecnología, sin modificar
la raíz productiva de estado. Debe satisfacer
[`../repository-layout.md`](../repository-layout.md) y declarar sus servicios mediante
[`../deployment/manifest.md`](../deployment/manifest.md).
