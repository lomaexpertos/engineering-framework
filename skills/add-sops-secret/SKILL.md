---
name: add-sops-secret
description: Añade una variable dotenv secreta con SOPS/age y sincroniza el contrato que la consume.
---

# Añadir una variable secreta

1. Identifica ambiente, servicio, destino y nombre de variable. Si es configuración
   pública, usa la ruta pública del proyecto. Para secretos, consulta
   `.harness/core/policies/security/sops-private-material.md` y
   `.harness/core/policies/security/encrypted-environment-contract.md`.
2. Pide solo que depositen el valor en `$HOME/.config/sops/inputs/<servicio>.<VARIABLE>`.
   Valida dueño, permisos y ausencia de symlinks en las rutas privadas según la política.
   Desde la raíz, usa `bash .harness/setup.sh --check --json` para localizar SOPS.
   Si falta, prepáralo con `bash .harness/setup.sh`. Para editar un archivo existente,
   valida primero con `bash .harness/check.sh --scope secrets`.
3. Define `sops_bin` con la ruta resuelta, `input` con la entrega, `ciphertext` con la
   ruta real y `variable` con el nombre. Usa `mktemp -d "$HOME/.config/sops/.alta.XXXXXXXX"`
   para preparar `candidate` fuera del repo. Si ya hay ciphertext, cópialo ahí.
   Para el primero, confirma la regla age aplicable en `.sops.yaml`.

```bash
source .harness/environment.sh && harness_require_node || exit 1
node --input-type=module - "$sops_bin" "$input" "$ciphertext" "$candidate" "$variable" <<'JS'
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
const [sops, input, ciphertext, candidate, key] = process.argv.slice(2);
const { HOME, PATH } = process.env;
const env = { HOME, PATH, XDG_CONFIG_HOME: HOME + '/.config',
  SOPS_AGE_KEY_FILE: HOME + '/.config/sops/age/keys.txt' };
const run = (args, input) => {
  const result = spawnSync(sops, args, { env, input, encoding: 'utf8', timeout: 10000 });
  if (result.status !== 0) throw new Error();
  return result.stdout;
};
const decrypt = file => JSON.parse(run(['decrypt', '--input-type', 'dotenv', '--output-type', 'json', file]));
try {
  const value = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true })
    .decode(readFileSync(input)).replace(/\r?\n$/, '');
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key) || key.startsWith('sops_') || /[\0\r\n]/.test(value)) throw new Error();
  const existing = existsSync(ciphertext);
  const before = existing ? decrypt(ciphertext) : {};
  if (Object.hasOwn(before, key)) throw new Error();
  if (existing) run(['set', '--value-stdin', '--input-type', 'dotenv', '--output-type', 'dotenv', candidate, JSON.stringify([key])], JSON.stringify(value));
  else run(['encrypt', '--input-type', 'json', '--output-type', 'dotenv', '--filename-override', ciphertext, '--output', candidate], JSON.stringify({ [key]: value }));
  if (!readFileSync(candidate, 'utf8').split('\n').some(line => line.startsWith(key + '=ENC['))) throw new Error();
  if (!isDeepStrictEqual(decrypt(candidate), { ...before, [key]: value })) throw new Error();
} catch {
  console.error('Alta SOPS sin verificar. Conserva la entrega privada y revisa clave, identidad y regla.');
  process.exitCode = 1;
}
JS
```

4. Si pasa, confirma que la entrada y el original siguen intactos y aplica el
   candidato cifrado. Añade el nombre a `config/secret-files.conf` y
   `VARIABLE=<REDACTED>` al sanitizado. Ajusta el consumidor y, para un destino
   nuevo, declara `runtime_files`. Repite `bash .harness/check.sh --scope secrets`
   y ejecuta `bash .harness/check.sh --scope security` antes de entregar.
   Retira la entrada solo tras verificar el alta. Limpia el candidato también ante
   un fallo. Reporta nombres y resultados, sin mostrar valores ni activar el deploy.
