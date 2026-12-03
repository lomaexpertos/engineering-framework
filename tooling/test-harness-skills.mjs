import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { buildSkillAdapters } from './harness-skills.mjs';

const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-skills-'));
const consumer = path.join(temporary, 'consumer');
const put = (root, file, content) => { fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true }); fs.writeFileSync(path.join(root, file), content); };
const skill = name => `---\nname: ${name}\ndescription: Use ${name} when its domain changes.\n---\n\n# ${name}\n`;
try {
  fs.mkdirSync(consumer);
  assert.deepEqual(buildSkillAdapters(consumer), { names: [], files: new Map() });
  put(consumer, '.harness/project/skills/guide/SKILL.md', skill('guide'));
  put(consumer, '.harness/project/skills/README.md', '# Local skill router\n');
  put(consumer, '.harness/project/skills/guide/references/details.md', '# Local details\n');
  const result = buildSkillAdapters(consumer);
  assert.deepEqual(result.names, ['project-guide']);
  assert.match(result.files.get('.agents/skills/project-guide/SKILL.md').content.toString(), /^name: project-guide$/m);
  assert.ok(result.files.get('.claude/skills/project-guide/references/details.md').content.equals(result.files.get('.agents/skills/project-guide/references/details.md').content));
  assert.match(fs.readFileSync(path.join(consumer,'.harness/project/skills/guide/SKILL.md'),'utf8'), /^name: guide$/m);
  fs.symlinkSync('/tmp',path.join(consumer,'.harness/project/skills/guide/escape'));
  assert.throws(() => buildSkillAdapters(consumer), /symlink/);
  fs.unlinkSync(path.join(consumer,'.harness/project/skills/guide/escape'));
  put(consumer, '.harness/project/skills/guide/SKILL.md', skill('other'));
  assert.throws(() => buildSkillAdapters(consumer), /metadata/);
  console.log('Local skill sources, adapters, metadata and symlink tests passed.');
} finally { fs.rmSync(temporary, { recursive: true, force: true }); }
