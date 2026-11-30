# Ownership and protection

Recomendaciones administrativas para este repositorio crítico:

- Restringir escritura sobre `main` al mantenedor autorizado. Por decisión actual, el
  repositorio no exige Pull Requests.
- Validar en Docker antes de integrar cambios y antes de distribuir. Los workflows
  están retirados: no hay validación automática por push o merge a `main`.
  El canal asistido valida su snapshot antes de escribir.
- Asignar ownership específico a Policies sensibles y herramientas de distribución.
- Conservar versión/SHA fuente en metadata y cambios del consumidor en Git como
  auditoría de la instalación asistida.
- Restaurar workflows requiere autorización explícita y validación previa.

`CODEOWNERS` se agregará cuando existan identificadores reales de organización o
equipos; inventarlos produciría una protección falsa.
