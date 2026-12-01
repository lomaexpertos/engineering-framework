# Integridad administrada

El manifest registra paths y hashes SHA-256 del contenido distribuido. El scope
installation comprueba archivos presentes, rutas seguras y coincidencia de hashes.
El sincronizador protege cambios Git locales antes de reemplazar contenido.
El inventario incluye los wrappers y su helper `environment.sh`. Los hashes y el
ownership se conservan en las actualizaciones.

Se excluyen del hash del manifest el propio manifest y los archivos mixtos de
instrucciones raíz; sus regiones y límites se comprueban por contratos específicos.
Los hashes no son firmas ni detectan por sí solos un origen comprometido.

Las skills propias adaptadas para ambos clientes usan el namespace `project-*`.
Los hashes protegen sus copias administradas y cualquier archivo ajeno conserva
su ownership.
