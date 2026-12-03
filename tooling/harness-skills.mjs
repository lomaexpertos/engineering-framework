import fs from 'node:fs';
import path from 'node:path';

const namePattern = /^[a-z0-9][a-z0-9-]*$/;
const platforms = ['.agents/skills', '.claude/skills'];
export const sopsSkill = 'add-sops-secret';

function safe(root, relative) {
  let current = root;
  for (const segment of relative.split('/')) {
    if (!segment || segment === '.' || segment === '..') throw new Error(`Unsafe skill source: ${relative}`);
    current = path.join(current, segment);
    const stat = fs.lstatSync(current, { throwIfNoEntry: false });
    if (stat?.isSymbolicLink()) throw new Error(`Skill source symlink rejected: ${relative}`);
  }
  return current;
}
function tree(root, relative, output = new Map(), prefix = '') {
  const target = safe(root, relative);
  const stat = fs.lstatSync(target);
  if (stat.isFile()) output.set(prefix, { content: fs.readFileSync(target), mode: stat.mode & 0o111 ? 0o755 : 0o644 });
  else if (stat.isDirectory()) {
    for (const entry of fs.readdirSync(target).sort()) tree(root, `${relative}/${entry}`, output, prefix ? `${prefix}/${entry}` : entry);
  } else throw new Error(`Skill source is not a regular file/directory: ${relative}`);
  return output;
}
function metadata(content, expected) {
  const source = content.toString('utf8');
  const header = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source)?.[1];
  if (!header) throw new Error(`Missing skill front matter: ${expected}`);
  const names = [...header.matchAll(/^name:\s*(.+)$/gm)];
  const descriptions = [...header.matchAll(/^description:\s*(.+)$/gm)];
  const unquote = value => value.trim().replace(/^(['"])(.*)\1$/, '$2');
  if (names.length !== 1 || unquote(names[0][1]) !== expected || descriptions.length !== 1 || !unquote(descriptions[0][1])) {
    throw new Error(`Invalid skill metadata: ${expected}`);
  }
  return source;
}

export function buildSkillAdapters(consumerRoot, frameworkRoot) {
  const root = fs.realpathSync(consumerRoot);
  const localDirectory = safe(root, '.harness/project/skills');
  const names = [];
  const files = new Map();
  function publish(name, contents) {
    for (const platform of platforms) {
      for (const [file, value] of contents) files.set(`${platform}/${name}/${file}`, value);
    }
    names.push(name);
  }
  if (frameworkRoot) {
    const contents = tree(frameworkRoot, `skills/${sopsSkill}`);
    const entrypoint = contents.get('SKILL.md');
    if (!entrypoint) throw new Error(`Missing SKILL.md: ${sopsSkill}`);
    metadata(entrypoint.content, sopsSkill);
    publish(sopsSkill, contents);
  }
  if (!fs.existsSync(localDirectory)) return { names, files };

  for (const name of fs.readdirSync(localDirectory).sort()) {
    const relative = `.harness/project/skills/${name}`;
    if (!fs.lstatSync(safe(root, relative)).isDirectory()) continue;
    if (!namePattern.test(name)) throw new Error(`Unsafe project skill name: ${name}`);

    const outputName = `project-${name}`;
    const contents = tree(root, relative);
    const entrypoint = contents.get('SKILL.md');
    if (!entrypoint) throw new Error(`Missing SKILL.md: ${name}`);
    const source = metadata(entrypoint.content, name);
    contents.set('SKILL.md', {
      ...entrypoint,
      content: Buffer.from(source.replace(/^name:[ \t]*[^\r\n]+/m, `name: ${outputName}`)),
    });
    publish(outputName, contents);
  }
  return { names, files };
}
