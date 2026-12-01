# Deployment automation

## Applicability

Este contrato aplica cuando un repositorio adoptó el layout corporativo y administra
mediante Bash el deployment productivo de un backend, API o servicio en servidores
fijos. No aplica a desktop, mobile, paquetes instalables, frontends cliente ni
plataformas cuyo deployment no pertenezca al repositorio. Otros runtimes de servidor
deben conservar requisitos de seguridad equivalentes, pero no están obligados a copiar
una interfaz incompatible.

## Checkout y preparación en el servidor

El código y la configuración versionada **MUST** actualizarse con
`git pull --ff-only` en el checkout del servidor que va a ejecutar la aplicación.
El README de producción identifica la rama, el checkout, la unidad y los pasos
de operación.

El proyecto mantiene dos scripts versionados:

```text
infra/deploy/production/scripts/init.sh
infra/deploy/production/scripts/deploy.sh
```

Después del pull, ejecutar `init.sh` como `appmanager` para preparar o actualizar
`/home/appmanager/<project>-runtime`. El inicializador comprueba primero la ruta
canónica y prepara `RUNTIME_DIR/scripts/` con los scripts operativos, sus módulos
y la revisión de origen. Repetirlo conserva el estado, los locks y los secretos.
Si una actualización de scripts puede cruzarse con una operación de la unidad,
usa el mismo lock y conserva una versión operativa completa hasta poder publicar
el conjunto nuevo. Preparar los scripts y activar un release son operaciones
separadas.

Las operaciones se invocan desde el runtime. La interfaz de
`RUNTIME_DIR/scripts/deploy.sh` **MUST** ser:

```text
deploy.sh <precheck|install|release|restart|status|diagnose|rollback> <unidad> [versión]
```

`install` instala la unidad. `release` activa la versión indicada, incluida su
imagen cuando el servicio se entrega como imagen. `restart` reinicia la versión
activa de la unidad. Para un backend blue/green con requisito de continuidad,
mantener un slot sano atendiendo tráfico durante el reinicio. `rollback` usa
la versión o slot anterior. Aplicar la
[estrategia declarada](strategies.md) y conservar el estado activo hasta validar
la operación.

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
6. respetar los slots y los ciclos independientes declarados;
7. validar salud y exposición después del cambio;
8. persistir estado únicamente después de la validación;
9. terminar con estado y código de salida inequívocos; y
10. documentar recuperación y rollback.

`init.sh` deja disponible el [doctor de preparación](doctor.md) en
`RUNTIME_DIR/scripts/doctor.sh`. `precheck` **MUST** reutilizar ese doctor y
todo camino de arranque **MUST** respetar su resultado. Preparación del
host y comprobaciones de salud posteriores conservan responsabilidades distintas.

## Safety

- La automatización **MUST NOT** ejecutar una operación global que afecte slots
  inactivos o unidades con ciclos independientes.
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
