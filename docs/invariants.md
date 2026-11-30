# Invariantes del harness

Este índice localiza la fuente canónica; las explicaciones se mantienen allí.

| Invariante | Fuente |
| --- | --- |
| Núcleo y adaptadores generados no reemplazan conocimiento/extensiones locales. | [Ownership](architecture/consumer-contract.md) |
| Una sola fuente editable de cada skill para los clientes soportados. | [Skills](../skills/README.md) |
| La operación fija su snapshot y no cambia rama, índice ni historia del consumidor. | [Distribución](architecture/distribution.md) |
| La documentación duradera se entiende sin material temporal. | [Continuidad](architecture/work-lifecycle.md) |
| Las normas no se debilitan mediante reglas locales silenciosas. | [Precedencia](../policies/precedence.md) |
| La raíz productiva de archivos operativos es fija; declararla o pasar un override no autoriza cambiarla. | [Estado runtime](../policies/infrastructure/runtime-state.md#ruta-productiva-canónica) |
| Identidad age y entrega privada tienen rutas únicas; añadir variables no autoriza cambiar recipients ni revelar valores. | [Material privado SOPS](../policies/security/sops-private-material.md) |
| Un runtime productivo propio requiere doctor determinista antes de arrancar; un diagnóstico incompleto no acredita preparación. | [Doctor de producción](../policies/infrastructure/deployment/doctor.md) |
| Backend emite a stdout/stderr y el entorno captura los logs localmente. Alloy/Loki son contexto externo no bloqueante y los labels permanecen acotados. | [Logging en runtime](../policies/infrastructure/runtime-logging.md) |
| AGENTS conserva routing compacto y no excede cien líneas. | [Contexto](../policies/ai-assisted-development/context-management.md) |
| Las aplicaciones se ejecutan en entornos aislados por proyecto. Las herramientas transversales del harness admiten Node nativo. | [Aislamiento](../policies/infrastructure/project-isolation.md) |
| El productor mantiene fuentes visibles y no se vendoriza a sí mismo. | [Decisión de arquitectura](governance/decisions/0013-project-harness.md) |
| Actualizar y recuperar preserva contenido desconocido y ediciones posteriores. | [Decisión operativa](governance/decisions/0014-safe-harness-operations.md) |
| Las guías necesarias se descubren y validan desde el consumidor sin checkout productor. | [Contexto operativo](../policies/ai-assisted-development/context-management.md) |
| Preguntar por negocio no activa una entrega; investigar el módulo actual consolida AS-IS respetando restricciones expresas. | [Conocimiento de dominios](../policies/ai-assisted-development/domain-documentation.md) |
| Los cambios materiales mantienen las fuentes y mapas afectados; documentar lo existente no equivale a implementar producto. | [Mantenimiento incremental](../policies/ai-assisted-development/domain-documentation.md) |
| Controles incompletos no acreditan éxito; los validadores estáticos no autorizan operación ni revelan valores. | [Controles de seguridad e infraestructura](architecture/assurance.md) |
