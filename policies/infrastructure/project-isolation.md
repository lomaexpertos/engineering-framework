# Aislamiento del trabajo de proyecto

## Propósito

Mantener el host estable entre proyectos y sesiones; el entorno del producto debe
ser reproducible y distinto de la infraestructura general que opera al agente.

## Contrato

1. Compilar, ejecutar, preparar, probar o analizar código de proyecto **MUST** ocurrir
   en el entorno aislado del proyecto, con versiones y dependencias declaradas,
   aunque ya existan herramientas compatibles en el host.
2. Antes de ejecutar, **MUST** inspeccionar la configuración y automatización del
   entorno del proyecto y reutilizarlas cuando sean válidas.
3. Runtimes, SDK, gestores, dependencias, extensiones, compiladores y linters del
   producto **MUST NOT** instalarse en el host como atajo. Migraciones y seeds se
   ejecutan desde el entorno de la aplicación.
4. Servicios de estado **MUST** tener instancias/versiones propias, readiness y
   datos aislados. No conectar pruebas a producción o servicios compartidos sin
   autorización explícita.
5. Git, clientes de agentes y utilidades transversales pueden operar en host;
   no sustituyen el runtime del producto. Antes de instalar infraestructura general,
   comprobar lo existente y explicar su propósito y fuente confiable.
   El runtime del harness es infraestructura transversal: sus wrappers, bootstrap,
   validadores y operaciones de continuidad/distribución **MAY** ejecutarse con
   Node.js 22 o 24 nativo, Bash y Git, sin dependencias npm. Esta autorización no incluye
   código, pruebas, builds, linters ni servicios del producto consumidor. El
   proyecto mantiene sus comandos de validación y dependencias.
   Las herramientas del harness **MUST** diagnosticar dependencias faltantes antes
   de mutar el consumidor. Un setup explícito, solicitado directamente o mediante
   `check.sh --setup`, **MAY** instalar automáticamente runtimes y herramientas
   transversales fijados, verificando integridad y usando caché del usuario sin
   reemplazar ejecutables personales ni exigir PATH manual. Check normal y update
   **MUST NOT** descargar herramientas implícitamente; el diagnóstico de setup
   **MUST** ser de solo lectura. Esta preparación **MUST NOT** instalar dependencias
   del producto, clientes de agentes, credenciales ni identidades privadas.
   ShellCheck y shfmt pertenecen al mantenimiento de la fuente del harness; no son
   requisitos de sus consumidores.
6. Usar un usuario sin privilegios cuando sea viable y limitar acceso a archivos,
   red y recursos compartidos. Los entornos de prueba **MUST NOT** recibir secretos.
7. Eliminar solo recursos propios identificados.
8. La entrega **MUST** informar el entorno y los comandos realmente utilizados; una
   comprobación no ejecutada no cuenta como aprobada.

## Excepciones

Si el entorno aislado no permite ejecutar razonablemente la tarea, detener esa ejecución antes
de instalar dependencias del producto en host. Documentar limitación, alternativas,
alcance, impacto y retirada, y solicitar excepción explícita según la Policy de
[precedencia](../precedence.md). Una excepción puntual no autoriza otros proyectos.
