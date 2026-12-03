import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import {markdownLinks,markdownAnchors} from './harness-markdown.mjs';
import {validateAssurance} from './harness-assurance.mjs';
import {sopsSkill} from './harness-skills.mjs';

const fail=message=>{throw new Error(message);};
const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
function walk(directory) {
  if(!fs.existsSync(directory))return [];
  return fs.readdirSync(directory,{withFileTypes:true}).flatMap(entry=>{
    const file=path.join(directory,entry.name);
    if(entry.isSymbolicLink())fail(`Symbolic resource: ${file}`);
    return entry.isDirectory()?walk(file):entry.isFile()?[file]:[];
  });
}
// Local schema checks cover the keywords present in the distributed JSON contracts.
// They validate examples, not the truth of evidence or the existence of example paths.
function schemaCheck(schema,value,document=schema,label='example') {
  if(schema.$ref) {
    if(!schema.$ref.startsWith('#/'))fail(`Unsupported schema reference: ${schema.$ref}`);
    return schemaCheck(schema.$ref.slice(2).split('/').reduce((node,key)=>node?.[key],document),value,document,label);
  }
  const matches=part=>{try{schemaCheck(part,value,document,label);return true;}catch{return false;}};
  if(schema.allOf&&!schema.allOf.every(matches)||schema.oneOf&&schema.oneOf.filter(matches).length!==1||schema.not&&matches(schema.not))fail(`Invalid ${label} alternatives`);
  if(schema.if&&matches(schema.if)) {if(schema.then)schemaCheck(schema.then,value,document,label);} else if(schema.else)schemaCheck(schema.else,value,document,label);
  if(schema.const!==undefined&&value!==schema.const||schema.enum&&!schema.enum.includes(value))fail(`Invalid ${label} value`);
  const type=value===null?'null':Array.isArray(value)?'array':typeof value;
  if(schema.type&&!([schema.type].flat().includes(type)||schema.type==='integer'&&Number.isInteger(value)))fail(`Invalid ${label} type`);
  if(type==='string'&&(schema.minLength&&value.length<schema.minLength||schema.pattern&&!new RegExp(schema.pattern).test(value)||schema.format==='date-time'&&!Number.isFinite(Date.parse(value))))fail(`Invalid ${label} text`);
  if(type==='number'&&(schema.minimum!==undefined&&value<schema.minimum||schema.maximum!==undefined&&value>schema.maximum))fail(`Invalid ${label} range`);
  if(type==='array') {
    if(schema.minItems&&value.length<schema.minItems||schema.maxItems!==undefined&&value.length>schema.maxItems||schema.uniqueItems&&new Set(value.map(item=>JSON.stringify(item))).size!==value.length)fail(`Invalid ${label} items`);
    if(schema.items)value.forEach((item,index)=>schemaCheck(schema.items,item,document,`${label}[${index}]`));
  }
  if(type==='object') {
    for(const key of schema.required||[])if(!Object.hasOwn(value,key))fail(`Missing ${label}.${key}`);
    for(const [key,item] of Object.entries(value)) {
      if(schema.properties?.[key])schemaCheck(schema.properties[key],item,document,`${label}.${key}`);
      else if(schema.additionalProperties===false)fail(`Unknown ${label}.${key}`);
      else if(object(schema.additionalProperties))schemaCheck(schema.additionalProperties,item,document,`${label}.${key}`);
    }
  }
}
function tokenize(line) {
  // Literal argv only: expansions/compound shell examples are syntax checked but
  // never evaluated. Quoted values are retained as a single positional argument.
  return [...line.matchAll(/"(?:\\.|[^"\\])*"|'[^']*'|[^\s]+/g)].map(match=>match[0].replace(/^(['"])(.*)\1$/,'$2'));
}
function cliCheck(wrapper,args,wrapperText) {
  const branches=[...wrapperText.matchAll(/^\s*(--[a-z][a-z-]*(?:\s*\|\s*--[a-z][a-z-]*)*)\)([\s\S]*?)^\s*;;/gm)];
  const branchFlags=branch=>[...branch[1].matchAll(/--([a-z][a-z-]*)/g)].map(match=>match[1]);
  let helpRequested=false;
  const positionals=[],flags=[],valued=branches.filter(branch=>/\bshift\s+2\b/.test(branch[2])).flatMap(branchFlags);
  for(let index=0;index<args.length;index++) {
    const value=args[index];
    if(value==='--help'||value==='-h'){if(helpRequested)fail('Duplicate documented help flag');helpRequested=true;flags.push('help');continue;}
    if(value.startsWith('--')) {
      const flag=value.slice(2);
      if(flags.includes(flag))fail(`Duplicate documented flag --${flag}`);flags.push(flag);
      if(valued.includes(flag)) {if(!args[index+1]||args[index+1].startsWith('--'))fail(`Missing documented --${flag} value`);index++;}
    } else positionals.push(value);
  }
  // Read the flags from the shell wrapper without executing it.
  const allowed=branches.flatMap(branchFlags);
  if(helpRequested&&args.length===1)allowed.push('help');
  for(const flag of flags)if(!allowed.includes(flag))fail(`Unknown documented ${wrapper} flag --${flag}`);
  if(!helpRequested&&positionals.length)fail(`Invalid documented ${wrapper} positional arguments`);
}
export function checkOperationalGuides(root,{layout='consumer'}={}) {
  root=path.resolve(root);
  const results=[];
  const add=(id,file,action)=>{try{action();results.push({id,status:'passed',message:'Operational contract checked',file});}catch(error){results.push({id,status:'failed',message:error.message,file});}};
  const core=layout==='source'?'':'.harness/core/';
  const physical=relative=>path.join(root,core,relative);
  const read=relative=>fs.readFileSync(physical(relative),'utf8');
  const installedRouter=layout==='source'?'templates/project/.harness/README.md':'.harness/README.md';
  const routerRead=()=>fs.readFileSync(path.join(root,installedRouter),'utf8');
  const memoryPolicy='policies/ai-assisted-development/memory-and-continuity.md';
  const required=['templates/project/.harness/setup.sh','checks/assurance/README.md','checks/security/README.md','policies/security/secret-scanning.md','schemas/assurance.schema.json','schemas/deployment.schema.json','schemas/secret-contract.schema.json','policies/ai-assisted-development/domain-documentation.md','templates/context/docs/domain.md',memoryPolicy,'policies/README.md','checks/README.md','templates/context/README.md','templates/project/AGENTS.md','checks/repository-compliance/operations.md',
    'policies/development/monorepo.md','policies/git/application-releases.md',
    'policies/infrastructure/runtime-state.md',
    'policies/infrastructure/deployment/doctor.md',
    'policies/development/logging.md','policies/infrastructure/runtime-logging.md',
    'policies/security/sops-age.md','policies/security/sops-private-material.md',
    'policies/security/encrypted-environment-contract.md','checks/assurance/sops-profile.md',
    'policies/database/schema-conventions.md','policies/database/object-naming.md','policies/database/record-lifecycle.md',
    'policies/development/architecture-and-design.md','policies/development/monorepo-layout.md','policies/git/application-release-examples.md',
    'policies/infrastructure/deployment/automation.md','policies/infrastructure/deployment/strategies.md',
    'policies/infrastructure/deployment/traffic-management.md','schemas/manifest.schema.json'];
  for(const file of required)add('guide-inventory',core+file,()=>{if(!fs.existsSync(physical(file))||!fs.statSync(physical(file)).size)fail(`Required operational resource missing or empty: ${file}`);});
  add('guide-router',installedRouter,()=>{
    const targets=markdownLinks(routerRead());
    for(const target of ['core/policies/README.md',`core/${memoryPolicy}`,'core/checks/repository-compliance/operations.md','core/templates/context/README.md'])if(!targets.includes(target))fail(`Required installed router link missing: ${target}`);
  });
  const agentsFile=layout==='source'?'templates/project/AGENTS.md':'AGENTS.md';
  add('guide-entrypoint',agentsFile,()=>{
    const content=fs.readFileSync(path.join(root,agentsFile),'utf8');
    if(content.replace(/\n$/,'').split('\n').length>100)fail('AGENTS exceeds 100 physical lines');
    for(const target of ['README.md','database/README.md','infrastructure/README.md','security/README.md','development/README.md',
      'ai-assisted-development/domain-documentation.md','ai-assisted-development/memory-and-continuity.md']) {
      if(!content.includes(`.harness/core/policies/${target}`))fail(`Required AGENTS routing missing: ${target}`);
    }
  });
  if(layout==='consumer')add('guide-entrypoint','CLAUDE.md',()=>{
    if(!/^@(?:\.\/)?AGENTS\.md\s*$/m.test(fs.readFileSync(path.join(root,'CLAUDE.md'),'utf8')))fail('CLAUDE does not import AGENTS');
  });
  const skillFile=`skills/${sopsSkill}/SKILL.md`;
  add('guide-sops-skill',skillFile,()=>{
    if(layout==='source') {
      if(!read(skillFile).includes(`name: ${sopsSkill}\n`))fail('Missing SOPS skill entrypoint');
    } else {
      const codex=fs.readFileSync(path.join(root,'.agents',skillFile));
      const claude=fs.readFileSync(path.join(root,'.claude',skillFile));
      if(!codex.equals(claude))fail('SOPS skill copies differ between clients');
    }
  });
  for(const [router,targets] of [
    ['policies/ai-assisted-development/README.md',['domain-documentation.md','memory-and-continuity.md']],
    ['policies/security/README.md',['sops-age.md','sops-private-material.md','encrypted-environment-contract.md']],
    ['policies/security/sops-age.md',['sops-private-material.md','encrypted-environment-contract.md','../../checks/assurance/sops-profile.md']],
    ['policies/development/README.md',['logging.md']],
    ['policies/infrastructure/README.md',['runtime-logging.md']],
    ['policies/development/logging.md',['../infrastructure/runtime-logging.md']],
    ['policies/infrastructure/deployment/README.md',['doctor.md','automation.md','strategies.md','traffic-management.md']],
    ['policies/infrastructure/deployment/automation.md',['doctor.md','strategies.md']],
    ['policies/infrastructure/environments/production.md',['../deployment/doctor.md']],
    ['policies/infrastructure/README.md',['runtime-state.md']],
    ['policies/infrastructure/environments/production.md',['../runtime-state.md']],
    ['policies/infrastructure/deployment/automation.md',['../runtime-state.md']],
    ['policies/development/README.md',['monorepo.md']],
    ['policies/git/README.md',['application-releases.md']],
    ['policies/development/monorepo.md',['monorepo-layout.md','../git/application-releases.md']],
    ['policies/git/application-releases.md',['application-release-examples.md']],
    ['policies/database/README.md',['schema-conventions.md','object-naming.md','record-lifecycle.md']],
  ])add('guide-routing',core+router,()=>{
    const links=markdownLinks(read(router));
    for(const target of targets)if(!links.includes(target))fail(`Required operational routing missing: ${target}`);
  });
  let managed=[];
  add('guide-resource-tree',core,()=>{managed=['policies','checks','templates','schemas'].flatMap(directory=>walk(physical(directory)));});
  managed.push(path.join(root,installedRouter));
  if(layout==='consumer')managed.push(path.join(root,'.harness/core/README.md'));
  const jsonSchema=name=>JSON.parse(read(`schemas/${name}.schema.json`));
  for(const file of managed) {
    const relative=path.relative(root,file).split(path.sep).join('/');
    if(file.endsWith('.json'))add('guide-json-resource',relative,()=>{
      const value=JSON.parse(fs.readFileSync(file,'utf8'));
      if(relative.startsWith(core+'schemas/')&&(!object(value)||typeof value.$schema!=='string'||value.type!=='object'||!object(value.properties)))fail('Invalid schema document shape');
    });
    if(!file.endsWith('.md'))continue;
    let content;add('guide-readable',relative,()=>{content=fs.readFileSync(file,'utf8');});if(content===undefined)continue;
    add('guide-links',relative,()=>{
      for(const target of markdownLinks(content)) {
        if(/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(target))continue;
        const decoded=decodeURIComponent(target),[raw,fragment]=decoded.split('#');
        let destination;
        if(relative===installedRouter&&raw.startsWith('core/'))destination=physical(raw.slice(5));
        else if(relative===core+'templates/project/.harness/README.md'&&raw.startsWith('core/'))destination=physical(raw.slice(5));
        else destination=path.resolve(path.dirname(file),raw.split('?')[0]||path.basename(file));
        if(!destination.startsWith(root+path.sep))fail(`Link escapes repository: ${target}`);
        if(!fs.existsSync(destination))fail(`Missing relative link: ${target}`);
        if(fragment&&destination.endsWith('.md')&&!markdownAnchors(fs.readFileSync(destination,'utf8')).has(fragment))fail(`Missing anchor: ${target}`);
      }
    });
    const prose=content.replace(/^```[^\n]*\n[\s\S]*?^```\s*$/gm,'');
    for(const inline of prose.matchAll(/`(bash\s+\.harness\/([a-z][a-z-]*)\.sh[^`\n]*)`/g))add('guide-cli-example',relative,()=>{
      const args=tokenize(inline[1]).slice(2),wrapper=inline[2];
      if(!['check','update','setup'].includes(wrapper))fail(`Unknown documented harness wrapper ${wrapper}`);
      const wrapperFile=layout==='source'?path.join(root,`templates/project/.harness/${wrapper}.sh`):path.join(root,`.harness/${wrapper}.sh`);
      cliCheck(wrapper,args,fs.readFileSync(wrapperFile,'utf8'));
    });
    for(const [index,match] of [...content.matchAll(/^```(json|bash|sh)\s*\n([\s\S]*?)^```\s*$/gm)].entries()) {
      const language=match[1],body=match[2];
      if(language==='json')add('guide-json-example',relative,()=>{
        const value=JSON.parse(body);
        if(relative===core+'checks/assurance/README.md') {
          schemaCheck(jsonSchema('assurance'),value);
          validateAssurance(value);
        }
      });
      else {
        add('guide-shell-syntax',relative,()=>{const result=spawnSync('bash',['--noprofile','--norc','-n'],{input:body,encoding:'utf8',timeout:5000,env:{PATH:process.env.PATH||'/usr/bin:/bin',LC_ALL:'C'}});if(result.error||result.status!==0)fail(`Bash block ${index+1}: ${result.error?.message||result.stderr}`);});
        add('guide-cli-example',relative,()=>{
          for(const line of body.replace(/\\\n/g,' ').split('\n')) {
            const match=/^\s*(?:\$\s*)?bash\s+\.harness\/([a-z][a-z-]*)\.sh(?:\s+(.*))?$/.exec(line);
            if(!match)continue;
            const wrapper=match[1],args=tokenize(match[2]||'');
            if(!['check','update','setup'].includes(wrapper))fail(`Unknown documented harness wrapper ${wrapper}`);
            if(args.some(arg=>/[;&|`]|\$\(/.test(arg)))fail('Documented harness CLI requires literal argv');
            const wrapperFile=layout==='source'?path.join(root,`templates/project/.harness/${wrapper}.sh`):path.join(root,`.harness/${wrapper}.sh`);
            cliCheck(wrapper,args,fs.readFileSync(wrapperFile,'utf8'));
          }
        });
      }
    }
  }
  return results;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href) {
  process.stderr.write('Internal guide validator: use bash .harness/check.sh --scope context (consumer) or node tooling/validate-framework.mjs (source).\n');
  process.exitCode=2;
}
