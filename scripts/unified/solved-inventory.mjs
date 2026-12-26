// Census before experimentation. This module belongs to the evaluator.
// It is deliberately independent of the pilot's choice of actions.
import assert from 'node:assert/strict';
import {writeFileSync,readdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {evidence,read,save,initial,reference,digest,selected,matchSet,check,sum} from './harness.mjs';
import {verifyArm} from './transfer-score.mjs';
import {attribution} from './transfer-attribution.mjs';
const codes=xs=>xs.map(x=>x.code).sort();
const finished=(r,k)=>r[k]===r.levels;

function historical(){
  const earlier=read(evidence+'U59x-native-runs.json.gz');
  const receipt=read(evidence+'U59x-native-replay.json.gz');
  const {runs}=receipt;
  matchSet(earlier.rows,selected.all);
  matchSet(runs,selected.all);
  assert.equal(receipt.records,selected.all.length);
  assert.equal(receipt.distinct,receipt.records);
  assert.equal(receipt.executed,sum(runs,r=>r.count));
  assert.equal(receipt.steps,receipt.executed);
  for(const [i,t] of earlier.rows.entries()){
    check(t);
    const r=runs[i];
    assert.equal(t.view,'native');
    for(const k of ['code','view','policy','hash','state','won'])assert.equal(t[k],r[k]);
    assert.equal(t.steps.length,r.count);
    assert.equal(r.physical,digest(t.steps.map(x=>[x.action,x.point?.x,x.point?.y])));
    let cost=0;
    assert.deepEqual(r.reached,t.cost.slice(0,t.won).map(n=>cost+=n));
  }
  assert.deepEqual(initial.comparison.combined.lost,[]);
  const origins=new Map();
  for(const [code,t] of reference){
    if(!t.complete)continue;
    const composition=initial.comparison.composition.gained.includes(code);
    const revision=initial.comparison.hid.gained.includes(code);
    assert.equal(composition||revision,initial.comparison.combined.gained.includes(code));
    const from=composition?'GSA':revision?'HID-13':'HID-12';
    origins.set(code,from);
  }
  assert.equal(origins.size,initial.totals.joint.complete);
  assert.equal([...origins.values()].filter(x=>x==='HID-12').length,initial.totals.base.complete);
  const last=new Map(runs.map(x=>[x.code,x]));
  const counts={};
  for(const code of selected.all){
    if(last.get(code).state==='WIN'&&!origins.has(code))origins.set(code,'U59x');
    const from=origins.get(code);
    if(from)counts[from]=(counts[from]??0)+1;
  }
  return {last,origins,counts,proof:digest(receipt)};
}

export function summarize(rows,key){
  const results=rows.filter(t=>finished(t,key));
  const outside=results.filter(t=>!t.teacher);
  return {games:results.length,won:sum(rows,t=>t[key]),outside:codes(outside),
    teachers:codes(results.filter(t=>t.teacher)),externalLevels:sum(rows,t=>t.teacher?0:t[key])};
}

export function classify(rows){
  const outside=rows.filter(t=>!t.teacher);
  const start=outside.filter(t=>finished(t,'reference'));
  const open=outside.filter(t=>!finished(t,'reference'));
  const old=t=>!!t.history;
  const won=open.filter(t=>finished(t,'current'));
  const unresolved=open.filter(t=>!finished(t,'current'));
  return {
    knownWithoutLessons:codes(start.filter(t=>finished(t,'empty'))),
    knownWithLessons:codes(start.filter(t=>!finished(t,'empty'))),
    alreadyInOlderPilot:codes(open.filter(old)),outsideBothReferences:codes(open.filter(t=>!old(t))),
    improvements:codes(won),recovered:codes(won.filter(old)),firstInReferences:codes(won.filter(t=>!old(t))),
    alsoLearnedLocally:codes(won.filter(t=>finished(t,'local'))),
    byTransfer:codes(won.filter(t=>t.causal)),firstByTransfer:codes(won.filter(t=>t.causal&&!old(t))),
    pendingHistorical:codes(unresolved.filter(old)),pendingOther:codes(unresolved.filter(t=>!old(t))),
    regressions:codes(rows.filter(t=>t.current<t.reference))
  };
}

// The current panel must include its own ablations. Completions from
// different builds cannot be pooled to manufacture a qualifying score.
export function inventory(tag){
  assert.match(tag,/^U[0-9]+[a-z]*$/);
  const {last,origins,counts,proof}=historical();
  const roster=read(evidence+'U134t-score.json').rows;
  matchSet(roster,selected.all);
  const teachers=read(evidence+'U60-mentors.json.gz');
  assert.deepEqual(codes(teachers),codes(roster.filter(t=>t.demonstrated)));
  const ref=read(evidence+'U134t-results.json.gz').arms;
  const now=read(evidence+tag+'-results.json.gz').arms;
  assert.equal(ref.length,2);
  assert.equal(now.length,4);
  const report=read(evidence+tag+'-transfer.json');
  matchSet(report.rows,selected.all);
  const causal=attribution(report.rows);
  assert.deepEqual(causal,report.summary);
  const maps=[...ref,...now].map(a=>verifyArm(a));
  const rows=roster.map(({code,demonstrated,group,levels,kinship})=>{
    const q=report.rows.find(t=>t.code===code);
    assert.equal(q.demonstrated,demonstrated);
    const runs=maps.map(m=>m.get(code));
    assert.deepEqual(q.levels,runs.map(t=>t.won));
    assert.deepEqual(q.actions,runs.map(t=>t.steps.length));
    for(const t of runs)for(const key of ['view','seed','opening','levels'])assert.equal(t[key],runs[0][key]);
    const [empty,reference,local,oldOnly,newOnly,current]=q.levels;
    return {code,group,teacher:demonstrated,kinship,levels,history:origins.get(code)??null,
      historical:last.get(code).won,empty,reference,local,oldOnly,newOnly,current,
      causal:causal.qualified.includes(code),gestures:q.actions[5],localGestures:q.actions[2],hash:runs[5].hash};
  });
  const tally=classify(rows);
  assert.deepEqual(tally.byTransfer,causal.qualified.slice().sort());
  assert.deepEqual(tally.regressions,causal.lost.slice().sort());
  const summary=Object.fromEntries(['historical','empty','reference','local','current'].map(k=>[k,summarize(rows,k)]));
  return {tag,source:report.source,proof,origins:counts,summary,tally,rows};
}
// Include targeted runs and ablations when checking whether a title was
// already finished. Do not add their wins together as a single score.
export function previousRuns(){
  const files=readdirSync(evidence).filter(f=>/^U([6-9]\d|1[012]\d|13[0-6])\D.*results\.json\.gz$/.test(f))
    .sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
  const earliest=new Map();
  let evaluations=0,full=0;
  for(const file of files){
    const archive=read(evidence+file);
    for(const arm of archive.arms??[]){
      if(arm.manifest?.view!=='native'||!arm.rows)continue;
      evaluations++;
      if(arm.rows.length===selected.all.length){
        matchSet(arm.rows,selected.all);
        full++;
      }
      for(const t of arm.rows)if(t.finished){
        check(t);
        assert.equal(t.view,'native');
        if(!earliest.has(t.code)){
          const {code,hash,policy}=t;
          earliest.set(code,{code,hash,policy,file});
        }
      }
    }
  }
  return {files:files.length,evaluations,full,rows:[...earliest.values()]};
}

export function csv({rows,tag}){
  const table=[['Jeu','Groupe','Professeur','Niveaux','Origine historique','GSA U59x','U134 sans leçons',
    'U134 avec leçons',tag+' sans leçons',tag+' anciennes leçons',tag+' nouvelles leçons',tag+' ensemble',
    'Terminé','Gain hors professeurs','Transfert U137','Perte de niveaux face à U134','Gestes locaux','Gestes ensemble']];
  const fr=t=>t?'oui':'non';
  for(const r of [...rows].sort((a,b)=>a.code.localeCompare(b.code,'en'))){
    const done=finished(r,'current');
    table.push([r.code,r.group,fr(r.teacher),r.levels,r.history??'',r.historical,r.empty,r.reference,r.local,r.oldOnly,
      r.newOnly,r.current,fr(done),fr(done&&!r.teacher&&!finished(r,'reference')),fr(r.causal),
      Math.max(0,r.reference-r.current),r.localGestures,r.gestures]);
  }
  return '\ufeff'+table.map(a=>a.join(';')).join('\r\n')+'\r\n';
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [tag,base]=process.argv.slice(2);
  if(tag==='--archive'){
    const scan=previousRuns();
    if(base)save(base+'.json',scan);
    console.log(scan.files,scan.evaluations,scan.full,codes(scan.rows));
    process.exit(0);
  }
  const result=inventory(tag);
  if(base){
    save(base+'.json',result);
    writeFileSync(base+'.csv',csv(result));
  }
  console.log(result.tally);
}
