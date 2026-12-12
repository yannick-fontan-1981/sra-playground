// Standalone lab reader. All numbering, filtering and navigation are downstream
// of the observations. They never participate in a decision.
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {labels} from './common.mjs';
const url=p=>new URL(p,import.meta.url);
const [eleven,prisms,life,ten]=await Promise.all(['ss11','prsm','life','ss10'].map(async n=>
  JSON.parse(await readFile(url(n+'.json'),'utf8'))));
const game=(name,unit,focus,landmarks,rows)=>({name,unit,focus,landmarks,rows});
const step=(n,f,phase,revision,before,after,extra={})=>{
  assert.deepEqual(Object.keys(f),labels);
  assert.ok(f.why.text && f.check.text && f.observed.text);
  for(const [k,v] of Object.entries(f)){
    if(v.status==='missing'){assert.equal(v.text,null);continue;}
    assert.ok(v.text?.trim() && !/\b(undefined|NaN)\b/.test(v.text));
    assert.ok(v.status==='orange'||(['why','check','observed'].includes(k)&&v.status==='composed_qualified'));
  }
  assert.equal(!!f.answer.text,!!f.question.text);
  const to=f.usedAt.text?.match(/^[AT](\d+)/);
  if(f.usedAt.text)assert.ok(to&&+to[1]>n);
  return {n,f,phase,revision,before,after,used:to?+to[1]:null,...extra};
};
const prsm=rows=>rows.map(r=>step(r.n,r.fields,r.phase,r.revision,r.before,r.after,
  {alsoBefore:r.alsoBefore,verdicts:r.decision?.verdicts}));
const db=[
  game('SS11','A',36,[16,17,18,25,27,36,43,54,61,62,70],eleven.rows.map((r,i)=>{
    const plan=eleven.receipts[i];
    assert.equal(plan.n,r.n);
    const selection=r.n===eleven.selection.at;
    return step(r.n,r.fields,r.phase,r.revision,r.before,r.after,{command:plan.command,
      verdicts:r.verdicts,offer:selection?eleven.selection.offer:null,
      release:plan.index===0?plan.plan:null,approach:eleven.tests.find(t=>t.start===r.n)?.release});
  })),
  game('Prismes · observation','A',17,[2,6,13,17,18,20,24],prsm(prisms.result.observation)),
  game('Prismes · révision','A',17,[2,6,13,17,18,20,24],prsm(prisms.result.intervention)),
  game('LIFE','A',37,life.rows.map(r=>r.n),life.rows.map(r=>
    step(r.n,r.display,'after',r.revision,r.source,r.return,{verdicts:r.verdicts,variants:r.n===life.mutations.from?
      ['moved','ambiguous','missingMarks'].map((name,j)=>({
        label:['Cadre déplacé','Deux cadres possibles','Marques illisibles'][j],
        fields:life.mutations.response[name].post})):null}))),
  game('SS10','T',295,ten.captures.map(r=>r.at),ten.dialogue.filter(r=>r.view==='on request').map(r=>
    step(r.at,r.fields,'after',null,'Plan '+r.source.plan+' · index '+r.source.step,r.source.returned,
      {verdicts:r.verdicts,onRequest:true,
        variants:ten.dialogue.filter(d=>d.view!=='on request'&&d.at===r.at)
          .map(d=>({label:d.trigger?'Preuve de maintien retirée':'Preuve d’accès restaurée',fields:d.fields}))})))
];
for(const g of db)for(const r of g.rows)if(r.used)assert.ok(g.rows.some(t=>t.n===r.used));
const page=await readFile(url('lecture.template.html'),'utf8');
const html=page.replace('/*RECEIPTS*/',()=>JSON.stringify(db).replaceAll('<','\\u003c'));
const target=url('IV-03.html');
if(process.argv.includes('--write'))await writeFile(target,html);
assert.ok((await readFile(target,'utf8'))===html,'Stale lab reader');
console.log('IV-03 · '+db.reduce((n,g)=>n+g.rows.length,0)+' rows · verified');
