# Deployment policies router

| Tarea | Policies |
| --- | --- |
| Elegir o revisar una estrategia | [`strategies.md`](strategies.md) |
| Crear o modificar `deployment.yaml` | [`manifest.md`](manifest.md) |
| Hacer pull en el servidor, preparar el runtime o escribir scripts operativos | [`automation.md`](automation.md) |
| Validar preparación antes del primer arranque | [`doctor.md`](doctor.md) |
| Cambiar proxy, certificados Cloudflare, slots, upstreams o cutover | [`traffic-management.md`](traffic-management.md) |
| Diseñar recuperación o reversión | [`rollback.md`](rollback.md) |

Un deployment normalmente requiere estrategia, manifest, automatización y rollback.
Carga `traffic-management.md` únicamente cuando exista conmutación explícita de tráfico.
