# Architecture and design

## Requirements

1. La arquitectura documentada y las fronteras existentes **MUST** inspeccionarse antes de decidir una estructura nueva.
2. La complejidad **SHOULD** ser proporcional al objetivo. Resolver directamente
   una tarea acotada y reutilizar las convenciones existentes. Una responsabilidad,
   frontera o variación real puede justificar separar módulos para que el código
   siga siendo fácil de cambiar al crecer.
3. DDD, patrones, capas o abstracciones adicionales **MAY** utilizarse cuando el dominio o la variación real los justifique; **MUST NOT** introducirse por preferencia estética.
4. Las reglas de negocio **MUST** residir en una autoridad canónica identificable y **MUST NOT** duplicarse de forma divergente entre controladores, UI, jobs o integraciones.
5. Una modificación material de límites, contratos o decisiones arquitectónicas **MUST** actualizar la documentación canónica aplicable.
6. Un cambio **MUST** seguir el paradigma dominante del proyecto y **MUST NOT**
   convertir un sistema legacy a DDD, otra arquitectura o un framework distinto fuera
   del alcance aprobado.
7. Cuando el lenguaje y el paradigma del proyecto lo permitan, **SHOULD**
   aplicarse buenas prácticas de programación orientada a objetos. Considerar
   interfaces, implementaciones abstractas, factories, abstract factories,
   adaptadores y repositorios cuando una frontera, variación real o la
   arquitectura vigente justifique la abstracción. Para una decisión simple,
   usar un `if` o `switch` si resuelve el caso.
