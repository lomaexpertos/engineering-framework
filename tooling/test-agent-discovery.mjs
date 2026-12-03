import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {syncConsumer} from './sync-consumer.mjs';
import {markdownLinks} from './harness-markdown.mjs';
import {sopsSkill} from './harness-skills.mjs';

const source = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-discovery-'));
const previous = {repository: process.env.GITHUB_REPOSITORY, sha: process.env.GITHUB_SHA};
const git = (...args) => execFileSync('git', args, {cwd: root, stdio: 'pipe'});
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const core = '.harness/core';
const memory = 'policies/ai-assisted-development/memory-and-continuity.md';
const domain = 'policies/ai-assisted-development/domain-documentation.md';

function files(directory) {
  return fs.readdirSync(directory, {withFileTypes: true}).flatMap(entry => {
    const absolute = path.join(directory, entry.name);
    return entry.isDirectory() ? files(absolute) : [absolute];
  });
}

function validateLinks(file) {
  for (const link of markdownLinks(read(file))) {
    if (/^(?:[a-z]+:|#)/i.test(link)) continue;
    const target = path.resolve(root, path.dirname(file), decodeURIComponent(link.split('#')[0]));
    assert.ok(target.startsWith(root + path.sep), `Installed link escapes consumer: ${file} -> ${link}`);
    assert.ok(fs.existsSync(target), `Broken installed link: ${file} -> ${link}`);
  }
}

function checkDiscovery() {
  const entrypoint = read('AGENTS.md');
  assert.ok(entrypoint.replace(/\n$/, '').split('\n').length <= 100);
  assert.match(read('CLAUDE.md'), /^@AGENTS\.md$/m);
  for (const resource of ['policies/README.md', 'policies/database/README.md', 'policies/infrastructure/README.md', 'policies/security/README.md', 'policies/development/README.md', memory, domain]) {
    assert.ok(entrypoint.includes(`${core}/${resource}`), `Missing entrypoint: ${resource}`);
  }
  assert.ok(markdownLinks(read('.harness/README.md')).includes(`core/${memory}`));
  for (const directory of ['.agents/skills', '.claude/skills']) {
    assert.deepEqual(fs.readdirSync(path.join(root, directory)), [sopsSkill]);
    assert.equal(read(`${directory}/${sopsSkill}/SKILL.md`), fs.readFileSync(path.join(source, 'skills', sopsSkill, 'SKILL.md'), 'utf8'));
  }
  for (const directory of ['policies', 'checks', 'schemas', 'templates']) {
    for (const original of files(path.join(source, directory))) {
      const relative = path.relative(source, original);
      assert.deepEqual(fs.readFileSync(path.join(root, core, relative)), fs.readFileSync(original), `Incomplete installed resource: ${relative}`);
    }
  }
  for (const prefix of [`${core}/policies`, `${core}/checks`]) {
    for (const absolute of files(path.join(root, prefix))) {
      if (absolute.endsWith('.md')) validateLinks(path.relative(root, absolute));
    }
  }
  validateLinks('.harness/README.md');
}

try {
  git('init', '--quiet', '-b', 'feature/discovery');
  git('-c', 'user.name=Discovery fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '--allow-empty', '--quiet', '-m', 'fixture');
  process.env.GITHUB_REPOSITORY = 'lomaexpertos/engineering-framework';
  process.env.GITHUB_SHA = 'a'.repeat(40);
  syncConsumer(root);
  checkDiscovery();

  const router = path.join(root, '.harness/README.md');
  const original = fs.readFileSync(router);
  fs.writeFileSync(router, original.toString().replace(`(core/${memory})`, '(core/missing.md)'));
  assert.throws(checkDiscovery, {name: 'AssertionError'});
  fs.writeFileSync(router, original);
  fs.unlinkSync(path.join(root, core, domain));
  assert.throws(checkDiscovery, /ENOENT|resource|link/);

  console.log('Installed discovery passed: shared instructions, routed policies and memory, link and missing-resource probes.');
} finally {
  for (const [key, value] of [['GITHUB_REPOSITORY', previous.repository], ['GITHUB_SHA', previous.sha]]) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  fs.rmSync(root, {recursive: true, force: true});
}
