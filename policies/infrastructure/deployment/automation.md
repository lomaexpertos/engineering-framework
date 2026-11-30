# Deployment automation

## Applicability

Este contrato aplica cuando un repositorio adoptó el layout corporativo y administra
mediante Bash el deployment productivo de un backend, API o servicio en servidores
fijos. No aplica a desktop, mobile, paquetes instalables, frontends cliente ni
plataformas cuyo deployment no pertenezca al repositorio. Otros runtimes de servidor
deben conservar requisitos de seguridad equivalentes, pero no están obligados a copiar
una interfaz incompatible.

## Canonical entrypoint

El entrypoint productivo **MUST** vivir en:

```text
infra/deploy/production/scripts/deploy.sh
```

Su interfaz pública **MUST** ser:

```text
deploy.sh <precheck|install|release|status|diagnose|rollback> <unidad> [versión]
```

Los módulos compartidos **MUST** vivir bajo `scripts/lib/`. Los helpers privilegiados
**MAY** vivir bajo `scripts/privileged/` únicamente cuando su alcance sea cerrado y
esté documentado.

## Requirements

Un entrypoint productivo **MUST**:

1. resolver rutas sin depender del directorio actual;
2. validar argumentos, identificadores y versiones antes de modificar el entorno;
3. ofrecer prechecks y un modo de diagnóstico sin cambios;
4. impedir ejecuciones concurrentes incompatibles sobre la misma unidad;
5. modificar únicamente la unidad solicitada;
6. respetar slots, profiles y ciclos independientes declarados;
7. validar salud y exposición después del cambio;
8. persistir estado únicamente después de la validación;
9. terminar con estado y código de salida inequívocos; y
10. documentar recuperación y rollback.

`precheck` **MUST** reutilizar el [doctor de preparación](doctor.md); todo camino de
arranque **MUST** respetar su gate, códigos y diagnóstico completo. Preparación del
host y comprobaciones de salud posteriores conservan responsabilidades distintas.

## Safety

- La automatización **MUST NOT** ejecutar una operación global cuando incluya slots
  inactivos, profiles excluyentes o unidades con ciclos independientes.
- Cambios de configuración, secretos, estado y deployment que no puedan coexistir
  **MUST** compartir el mismo lock.
- Scripts privilegiados **MUST** tener alcance cerrado y estar separados de entrypoints
  no privilegiados.
- Todo script ejecutable **MUST** declarar un shebang acorde con su intérprete.
- Los módulos reutilizables bajo una ruta como `scripts/lib/` **MUST NOT** actuar como
  entrypoints independientes.
- Diagnóstico y logs **MUST NOT** exponer secretos.
- Repetir una operación exitosa **SHOULD** converger al mismo estado sin trabajo
  destructivo innecesario.
- La automatización **MUST NOT** escribir fuera de la raíz del repositorio y del
  `RUNTIME_DIR` canónico de [runtime-state.md](../runtime-state.md):
  `/home/appmanager/<project>-runtime`. Declarar otra ruta no la autoriza. Antes de
  escribir **MUST** rechazar overrides, enlaces y destinos fuera de la raíz.
  Durante su ejecución, todo archivo mutable gestionado directamente por la
  automatización **MUST** escribirse bajo `RUNTIME_DIR`, no sobre fuentes versionadas.
  El almacenamiento interno del runtime conserva su ownership según runtime-state;
  helpers privilegiados no amplían la frontera de escritura autorizada.
