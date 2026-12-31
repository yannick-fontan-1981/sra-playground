// Confined to the existing development roster. The caller chooses a
// population and a frozen arm. There is no argument for an extra game.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registry,openCode} from './discovery-roster.mjs';
import {execute} from './panel.mjs';
import {validate} from './replay.mjs';
import {save} from './harness.mjs';

const contact=['DNOI','SYME','FT09'];
const modes=Object.freeze({
  reference:'provisionrecorded',passive:'fieldwatch',relay:'fieldalone',joint:'field',
  simple:'fieldsimple',direct:'fielddirect',private:'fieldprivate'
});

export function cohort(set){
  assert(['contact','routes','A','B','development'].includes(set),'Development only');
  const list=set==='routes'?['AMZE','CAVA','ZIPP']:set==='contact'?contact:registry.filter(t=>set==='development'||t.population===set).map(t=>t.code);
  for(const code of list){
    const t=openCode(code);
    assert.equal(t.rights,'development-native');
    if(['contact','routes'].includes(set))assert.equal(t.population,'B');
  }
  assert.equal(list.length,{contact:3,routes:3,A:10,B:30,development:40}[set]);
  return list.toSorted();
}

export function edition(arm,history){
  assert(Object.hasOwn(modes,arm),'Unknown policy');
  assert(history==='intact'||history==='deprived');
  return 'counted-factoredmodel'+modes[arm]+(history==='deprived'?'withoutregularity':'');
}

export async function compare(root,set,arm,history,count=3){
  return qualified(root,set,edition(arm,history),count);
}
export async function qualified(root,set,policy,count){
  assert(/^counted-factoredmodel[a-z]+$/.test(policy));
  const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
  const codes=cohort(set);
  assert(!process.env.HID_VIEW);
  assert(!git('status','--porcelain'),'Use a clean checkout');
  const source=git('rev-parse','HEAD');
  const folder=join(root,set),dir=join(folder,'native',policy);
  assert(!existsSync(join(dir,'checked.json.gz')),'Already replayed');
  const {manifest,rows,summary}=await execute(folder,policy,'native',codes,count);
  assert.equal(manifest.source,source);
  assert.deepEqual(rows.map(t=>t.code).sort(),codes);
  for(const row of rows){
    assert.equal(row.view,'native');
    assert.equal(row.policy,policy);
    assert.equal(openCode(row.code).levels,row.levels);
    assert.equal(row.source,source);
  }
  const proof=await validate(rows);
  assert.equal(proof.records,codes.length);
  assert.equal(proof.executed,proof.steps);
  assert.equal(git('rev-parse','HEAD'),source);
  save(join(dir,'checked.json.gz'),proof);
  console.log('Checked',set,policy,proof.records,proof.steps,summary.won,summary.pilotCpuMs);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [root,set,arm,history,n='3']=process.argv.slice(2);
  await compare(root,set,arm,history,Number(n));
}
