import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {syncConsumer} from './sync-consumer.mjs';

const source = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-native-'));
const originalProvenance = [process.env.GITHUB_REPOSITORY, process.env.GITHUB_SHA];
function run(command, args, cwd, env = {}) {
  return spawnSync(command, args, {cwd, env: {...process.env, ...env}, encoding: 'utf8'});
}
function success(result) {
  assert.equal(result.status, 0, `${result.error?.message || ''}\n${result.stdout}\n${result.stderr}`);
  return result.stdout;
}
function git(cwd, ...args) {return success(run('git', args, cwd)).trim();}
function put(root, file, content, mode) {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), {recursive: true});
  fs.writeFileSync(target, content, mode ? {mode} : {});
}
function fixture(name) {
  const root = path.join(temporary, name);
  fs.mkdirSync(root);
  git(root, 'init', '-q', '-b', 'feature/native');
  git(root, 'config', 'user.name', 'Harness native test');
  git(root, 'config', 'user.email', 'native@example.invalid');
  git(root, 'commit', '-qm', 'Initial fixture', '--allow-empty');
  return root;
}
function snapshot(root) {
  const entries = [];
  function walk(directory) {
    for (const entry of fs.readdirSync(directory, {withFileTypes: true})) {
      if (entry.name === '.git') continue;
      const target = path.join(directory, entry.name);
      if (entry.isDirectory()) walk(target);
      else entries.push([path.relative(root, target), fs.readFileSync(target).toString('base64')]);
    }
  }
  walk(root);
  return entries.sort();
}
function toolPath(name, {node = true, incompatible = false} = {}) {
  const bin = path.join(temporary, name);
  fs.mkdirSync(bin);
  // Explicit shared utilities make the preflight independent of the host PATH.
  for (const tool of ['bash', 'git', 'dirname', 'mktemp', 'rm', 'basename', 'cat', 'id', 'date', 'mkdir']) {
    const result = run('bash', ['-c', 'command -v "$1"', 'native-test', tool], source);
    if (result.status === 0) fs.symlinkSync(result.stdout.trim(), path.join(bin, tool));
  }
  if (incompatible) put(bin, 'node', '#!/bin/bash\nprintf "v20.19.0\\n"\n', 0o755);
  else if (node) fs.symlinkSync(process.execPath, path.join(bin, 'node'));
  if (!node || incompatible) {
    const actualGit = fs.readlinkSync(path.join(bin, 'git'));
    fs.unlinkSync(path.join(bin, 'git'));
    put(bin, 'git', `#!/bin/bash\nprintf '%s\\n' "$*" >> "$GIT_PREFLIGHT_LOG"\nexec '${actualGit}' "$@"\n`, 0o755);
  }
  return bin;
}
try {
  process.env.GITHUB_REPOSITORY = 'lomaexpertos/engineering-framework';
  process.env.GITHUB_SHA = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
  const consumer = fixture('consumer');
  syncConsumer(consumer);
  git(consumer, 'add', '.');
  git(consumer, 'commit', '-qm', 'Install fixture');
  const tools = toolPath('native-tools');
  const report = JSON.parse(success(run('bash', ['.harness/check.sh', '--json'], consumer, {PATH: tools})));
  assert.equal(report.ok, true);
  const absent = toolPath('without-node', {node: false});
  const old = toolPath('old-node', {incompatible: true});
  for (const PATH of [absent, old]) {
    for (const [script, args] of [
      [path.join(consumer, '.harness/check.sh'), ['--json']],
      [path.join(consumer, '.harness/update.sh'), []],
      [path.join(source, 'tooling/bootstrap-harness.sh'), [consumer]],
      [path.join(source, 'tooling/run-validation.sh'), []],
    ]) {
      const before = snapshot(consumer);
      const scratch = path.join(temporary, `preflight-${path.basename(PATH)}`);
      fs.mkdirSync(scratch, {recursive: true});
      const gitLog = path.join(temporary, 'preflight-git.log');
      fs.writeFileSync(gitLog, '');
      const result = run('bash', [script, ...args], consumer, {PATH, TMPDIR: scratch, GIT_PREFLIGHT_LOG: gitLog});
      assert.equal(result.status, 2, `${script}: ${result.stdout}\n${result.stderr}`);
      assert.match(result.stderr, /[Nn]ode/);
      assert.deepEqual(snapshot(consumer), before, `${script} mutated consumer before Node preflight`);
      assert.deepEqual(fs.readdirSync(scratch), [], `${script} created a source checkout before Node preflight`);
      assert.doesNotMatch(fs.readFileSync(gitLog, 'utf8'), /\b(?:init|fetch|clone)\b/, `${script} fetched before Node preflight`);
    }
  }
  const lintPreflight = run('bash', [path.join(source, 'tooling/run-validation.sh'), '--with-lint'], source, {PATH: tools});
  assert.equal(lintPreflight.status, 2, lintPreflight.stderr);
  assert.match(lintPreflight.stderr, /shellcheck/);
  assert.match(lintPreflight.stderr, /shfmt/);
  assert.equal(lintPreflight.stdout, '', 'validation started before lint prerequisites were checked');
  // A local committed source and process-only Git URL mapping exercise real fetch,
  // source validation and sync without depending on the network or GitHub credentials.
  const origin = path.join(temporary, 'origin');
  fs.cpSync(source, origin, {recursive: true, filter: file => !['.git', 'node_modules', '.harness_work'].includes(path.basename(file))});
  git(origin, 'init', '-q', '-b', 'main');
  git(origin, 'config', 'user.name', 'Harness native test');
  git(origin, 'config', 'user.email', 'native@example.invalid');
  git(origin, 'add', '.');
  git(origin, 'commit', '-qm', 'Local source');
  const sha = git(origin, 'rev-parse', 'HEAD');
  const env = {
    PATH: tools,
    GIT_CONFIG_COUNT: '2', GIT_CONFIG_KEY_0: `url.file://${origin}.insteadOf`,
    GIT_CONFIG_VALUE_0: 'https://github.com/lomaexpertos/engineering-framework.git',
    GIT_CONFIG_KEY_1: 'protocol.file.allow', GIT_CONFIG_VALUE_1: 'always',
  };
  const updateTarget = fixture('update-target');
  syncConsumer(updateTarget);
  git(updateTarget, 'add', '.');
  git(updateTarget, 'commit', '-qm', 'Install previous snapshot');
  const beforeUpdate = snapshot(updateTarget);
  success(run('bash', ['.harness/update.sh', '--ref', sha, '--check'], updateTarget, env));
  assert.deepEqual(snapshot(updateTarget), beforeUpdate, 'update --check mutated the consumer');
  success(run('bash', ['.harness/update.sh', '--ref', sha], updateTarget, env));
  const updated = JSON.parse(fs.readFileSync(path.join(updateTarget, '.harness/core/manifest.json')));
  assert.equal(updated.source_commit, sha);
  const bootstrapTarget = fixture('bootstrap-target');
  success(run('bash', [path.join(source, 'tooling/bootstrap-harness.sh'), bootstrapTarget], source, env));
  const bootstrapped = JSON.parse(fs.readFileSync(path.join(bootstrapTarget, '.harness/core/manifest.json')));
  assert.equal(bootstrapped.source_commit, sha);
  fs.unlinkSync(path.join(origin, 'README.md'));
  git(origin, 'add', '.');
  git(origin, 'commit', '-qm', 'Invalid source fixture');
  const invalidSha = git(origin, 'rev-parse', 'HEAD');
  const beforeInvalidSource = snapshot(updateTarget);
  const invalidSource = run('bash', ['.harness/update.sh', '--ref', invalidSha], updateTarget, env);
  assert.notEqual(invalidSource.status, 0, 'invalid source bypassed framework validation');
  assert.match(invalidSource.stderr, /Required structure|README\.md/);
  assert.deepEqual(snapshot(updateTarget), beforeInvalidSource, 'invalid source mutated consumer');
  fs.unlinkSync(path.join(origin, 'templates/project/.harness/environment.sh'));
  git(origin, 'add', '.');
  git(origin, 'commit', '-qm', 'Legacy snapshot without native helper');
  const legacyTarget = fixture('legacy-bootstrap-target');
  const beforeLegacyBootstrap = snapshot(legacyTarget);
  const legacyBootstrap = run('bash', [path.join(source, 'tooling/bootstrap-harness.sh'), legacyTarget], source, env);
  assert.equal(legacyBootstrap.status, 2, legacyBootstrap.stderr);
  assert.match(legacyBootstrap.stderr, /lacks the native harness environment helper/);
  assert.deepEqual(snapshot(legacyTarget), beforeLegacyBootstrap, 'legacy bootstrap mutated consumer');
  const pinnedTarget = fixture('pinned-bootstrap-target');
  success(run('bash', [path.join(source, 'tooling/bootstrap-harness.sh'), pinnedTarget, '--ref', sha], source, env));
  const pinned = JSON.parse(fs.readFileSync(path.join(pinnedTarget, '.harness/core/manifest.json')));
  assert.equal(pinned.source_commit, sha, 'bootstrap ignored its explicitly selected native snapshot');
  console.log('Native runtime tests passed: built-in checks, Node preflight, local-source update and bootstrap.');
} finally {
  for (const [index, key] of ['GITHUB_REPOSITORY', 'GITHUB_SHA'].entries()) {
    if (originalProvenance[index] === undefined) delete process.env[key];
    else process.env[key] = originalProvenance[index];
  }
  fs.rmSync(temporary, {recursive: true, force: true});
}
