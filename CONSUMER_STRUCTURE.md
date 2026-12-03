# Estructura del consumidor

El contrato normativo está en
[consumer-contract.md](docs/architecture/consumer-contract.md).
La instalación y migración se explican en [INSTALL.md](INSTALL.md).

```text
proyecto/
├── AGENTS.md                         # Región administrada y reglas locales
├── CLAUDE.md                         # Importación compartida; preservar texto propio
├── apps/<app-id>/                    # Apps de producto; no creadas por el updater
├── .harness/
│   ├── README.md
│   ├── update.sh
│   ├── check.sh
│   ├── setup.sh                       # Prepara herramientas o diagnostica con --check
│   ├── environment.sh                 # Preflight compartido de herramientas nativas
│   ├── core/                         # No editar como fuente
│   │   ├── policies/
│   │   ├── checks/
│   │   ├── schemas/
│   │   ├── templates/
│   │   ├── runtime/
│   │   └── manifest.json
│   └── project/                      # Local; creado según necesidad
│       ├── README.md
│       ├── assurance.json            # Opcional, controles de secretos e infraestructura
│       ├── policies/
│       └── skills/
├── docs/                             # Local; no lo administra el updater
│   ├── README.md
│   ├── product/
│   ├── system/
│   ├── domains/<dominio>/
│   ├── decisions/
│   ├── invariants.md
│   └── roadmap/
├── .harness_work/                     # Propiedad del proyecto
│   ├── runtime/                       # Locks/journals; ignorar en Git
│   └── temporal/<persona>/<rama-normalizada>/  # Versionada
│       └── resume.md                  # Opcional
├── .agents/skills/<skill>/           # Alta SOPS y skills propias
└── .claude/skills/<skill>/           # Alta SOPS y skills propias
```

El árbol describe capacidades, no carpetas obligatorias. La instalación crea núcleo,
wrappers, adaptadores e instrucciones. Código, tests y artefactos operativos permanecen
en sus rutas productivas. El manifest registra ownership y hashes de archivos
administrados; no incluye contenido privado del proyecto.

Un producto nuevo comienza con `apps/<app-id>/` desde su primera aplicación; el
[contrato monorepo](policies/development/monorepo.md) y
[los ejemplos de estructura](policies/development/monorepo-layout.md) definen mapa de apps,
releases independientes y CI. Bibliotecas/herramientas no necesitan apps ficticias.
La instalación distribuye la metodología; no crea aplicaciones, reestructura un
legado ni habilita publicación o previews como efecto lateral.

`docs/README.md` dirige a fuentes de producto, sistema y dominios con la profundidad
que necesite el proyecto. Investigar un módulo mantiene su AS-IS, mapas e inventarios;
la metodología está instalada en la política
`ai-assisted-development/domain-documentation.md`. No se necesita el checkout
productor para usarla ni se crean carpetas vacías para completar el árbol.

La [guía de memoria](policies/ai-assisted-development/memory-and-continuity.md)
explica cómo localizar y guardar el material temporal por persona y rama.

Los wrappers ejecutan el runtime `.mjs` del harness con Node.js 22 o 24, Bash y Git
nativos, sin dependencias npm. El helper `environment.sh` verifica requisitos antes
de mutar el consumidor. Los checks del producto se gestionan desde el proyecto.

Las rutas heredadas `engineering/` se conservan hasta una reconciliación autorizada.
El cambio de metadata administrada no autoriza trasladar documentación propia.
