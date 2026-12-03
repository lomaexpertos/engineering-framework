# Logging

## Salida de aplicación

- Los procesos de aplicación que se ejecutan en el servidor, incluidos backends,
  workers y jobs, **MUST** emitir todos sus logs a `stdout` o `stderr`. Usar
  `stdout` para debug, información y advertencias, y `stderr` para errores
  y fallos fatales. Emitir cada evento una sola vez.
- Reutilizar el logger de consola del proyecto y emitir un evento JSON por línea.
  Los logs de la aplicación **MUST NOT** enviarse a archivos, a un colector directo
  ni a otro destino. La [captura del runtime](../infrastructure/runtime-logging.md)
  recoge ambos streams.

## Operaciones críticas

- Todo proceso de negocio con complejidad, prioridad o impacto material **MUST**
  quedar trazado desde la misma entrega. Incluye nómina, ventas, pagos, facturación,
  autorizaciones, conciliaciones y cambios de saldos, inventarios o folios.
  Registrar eventos en pasos relevantes del negocio, sin instrumentar cada función.
- Los eventos **MUST** correlacionar inicio, decisiones, operaciones y resultados
  intermedios, resultado final y, cuando ocurra, rechazo o fallo. Incluir el ID o
  clave del registro, su nombre, título o descripción según el caso, y los datos
  usados para tomar la decisión o reproducir el cálculo. Identificar al actor y
  registrar la regla aplicada, cuando corresponda.
- En nómina, registrar el ID y nombre de la persona, sueldo, bases, tasas,
  operandos, operaciones, redondeos y resultados que expliquen el cálculo.
  En una venta, registrar la clave de la venta, el ID y nombre del cliente,
  importes, tipo de cambio y saldos relevantes. Ajustar los campos al caso y
  conservar los valores necesarios para reconstruirlo.
- Un rechazo o fallo debe identificar el paso, la causa conocida y sus efectos.
  El manejador general registra el error una vez con el contexto de la operación.
  La validación **MUST** comprobar con datos de prueba que se reconstruyen
  un éxito y el rechazo o fallo relevante. Cubrir reintentos, concurrencia y
  resultados parciales cuando apliquen.
- Para una reparación SQL manual, prever un registro de ejecución con alcance,
  responsable, motivo, conteos y resultado.

## Campos y cardinalidad

- Incluir `timestamp` UTC, `level`, `event`, `message`, `project`, `app` y
  `environment` con las convenciones del proyecto. Reutilizar la correlación
  existente, como `request_id` o `trace_id`.
- En eventos HTTP, incluir `method`, ruta normalizada, `status` y
  `duration_ms` cuando existan. La ruta se registra como plantilla, por ejemplo
  `/orders/{id}`, sin copiar la URL cruda ni su query string.
- Usar `project`, `app` y `environment` como labels base. Identificadores,
  nombres de personas o clientes, importes y rutas se consultan como campos
  del evento. Otras etiquetas requieren un contrato explícito y cardinalidad
  acotada.

## Límites de datos

- Excluir números de cuenta. Registrar un identificador fiscal solo cuando
  intervenga realmente en la operación. Los [secretos](../security/secrets.md),
  incluidas credenciales, tokens y claves, **MUST NOT** aparecer en logs.
  Seleccionar los campos del evento en lugar de copiar payloads completos.
- Codificar los valores para que la entrada de un usuario no pueda falsificar
  eventos. Proteger acceso y retención conforme a los datos registrados.
- El logging crítico debe permanecer activo. Una falla de captura no debe
  corromper el efecto de negocio. Cuando perder evidencia sea material, la
  pérdida debe ser detectable y contar con recuperación o reconciliación.
  Los logs no sustituyen el estado transaccional ni la auditoría durable.
