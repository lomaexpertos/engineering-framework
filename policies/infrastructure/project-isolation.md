# Entorno del proyecto y herramientas del harness

Las dependencias, los servicios y los comandos de compilación, prueba y ejecución
pertenecen al entorno reproducible de cada proyecto. Usa la configuración vigente
para ese repositorio y ambiente. Los cambios de estado en entornos compartidos
siguen el contrato operativo y, para datos, la
[política de entrega SQL](../database/sql-change-delivery.md).

El harness usa Node.js 22 o 24, Bash y Git como herramientas transversales.
Los checks normales diagnostican herramientas faltantes. La preparación opcional
y la caché de herramientas se explican en la
[guía de validación instalada](../../checks/assurance/README.md#herramientas-transversales).
