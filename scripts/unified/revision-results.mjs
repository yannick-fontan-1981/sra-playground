// Immutable two-arm audit. An unavailable command is a failed continuation
// in the primary intention-to-test comparison and is also reported separately.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {read,save,evidence,digest} from './harness.mjs';
import {revisionTerms} from '../../src/gsa/factors/plan-contrasts.mjs';
import {checkPair,games} from './oracle-archive.mjs';
import {score,priorFile} from './revision-priors.mjs';
import {proposalFile,verifyDesign} from './revision-design.mjs';

export const studyFile=evidence+'U170-results.json.gz';
const count=(rows,f)=>rows.reduce((a,r)=>a+Number(f(r)),0);
const total=(rows,f)=>rows.reduce((a,r)=>a+f(r),0);
const by=(pairs,key)=>Object.fromEntries(Object.entries(Object.groupBy(pairs,key)).map(([k,v])=>[k,contrast(v)]));

export function contrast(pairs){
  const both=count(pairs,p=>p.top&&p.bottom);
  const first=count(pairs,p=>p.top&&!p.bottom);
  const second=count(pairs,p=>!p.top&&p.bottom);
  return {n:pairs.length,worlds:new Set(pairs.map(t=>t.code)).size,
    first,second,both,neither:pairs.length-first-second-both,net:first-second,
    preferred:first+both,other:second+both,unavailable:count(pairs,p=>p.unavailable)};
}

function evaluate(rows){
  const names=['base','volume','commands','all'];
  return Object.fromEntries(names.map(k=>[k,score(rows,q=>q[k])]));
}
function checkOffsets(plan,p,r){
  assert.deepEqual(r.changed.offsets,r.reference.offsets);
  const applied=plan.corrections?.filter(x=>x.level<=p.level);
  if(!applied?.length)return assert(!r.reference.offsets);
  assert.deepEqual(r.reference.offsets,applied.map(({after,...x})=>x));
  assert.equal(r.reference.final,applied.at(-1).after);
}
export function summarize(design,records){
  const model=read(priorFile);
  const checks=verifyDesign(design,model);
  const remaining=read(evidence+'U169-contrasts.json.gz').summary;
  const seeds=new Map(read(evidence+'U59j-native-runs.json.gz').rows.map(r=>[r.code,r.seed]));
  const pairs=[],all=[],levels=new Set();
  let actions=0,witnessed=0,probes=0,benefit=0;
  assert.deepEqual(Object.keys(records).sort(),Object.keys(design.plans));
  for(const [code,plan]of Object.entries(design.plans)){
    const d=records[code];
    assert.equal(d.code,code);assert.equal(d.seed,seeds.get(code));
    assert.equal(d.trace,games[code].traceSHA256);
    assert.equal(d.rows.length,plan.probes.length);
    for(const [i,r]of d.rows.entries()){
      const p=plan.probes[i],label=code+'/'+i;
      checkPair(r,p,i,label);
      checkOffsets(plan,p,r);
      const {level,mask,kind,chance,alternatives}=p;
      const {changed:v,reference:w}=r;
      const fresh=remaining[code].remaining.includes(level);
      const commandOnly=mask&(1<<revisionTerms.indexOf('partlySilent'));
      const b={code,level,all:chance,...alternatives,credit:v.credit,quiet:!!commandOnly,
        reason:v.reason,shortens:v.planned<w.planned,fresh,step:v.count,saved:v.credit?w.count-v.count:0};
      actions+=v.prior+v.count;probes+=v.count;
      all.push(b);
      if(!(i%2)){
        levels.add(code+'/'+level);
        actions+=w.prior+w.count;witnessed+=w.count;
        continue;
      }
      const a=all.at(-2),other=d.rows[i-1];
      assert.deepEqual(w,other.reference);
      assert.equal(a.level,level);
      const saved=a.saved;
      if(a.all>b.all&&a.shortens)benefit+=saved;
      pairs.push({code,level,split:plan.split,kind,ranked:a.all>b.all,
        crosses:(a.all>=.5)!==(b.all>=.5),quiet:a.quiet||b.quiet,unavailable:[a,b].some(t=>t.reason==='unavailable'),
        top:a.credit,bottom:b.credit,fresh,shortens:a.shortens,
        sameCommands:a.commands===b.commands,againstCommands:a.commands<b.commands});
    }
  }
  const ranked=pairs.filter(p=>p.ranked),ties=pairs.filter(p=>!p.ranked);
  assert.equal(checks.total,levels.size);assert.equal(checks.ranked,ranked.length);
  const perGame=by(ranked,p=>p.code);
  const stats={
    designs:checks,actions,witnessed,probes,benefit,
    ranked:contrast(ranked),tied:contrast(ties),disagree:contrast(pairs.filter(p=>p.crosses)),
    available:contrast(ranked.filter(p=>!p.unavailable)),
    noSilent:contrast(ranked.filter(p=>!p.quiet)),newLevels:contrast(ranked.filter(p=>p.fresh)),
    shorter:contrast(ranked.filter(p=>p.shortens)),sameCommands:contrast(ranked.filter(p=>p.sameCommands)),
    againstCommands:contrast(ranked.filter(p=>p.againstCommands)),
    byGroup:by(ranked,p=>p.split),byKind:by(ranked,p=>p.kind),
    positive:count(Object.values(perGame),g=>g.net>0),negative:count(Object.values(perGame),g=>g.net<0),
    unavailable:count(all,g=>g.reason==='unavailable'),credit:count(all,g=>g.credit),
    saved:total(all,g=>g.saved),scores:evaluate(all),untested:evaluate(all.filter(q=>q.fresh)),
  };
  return {protocol:digest(design),stats,perGame,pairs,records};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [mode='--check',dir]=process.argv.slice(2);
  const make=mode==='--write';
  assert(make?dir:mode==='--check');
  const design=read(proposalFile);
  const previous=make?null:read(studyFile);
  const records=dir?Object.fromEntries(Object.keys(design.plans).map(c=>[c,read(join(dir,c+'.json'))])):previous.records;
  const data=summarize(design,records);
  if(make)save(studyFile,data);
  else assert.equal(digest(data),digest(previous));
  const {stats:s}=data;
  console.log(s.ranked,s.tied,s.scores,s.positive,s.negative,s.unavailable,s.actions);
}
