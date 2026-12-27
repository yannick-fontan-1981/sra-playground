// A signed action return is not an authored explanation. This checker
// verifies an ordered delegated session separately from content review,
// independent native replay and transfer experiments.
import assert from 'node:assert/strict';
import { existsSync,readFileSync,writeFileSync } from 'node:fs';
import { digest,read,sum } from './harness.mjs';
import { loadRegister,verifiedSources } from './graduate-register.mjs';
import { readJournal,journal } from './hid-review.mjs';
import { traceAt } from '../hid/guided.mjs';

const base='docs/unified/distillation/';
const sequence=['proposal','oracle','revision','autoAgree','observation','assessment'];
const present=x=>typeof x==='string'&&x.trim().length>0;
export function inspectSession(r,log,paper) {
  const {head,events,proof}=log;
  assert.deepEqual(head,{format:'HID-02-guided/1',code:r.code,source:r.hash,opening:r.opening,
    mode:'retrospective',priorExposure:true,delegation:'Codex',blind:false});
  assert.equal(events.length,r.steps.length*sequence.length+1);
  let prior=digest(head);
  for(const {proof:value,...entry}of events){
    assert.equal(entry.previous,prior);
    assert.equal(value,digest(entry));
    prior=value;
  }
  assert.equal(prior,proof);
  let level=1,step=1,disagreements=0,partial=0,refuted=0,open=0,images=0,undo=0,reset=0;
  const rules=new Map(),credits=[];
  for(const [i,t]of r.steps.entries()) {
    const lines=events.slice(i*6,i*6+6);
    assert.deepEqual(lines.map(e=>e.type),sequence);
    for(const e of lines) assert.equal(e.index,i+1);
    const [a,b,c,d,e,f]=lines;
    for(const row of [a,c,d,f]) assert.equal(row.author,'Codex');
    assert.equal(a.level,level);
    assert.equal(t.level,level);
    assert.equal(a.step,step);
    assert.equal(a.before,i?r.steps[i-1].after:r.opening);
    assert.deepEqual(a.trace,traceAt(r,i));
    assert.equal(b.parent,a.proof);
    assert.equal(b.available,!!paper);
    assert.equal(b.file,r.code+'_description_raisonnement.md');
    if(paper) {
      assert.equal(b.sha256,paper.sha256);
      assert(Number.isInteger(b.first)&&Number.isInteger(b.last)&&b.first>0&&b.last>=b.first&&b.last-b.first<20);
    }
    assert.equal(c.parent,a.proof);
    assert.equal(c.consultation,b.proof);
    assert.equal(c.stance==='absent',!b.available);
    assert.equal(d.parent,c.proof);
    assert.deepEqual(d.scope,paper?['codex','oracle']:['codex']);
    if(c.definition) {
      assert(!rules.has(c.rule));
      for(const k of ['world','principle','second','exception'])assert(present(c.definition[k]));
      rules.set(c.rule,c.definition);
    }
    assert(rules.has(c.rule));
    assert.deepEqual(c.action,a.trace.action);
    if(digest(a.action)!==digest(c.action)) disagreements++;
    assert.equal(e.agreement,d.proof);
    assert.deepEqual(e.action,c.action);
    assert.equal(e.after,t.after);
    if(t.film)assert.equal(e.film,t.film);
    assert.equal(f.evidence,e.proof);
    assert.equal(f.prediction,c.proof);
    for(const x of [a.visible,a.interest,a.prediction,a.rival,a.discriminator,c.contribution,c.forecast,
      f.observation,f.update])assert(present(x));
    assert(['open','partial','supported','refuted'].includes(f.verdict));
    partial+=Number(f.verdict==='partial');
    refuted+=Number(f.verdict==='refuted');
    open+=Number(f.verdict==='open');
    images+=e.images;
    undo+=Number(t.action==='undo');reset+=Number(t.action==='reset');
    if(e.credit) {
      credits.push(i+1);step=1;level++;
    } else step++;
    assert.equal(e.won,level-1);
  }
  assert.equal(credits.length,r.levels);
  assert.equal(events.at(-3).state,'WIN');
  const end=events.at(-1);
  assert.equal(end.type,'synthesis');
  assert.equal(end.author,'Codex');
  assert.equal(end.index,r.steps.length+1);
  for(const k of ['model','principles','limits','experiments']) assert(present(end[k]));
  return {decisions:r.steps.length,consultations:paper?r.steps.length:0,images,disagreements,
    partial,refuted,open,undo,reset,credits,rules:[...rules.keys()],proof};
}

export function audit(entries=loadRegister()) {
  const reviewed=entries.filter(r=>existsSync(journal(r.code)));
  const sources=reviewed.length?verifiedSources(reviewed):[];
  const rows=entries.map(t=>{
    const dossier=base+'graduates/'+t.code+'.json';
    const d=existsSync(dossier)?read(dossier):null;
    const r=sources.find(r=>r.code===t.code);
    const session=r?inspectSession(r,readJournal(journal(t.code)),d.oracle):null;
    return {code:t.code,source:t.hash,levels:t.levels,steps:t.steps,anchors:d?.levels?.length??0,
      oracle:!!d?.oracle,session};
  });
  const pending=rows.filter(t=>!t.session).map(t=>t.code);
  return {registered:rows.length,levels:sum(rows,t=>t.levels),decisions:sum(rows,t=>t.steps),
    reviewed:reviewed.length,reviewedLevels:sum(reviewed,t=>t.levels),reviewedDecisions:sum(reviewed,t=>t.steps),
    pending,rows,proof:digest(rows)};
}

if(import.meta.main) {
  const [mode]=process.argv.slice(2);
  const {rows,...summary}=audit();
  if(mode){
    assert(['--write','--check'].includes(mode));
    const file=base+'hid-progress.json';
    const text=JSON.stringify({...summary,rows},null,2)+'\n';
    if(mode==='--write')writeFileSync(file,text);
    else assert.equal(readFileSync(file,'utf8').replaceAll('\r\n','\n'),text);
  }
  console.log(summary);
}
