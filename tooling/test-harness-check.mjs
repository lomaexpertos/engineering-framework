import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { checkRepository } from './harness-check.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-check-'));
function write(file, content) {
  fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  fs.writeFileSync(path.join(root, file), content);
}
try {
  write('AGENTS.md', '# Router\n');
  write('docs/README.md', '# Contexto\n\n[Dominio](domains/billing.md#reglas)\n');
  write('docs/domains/billing.md', '# Facturación\n\n## Reglas\n\nLos importes conservan precisión.\n');
  assert.equal(checkRepository(root, { scope: 'documentation' }).ok, true);
  assert.equal(checkRepository(root, { scope: 'context' }).ok, true);
  write('docs/orphan.md', '# Fuente sin router\n');
  assert.equal(checkRepository(root, { scope: 'documentation' }).ok, false);
  fs.unlinkSync(path.join(root, 'docs/orphan.md'));
  const note = '.harness_work/temporal/aloranca/feat__pagos/resume.md';
  write(note, '# Temporal\n\n[Borrador pendiente](next.md)\n');
  assert.equal(checkRepository(root, { scope: 'context' }).ok, true);
  write('docs/domains/billing.md', `# Facturación\n\n## Reglas\n\n[Explicación](../../${note})\n`);
  assert.equal(checkRepository(root, { scope: 'documentation' }).ok, false);
  write('AGENTS.md', 'regla\n'.repeat(101));
  assert.equal(checkRepository(root, { scope: 'context' }).results.some(result => result.id === 'agents-lines' && result.status === 'failed'), true);
  assert.throws(() => checkRepository(root, { scope: 'work' }), /Scope desconocido/);
  const configFile = '.harness/project/config.json';
  const config = JSON.stringify({schema_version: 1, profiles: ['core']});
  write(configFile, config);
  assert.equal(checkRepository(root, {scope: 'extensions'}).ok, true);
  write(configFile, JSON.stringify({schema_version: 1, checks: [{scope: 'quality'}]}));
  assert.throws(() => checkRepository(root, {scope: 'extensions'}), /Unsupported project configuration/);
  assert.throws(() => checkRepository(root, {scope: 'quality'}), /Scope desconocido/);
  write('.harness/project/config.json', '{');
  assert.doesNotThrow(() => checkRepository(root, { scope: 'context' }));
  write('docs/domains/runtime/README.md', `# Runtime\n\n[Temporal][source]\n\n[source]: ../../../${note}\n`);
  assert.equal(checkRepository(root, { scope: 'documentation' }).results.some(result => result.id === 'durable-reference' && result.status === 'failed'), true);
  write(configFile, config);
  assert.throws(() => checkRepository(root, { scope: 'unknown' }), /Scope desconocido/);
  fs.symlinkSync('/tmp', path.join(root, 'escape'));
  assert.doesNotThrow(() => checkRepository(root, { scope: 'context' }));
  fs.symlinkSync('/tmp', path.join(root, 'docs/escape'));
  assert.throws(() => checkRepository(root), /symlinks/);
  fs.unlinkSync(path.join(root, 'docs/escape'));
  write('.harness/core/manifest.json', JSON.stringify({ schema_version: 2, files: { '.harness/core/example.md': 'a'.repeat(64) } }));
  assert.throws(() => checkRepository(root, { scope: 'installation' }), /framework_version/);
  console.log('Harness check tests passed.');
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
