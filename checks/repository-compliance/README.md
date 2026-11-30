# Cumplimiento del consumidor

`bash .harness/check.sh` ejecuta el agregado local con Node.js 22 o 24 nativo, Bash y
Git, sin dependencias npm. Permite seleccionar un scope y salida JSON. El preflight
diagnostica requisitos faltantes antes de mutar el consumidor; no instala herramientas.

| Scope | Evidencia estructural |
| --- | --- |
| context | AGENTS, memoria acotada, enlaces/anclas y discovery. |
| documentation | Fuentes alcanzables e independencia del material temporal. |
| installation | Manifest y hashes administrados. |
| extensions | Configuración de perfiles y skills locales. |
| security | Gitleaks; archivos/índice y commits según modo y adopción. |
| deployment | Contrato de manifests, IDs, estrategias y referencias a archivos. |
| secrets | Allowlist dotenv, claves, placeholders, recipients y estado SOPS. |

Adopción, herramientas y límites: [controles de assurance](../assurance/README.md).

Las pruebas y los comandos del producto se mantienen en la automatización del
proyecto y sus resultados se comprueban por separado.

La observación visual y la corrección del conocimiento documentado requieren
evidencia propia según las políticas aplicables.

Para configurar perfiles y extender discovery, consultar
[operación de checks y extensiones](operations.md).
