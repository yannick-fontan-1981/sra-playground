// Treat action identifiers as arbitrary labels. Ground the direction of
// visible reactions on other sources. Only a demonstrated move labels
// the motion, and is itself an imperfect teacher of control.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,evidence,digest,sum,matchSet} from './harness.mjs';
import {successes} from './success-contrasts.mjs';
import {reference} from './teaching-sources.mjs';
import {decode,inspect} from './distill-records.mjs';
import {scan,move} from '../../src/gsa/factors/scene.mjs';
import {balanced,induce} from '../../src/gsa/factors/induction.mjs';
import {changes,properties,ControlAlphabet,directions} from '../../src/gsa/factors/control-alphabet.mjs';
const raw=evidence+'U225c-readings.json.gz';
const path=evidence+'U225c-control.json.gz';
const bank=read(evidence+'U28-bank.json.gz');
const field=t=>scan(decode(t.frame,t.w));
export function samples({code,trace,source}){
  inspect(source,trace);
  const rows=[];
  let s;
  for(const [i,t]of trace.events.entries()){
    if(!t.menu.some(move)){s=undefined;continue}
    s??=field(t);
    const n=t.credit?undefined:field(trace.events[i+1]);
    if(move(t.d))rows.push({i,d:t.d,level:source.steps[i].level,all:directions.every(k=>t.menu.includes(k)),
      readings:n?changes(s,n):[]});
    s=n;
  }
  return {code,hash:source.hash,rows};
}
const count=x=>x.reduce((a,b)=>a+b,0);
function teach(donors){
  const weights=donors.map(g=>{
    const yes=[],no=[];
    for(const row of g.rows)for(const t of row.readings)(t.heading===row.d?yes:no).push(t.mask);
    return balanced([{yes,no}]);
  });
  return induce(weights,{vocabulary:properties,depth:5,sources:3});
}
export function measure({rows},tree){
  const chart=new ControlAlphabet(tree);
  const all=()=>({n:0,hits:0,unresolved:0,unique:0,errors:0,margin:0,confident:0,falseConfident:0});
  const total=all(),first=all(),next=all();
  let active=0;
  for(const row of rows){
    if(!row.all)continue;
    const {tied,key,margin}=chart.choices(row.d);
    for(const r of [total,row.level===1?first:next]){
      r.n++;
      r.hits+=tied.includes(row.d)?1/tied.length:0;
      if(key==null){r.unresolved++;continue}
      r.unique++;
      r.margin+=margin;
      if(key!==row.d)r.errors++;
      if(margin>=8){r.confident++;if(key!==row.d)r.falseConfident++}
    }
    if(chart.note(row.d,row.readings))active++;
  }
  return {total,first,next,active};
}
export function train(data=read(raw)){
  matchSet(data,successes);
  const used=data.filter(t=>t.rows.some(r=>r.all)),results=[];
  const folds=bank.cohorts.map(({test,train})=>{
    const group=used.filter(t=>train.includes(t.code)&&t.rows.some(r=>r.readings.length));
    const donors=group.map(t=>t.code);
    assert(!donors.some(c=>test.includes(c)));
    const models={trust:teach(group)};
    for(const t of used.filter(t=>test.includes(t.code)))
      results.push({code:t.code,local:measure(t),learned:measure(t,models.trust)});
    return {donors,test,models,hash:digest(models)};
  });
  matchSet(results,used.map(g=>g.code));
  const summary={};
  for(const subset of ['total','first','next']){
    const a=results.filter(t=>t.local[subset].n);
    summary[subset]=Object.fromEntries(['local','learned'].map(k=>{
      const b=a.map(t=>t[k][subset]);
      const unit=Object.fromEntries(Object.keys(b[0]).map(h=>[h,sum(b,t=>t[h])]));
      return [k,{...unit,games:b.length,rank:count(b.map(r=>r.hits/r.n))/b.length,
        accuracy:unit.hits/unit.n}];
    }));
  }
  return {source:digest(data),folds,results,summary};
}
if(import.meta.main){
  const [mode,dir,root,offset,stride]=process.argv.slice(2);
  const file=c=>join(dir,c+'.json.gz');
  if(mode==='--run'){
    for(const [i,c]of successes.entries())if(i%+stride===+offset){
      const r=samples(root?read(join(root,c+'.json.gz')):reference(c));
      save(file(c),r);
      console.log(c,r.rows.length);
    }
  }else{
    const data=mode==='--pack'?successes.map(c=>read(file(c))):read(raw);
    const r=train(data);
    if(mode==='--pack'){save(raw,data);save(path,r)}
    else assert.deepEqual(r,read(path));
    console.log(r.summary.total);
  }
}
