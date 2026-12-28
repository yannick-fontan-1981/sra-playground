// Outside the pilot. A solved trajectory, a level anchor and an authored
// HID decision are different units. Preserve the initial inventory as a control.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { read, digest, sum, evidence } from './harness.mjs';
import { loadRegister } from './graduate-register.mjs';
import { allCases } from './graduate-extensions.mjs';
import { anchorRows } from './graduate-depth.mjs';

const base='docs/unified/distillation/';
const counter=['levels','decisions','anchors','oracle','humanObservations','undo','reset',
  'contrasts','sameReturn','unpaired','historicalSteps','historicalCredits'];

export function checkPaper(code,ref,root) {
  const name=code+'/'+code+'_description_raisonnement.md';
  assert.match(code,/^[A-Z0-9]+$/);
  const file=root && join(root,name);
  if (!ref) {
    if (file) assert(!existsSync(file),code+' has a new paper, review it');
    return null;
  }
  assert.equal(ref.file,name);
  assert.match(ref.sha256,/^[a-f0-9]{64}$/);
  if (file) {
    const bytes=readFileSync(file);
    assert.equal(createHash('sha256').update(bytes).digest('hex'),ref.sha256,code);
    const n=bytes.toString().split(/\r?\n/).length;
    for (const [a,b] of ref.lines) assert(Number.isInteger(a)&&Number.isInteger(b)&&0<a&&a<=b&&b<=n,code);
  }
  return ref.sha256;
}

export function inventory(items,entries,history,observations,root) {
  const rows=entries.map(entry=>{
    const {code,tag}=entry;
    const item=items.find(t=>t.code===code);
    const dossier=read(base+'graduates/'+code+'.json');
    const anchors=anchorRows(item,dossier);
    const {source:r,summary:s}=item;
    const paper=checkPaper(code,dossier.oracle,root);
    const old=history[code]??[];
    // Historical counts are not projected onto the later winning path.
    return {code,tag,source:r.hash,levels:s.levels,decisions:s.steps,anchors:anchors.length,
      oracle:Number(!!paper),humanObservations:observations.filter(t=>t.code===code).length,
      undo:r.steps.filter(t=>t.action==='undo').length,reset:r.steps.filter(t=>t.action==='reset').length,
      contrasts:s.forks,sameReturn:s.same,unpaired:s.unpaired,
      historicalSteps:sum(old,t=>t.steps.length),historicalCredits:old.filter(t=>t.won).length,
      review:dossier.review,paper,dossier:digest(dossier)};
  });
  const totals=Object.fromEntries(counter.map(k=>[k,sum(rows,t=>t[k])]));
  return {basis:'original-wins-and-retrospective-anchors',games:rows.length,totals,rows,proof:digest(rows)};
}

export function table({rows}) {
  const keys=Object.keys(rows[0]);
  return [keys.join(','),...rows.map(t=>keys.map(k=>String(t[k]??'')).join(','))].join('\n')+'\n';
}

if (import.meta.main) {
  const [mode,root]=process.argv.slice(2);
  assert(['--check','--write'].includes(mode));
  const prefix=evidence+'U208a-HID';
  const frozen=mode==='--check'?read(prefix+'.json'):null;
  if (!frozen) assert(root,'Verify original descriptions before freezing an inventory');
  const all=loadRegister(),entries=frozen?all.filter(t=>frozen.rows.some(u=>u.code===t.code)):all;
  const data=inventory(allCases(entries),entries,read('docs/hid/HID-09/journal.json.gz'),
    read(base+'observations.json'),root);
  const out=table(data);
  if (frozen) {
    assert.deepEqual(data,frozen);
    assert.equal(readFileSync(prefix+'.csv','utf8').replaceAll('\r\n','\n'),out);
  } else {
    assert(!existsSync(prefix+'.json')&&!existsSync(prefix+'.csv'));
    writeFileSync(prefix+'.json',JSON.stringify(data,null,2)+'\n',{flag:'wx'});
    writeFileSync(prefix+'.csv',out,{flag:'wx'});
  }
  console.log(data.games,data.totals,root?'papers verified':'stored references only',data.proof);
}
