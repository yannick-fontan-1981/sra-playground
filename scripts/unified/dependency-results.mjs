// Evaluate the fixed pair roster. Use both arms even when the model does
// not rank them. Report probability, ordered choices and abstention apart.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {read,save,evidence,digest} from './harness.mjs';
import {checkPair,games} from './oracle-archive.mjs';
import {priorFile} from './revision-priors.mjs';
import {trainingFile,measures} from './effect-conditions.mjs';
import {validate,designFile} from './dependency-design.mjs';

const resultFile=evidence+'U172-results.json.gz';
const count=(list,test)=>list.filter(test).length;
const methods=['before','actions','earlier','chance'];
const separate=(a,b,k)=>a[k]!==b[k];
export function order(pairs,k){
  const counts={ranked:0,onlyPreferred:0,onlyOther:0,both:0,neither:0,ties:0,tiedDifferent:0};
  for(const [a,b]of pairs){
    if(!separate(a,b,k)){
      counts.ties++;
      if(a.credit!==b.credit)counts.tiedDifferent++;
      continue;
    }
    counts.ranked++;
    const [pos,neg]=a[k]>b[k]?[a,b]:[b,a];
    counts[pos.credit?neg.credit?'both':'onlyPreferred':neg.credit?'onlyOther':'neither']++;
  }
  return {...counts,net:counts.onlyPreferred-counts.onlyOther};
}

function evaluate(rows){
  const both=rows.flat();
  const scores=measures(both);
  const byMethod=Object.fromEntries(methods.map(k=>[k,order(rows,k)]));
  // Expected credited choices if an agent flips a fair coin on ties.
  for(const k of methods){
    const o=byMethod[k];
    o.expected=(scores[k].positive+o.net)/2;
  }
  const different=rows.filter(([a,b])=>!separate(a,b,'actions'));
  const conflict=rows.filter(([a,b])=>(a.chance-b.chance)*(a.actions-b.actions)<0);
  return {pairs:rows.length,worlds:new Set(both.map(t=>t.code)).size,credit:scores.chance.positive,
    scores,byMethod,withoutActionPreference:order(different,'chance'),againstActions:order(conflict,'chance')};
}
const summary=(rows,by)=>Object.fromEntries(Object.entries(Object.groupBy(rows,([a])=>a[by])).map(([k,v])=>[k,evaluate(v)]));
export function evaluateContrasts(records){
  const fixed=read(designFile);
  const design=validate(fixed,read(trainingFile),read(priorFile));
  const seeds=new Map(read(evidence+'U59j-native-runs.json.gz').rows.map(r=>[r.code,r.seed]));
  assert.deepEqual(Object.keys(records).sort(),Object.keys(fixed.plans));
  const pairs=[];
  let paid=0,unavailable=0;
  const refs=new Map();
  for(const [code,plan]of Object.entries(fixed.plans)){
    const {probes,split}=plan,d=records[code];
    assert.equal(d.code,code);assert.equal(d.seed,seeds.get(code));
    assert.equal(d.trace,games[code].traceSHA256);assert.equal(d.rows.length,probes.length);
    for(const [i,row]of d.rows.entries()){
      const p=probes[i],{level,kind}=p;
      const verdict=checkPair(row,p,i,code+'/'+i);
      if(verdict==='unavailable')unavailable++;
      const key=code+'/'+level;
      const w=row.reference,v=row.changed;
      assert.deepEqual(v.offsets,w.offsets);
      const corrections=plan.corrections?.filter(x=>x.level<=level);
      if(corrections?.length){
        assert.deepEqual(w.offsets,corrections.map(({after,...x})=>x));
        assert.equal(w.final,corrections.at(-1).after);
      }else assert(!w.offsets);
      if(!refs.has(key)){
        paid+=w.count+w.prior;refs.set(key,w);
      }
      assert.deepEqual(w,refs.get(key));
      paid+=v.count+v.prior;
      if(!(i%2))pairs.push([]);
      const {before,actions,earlier,chance}=p;
      pairs.at(-1).push({code,level,kind,split,before,actions,earlier,chance,credit:v.credit});
    }
  }
  assert.equal(pairs.length,design.pairs);assert.equal(refs.size,design.levels);
  const overall=evaluate(pairs),kinds=summary(pairs,'kind'),groups=summary(pairs,'split');
  const worlds=Object.fromEntries(Object.entries(Object.groupBy(pairs,([a])=>a.code)).map(([k,r])=>
    [k,{pairs:r.length,net:methods.map(m=>order(r,m).net)}]));
  const positive=count(Object.values(worlds),t=>t.net.at(-1)>0);
  const negative=count(Object.values(worlds),t=>t.net.at(-1)<0);
  return {design:digest(fixed),coverage:design,paid,unavailable,overall,kinds,groups,worlds,positive,negative,records};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [mode='--check',dir]=process.argv.slice(2),make=mode==='--write';
  assert(make?dir:mode==='--check');
  const previous=make?null:read(resultFile);
  const records=dir?Object.fromEntries(Object.keys(games).sort().map(c=>[c,read(join(dir,c+'.json'))])):previous.records;
  const d=evaluateContrasts(records);
  if(make)save(resultFile,d);else assert.equal(digest(previous),digest(d));
  console.log(d.paid,d.unavailable,d.overall,d.positive,d.negative);
}
