---
name: implement-feature
description: Localiza los contratos técnicos aplicables al implementar una capacidad de producto.
---

# Implement Feature

Entregar la capacidad solicitada dentro del estilo y los contratos del proyecto.

## Contrato de trabajo

- Localizar las Policies y la documentación del área afectada; conservar arquitectura,
  nomenclaturas, contratos y componentes vigentes.
  Comprobar en el código vigente las premisas que afectará el cambio según
  `ai-assisted-development/domain-documentation.md`; la documentación evita
  reconstruir el módulo, pero no sustituye esa verificación.
- Si se crea una aplicación o cambia su frontera/release, aplicar
  `development/monorepo.md` y `git/application-releases.md` con `configure-monorepo`.
  Una funcionalidad interna no obliga a configurar de nuevo CI ni todo el monorepo.
- Aplicar `development/logging.md` desde el mismo cambio cuando se cree o modifique
  una operación crítica. El tamaño del diff no exime motores de cálculo, facturación,
  correcciones, autorizaciones ni efectos financieros o de integridad.
- Backend nuevo o cambio de logger/salida productiva: aplicar `development/logging.md`
  e `infrastructure/container-logging.md`; no inventar transporte directo a Loki,
  archivos de aplicación ni labels por endpoint/identificador.
- Si crece el contrato de variables secretas, aplicar `security/sops-age.md` y
  `encrypted-environment-contract.md` con `manage-secrets`; añadir la variable al
  backend no deja completa su entrega sin ciphertext/manifiesto/sanitizado coherentes.
- Consultar [contratos por superficie](references/contracts.md) si el cambio
  cruza dominios.
- El modelo elige el diseño, orden de implementación y pruebas dentro de esas
  restricciones. No introducir otra arquitectura, plataforma o entregable ajeno.
- Actualizar explicaciones, mapas, inventarios y conteos canónicos afectados ante
  cambios materiales, con `spec-documentar`; conservar evidencia proporcional cuando
  se necesite en la carpeta indicada por `ai-assisted-development/memory-and-continuity.md`.

## Resultado esperado

Comportamiento completo y evidencia proporcional según `development/testing.md`.
En flujos críticos, demostrar que los eventos permiten reconstruir decisiones,
resultado y fallas; no entregar ese logging como una tarea futura.
Reportar resultado, validaciones y pendientes reales, sin narrar procedimientos internos.
