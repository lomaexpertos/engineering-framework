import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {syncConsumer} from './sync-consumer.mjs';
import {checkRepository} from './harness-check.mjs';

const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-pilot-'));
const root = path.join(temporary, 'project');
const remote = path.join(temporary, 'remote.git');
const other = path.join(temporary, 'second-copy');
const previous = {repository: process.env.GITHUB_REPOSITORY, sha: process.env.GITHUB_SHA};
const branch = 'feat/pagos';
const memory = '.harness_work/temporal/aloranca/feat__pagos/resume.md';
const secondMemory = '.harness_work/temporal/colleague/feat__pagos/resume.md';
const note = '# Continuidad\n\nPendiente verificar el redondeo.\n';
const git = (cwd, ...args) => execFileSync('git', args, {cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']});
const read = (cwd, file) => fs.readFileSync(path.join(cwd, file), 'utf8');
function write(cwd, file, content) {
  fs.mkdirSync(path.dirname(path.join(cwd, file)), {recursive: true});
  fs.writeFileSync(path.join(cwd, file), content);
}
function commit(cwd, message) {
  git(cwd, 'add', '.');
  git(cwd, '-c', 'user.name=Harness pilot', '-c', 'user.email=pilot@example.invalid', 'commit', '--quiet', '-m', message);
}

try {
  process.env.GITHUB_REPOSITORY = 'lomaexpertos/engineering-framework';
  process.env.GITHUB_SHA = 'a'.repeat(40);
  fs.mkdirSync(root);
  git(root, 'init', '--quiet', '-b', branch);
  write(root, '.gitignore', '.harness_work/runtime/\n');
  commit(root, 'Initialize fixture');
  assert.equal(syncConsumer(root).operation, 'install');
  for (const retired of ['.harness/agents.sh', '.harness/work.sh', '.agents/skills/coordinate-work', '.claude/skills/close-initiative']) {
    assert.equal(fs.existsSync(path.join(root, retired)), false, retired);
  }
  assert.equal(fs.existsSync(path.join(root, '.harness_work/temporal')), false);
  const guide = read(root, '.harness/core/policies/ai-assisted-development/memory-and-continuity.md');
  assert.ok(guide.includes(path.dirname(memory) + '/'));
  for (const [original, normalized] of [
    ['feat/pagos', 'feat__pagos'],
    ['feat-pagos', 'feat-pagos'],
    ['feat_pagos', 'feat_pagos'],
    ['feat__pagos', 'feat%5F%5Fpagos'],
    ['feat_/pagos', 'feat%5F__pagos'],
    ['feat/_pagos', 'feat__%5Fpagos'],
  ]) {
    assert.ok(guide.includes(`| \`${original}\` | \`${normalized}\` |`));
  }

  const full = checkRepository(root);
  assert.equal(full.ok, true, JSON.stringify(full.results.filter(row => row.status === 'failed')));
  for (const scope of ['context', 'documentation', 'installation', 'extensions', 'work']) {
    const configuration = JSON.stringify({
      schema_version: 1,
      runners: {node: {image: 'node:22.19.0-alpine3.22'}},
      checks: [{id: 'required', scope, required: true, argv: ['false'], runner: 'node', timeout_seconds: 10, evidence: 'process result', applicability: 'pilot validation'}],
    });
    write(root, '.harness/project/config.json', configuration);
    const failure = {
      schema_version: 1,
      config_sha256: crypto.createHash('sha256').update(configuration).digest('hex'),
      checks: [{id: 'required', exit_code: 1, executed_at: '2026-10-28T12:00:00.000Z'}],
    };
    assert.equal(checkRepository(root, {scope, externalResults: failure}).ok, false, `required failure in ${scope}`);
    assert.equal(checkRepository(root, {scope}).ok, false, `required missing evidence in ${scope}`);
  }
  fs.unlinkSync(path.join(root, '.harness/project/config.json'));

  write(root, memory, note);
  write(root, 'docs/README.md', '# Knowledge\n\n[Payments](payments.md)\n');
  write(root, 'docs/payments.md', '# Payments\n\nAmounts use integer cents.\n');
  const durable = read(root, 'docs/payments.md');
  commit(root, 'Save versioned branch context');
  assert.equal(git(root, 'ls-files', memory).trim(), memory);

  git(temporary, 'init', '--bare', '--quiet', remote);
  git(root, 'push', remote, branch);
  git(temporary, 'clone', '--quiet', '--branch', branch, remote, other);
  assert.equal(read(other, memory), note);
  write(other, secondMemory, '# Continuidad\n\nRevisar los casos en centavos.\n');
  commit(other, 'Save context for another person');
  git(other, 'push', 'origin', branch);
  git(root, 'pull', '--ff-only', remote, branch);
  assert.equal(read(root, memory), note);
  assert.equal(read(root, secondMemory), read(other, secondMemory));

  process.env.GITHUB_SHA = 'b'.repeat(40);
  const update = syncConsumer(root);
  assert.ok(update.updated.includes('.harness/core/manifest.json'));
  assert.equal(read(root, memory), note);
  assert.equal(read(root, secondMemory), read(other, secondMemory));
  git(root, 'rm', '--', memory);
  commit(root, 'Retire a temporary note');
  assert.equal(git(root, 'show', `HEAD^:${memory}`), note);
  assert.equal(read(root, secondMemory), read(other, secondMemory));
  assert.equal(read(root, 'docs/payments.md'), durable);
  assert.equal(checkRepository(root, {scope: 'documentation'}).ok, true);
  console.log('Harness pilot passed: installed memory guide, separate people on the same branch, Git recovery in a second checkout, update ownership and independent permanent docs.');
} finally {
  for (const [key, value] of [['GITHUB_REPOSITORY', previous.repository], ['GITHUB_SHA', previous.sha]]) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  fs.rmSync(temporary, {recursive: true, force: true});
}
