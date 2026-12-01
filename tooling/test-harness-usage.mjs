import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync,execFileSync} from 'node:child_process';
import {syncConsumer} from './sync-consumer.mjs';
const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'harness-usage-'));
const root=path.join(temporary,'consumer');fs.mkdirSync(root);
const git=(...args)=>execFileSync('git',args,{cwd:root,stdio:'pipe'});
const call=(name,args=[],code=0)=>{
  const result=spawnSync('bash',[path.join(root,`.harness/${name}.sh`),...args],{cwd:temporary,encoding:'utf8',timeout:15000});
  assert.equal(result.status,code,`${name} ${args.join(' ')}: ${result.stderr}\n${result.stdout}`);return result.stdout;
};
const snapshot=()=>execFileSync('git',['status','--porcelain','--untracked-files=all'],{cwd:root,encoding:'utf8'});
try {
  git('init','-b','feature/usage');git('-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--allow-empty','-m','fixture');
  process.env.GITHUB_REPOSITORY='lomaexpertos/engineering-framework';process.env.GITHUB_SHA='a'.repeat(40);
  syncConsumer(root);
  const initial=snapshot();
  for(const name of ['check','update','setup'])assert.match(call(name,['--help']),/Usage:/);
  assert.equal(snapshot(),initial,'Help must not change project state');
  call('check',['--scope','context','--scope','installation'],2);
  call('check',['--json','--json'],2);
  call('update',['--ref','main','--ref','other'],2);
  call('update',['--check','--check'],2);
  assert.equal(snapshot(),initial,'Invalid CLI usage must not create project state');
  const local=path.join(root,'.harness/project/skills/guide');
  fs.mkdirSync(local,{recursive:true});
  fs.writeFileSync(path.join(local,'SKILL.md'),'---\nname: guide\ndescription: Local project guide\n---\n# Guide\n');
  const extensions=JSON.parse(call('check',['--scope','extensions','--json']));
  assert.equal(extensions.ok,true);
  assert.equal(extensions.results.find(result=>result.id==='local-skills')?.status,'passed');
  fs.writeFileSync(path.join(local,'SKILL.md'),'# Missing metadata\n');
  call('check',['--scope','extensions','--json'],2);
  call('check',['--scope','quality'],2);
  console.log('Harness usage passed: installed help without mutation, scope and option validation, local skill sources.');
} finally {fs.rmSync(temporary,{recursive:true,force:true});}
