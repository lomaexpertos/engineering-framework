# Development policies router

Consulta este dominio para decisiones generales de implementación y calidad.

## Routing

- Inicializar producto, agregar aplicaciones o adoptar monorepo: [`monorepo.md`](monorepo.md).
- Entorno de compilación, pruebas y ejecución: [aislamiento de proyecto](../infrastructure/project-isolation.md).

- Estructura, patrones y autoridad de reglas: [`architecture-and-design.md`](architecture-and-design.md).
- Mantenibilidad, errores, dependencias y documentación del código: [`code-quality.md`](code-quality.md).
- Invariantes, dinero, tiempo e identificadores: [`domain-integrity.md`](domain-integrity.md).
- Carreras, reintentos y efectos únicos: [`concurrency-and-idempotency.md`](concurrency-and-idempotency.md).
- APIs, eventos, colas y webhooks: [`distributed-systems.md`](distributed-systems.md).
- Evolución y retiro de contratos: [`backwards-compatibility.md`](backwards-compatibility.md).
- Salida a stdout/stderr y trazabilidad de operaciones críticas:
  [`logging.md`](logging.md).
- Pruebas y evidencia de validación: [`testing.md`](testing.md).

Los contratos específicos de un proyecto pueden ser más estrictos, pero no debilitar
estas garantías sin una excepción documentada.
