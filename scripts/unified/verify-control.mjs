import assert from 'node:assert/strict';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {dictionaries} from '../../src/gsa/factors/permutation.mjs';
import {directions,Meanings} from '../../src/gsa/factors/control-alphabet.mjs';

export const alphabets=dictionaries(directions.map(()=>directions)).answers.map(p=>p.map(j=>j+1));
const control=read(evidence+'U225c-control.json.gz');
const samples=read(evidence+'U225c-readings.json.gz');
const path=evidence+'U225e-labels.json.gz';
export const modes=['local','trained','joint','checkedLocal','checkedPrior','contrast'];
export function lesson(code){
  const folds=control.folds.filter(g=>g.test.includes(code));
  assert.equal(folds.length,1);
  const [f]=folds;
  assert(!f.donors.includes(code));
  assert.equal(digest(f.models),f.hash);
  return f.models;
}
function audit(data){
  const {code,rows}=data;
  const models=lesson(code);
  const cases=[];
  const measures=()=>({n:0,hit:0,partial:0,errors:0,revised:0,prior:0,early:0,wrongStart:0});
  for(const p of alphabets){
    const nominal=directions.every((d,i)=>d===p[i]);
    const answers={};
    for(const mode of modes){
      const learner=new Meanings(models,mode);
      const score=measures();
      for(const {d,all,readings,level}of rows){
        if(!all)continue;
        const intended=p[d-1],q=learner.advise(d);
        score.n++;
        if(d===intended)score.prior++;
        if(q.key==null)score.partial++;
        else if(q.key!==intended)score.errors++;
        if((q.key??d)===intended)score.hit++;
        if(q.key&&q.key!==d)score.revised++;
        if(level===1){
          score.early++;
          if((q.key??d)!==intended)score.wrongStart++;
        }
        // Historical intervention. The observed picture belongs to the
        // original operation, regardless of which label was suggested.
        learner.note(intended,readings);
      }
      answers[mode]=score;
    }
    cases.push({p,nominal,answers});
  }
  return {code,cases};
}
export function analysis(){
  assert.equal(digest(samples),control.source);
  assert.equal(alphabets.length,24);
  const results=samples.filter(t=>t.rows.some(r=>r.all)).map(audit);
  const summary={};
  for(const [name,nominal]of [['original',true],['changed',false]]){
    summary[name]={};
    for(const mode of modes){
      const groups=results.map(t=>t.cases.filter(c=>c.nominal===nominal).map(c=>c.answers[mode]));
      const all=groups.flat();
      const keys=Object.keys(all[0]);
      const stat=Object.fromEntries(keys.map(k=>[k,sum(all,t=>t[k])]));
      const rate=items=>sum(items,t=>t.hit)/sum(items,t=>t.n);
      summary[name][mode]={...stat,rate:rate(all),balanced:sum(groups,rate)/groups.length,
        earlyRate:1-stat.wrongStart/stat.early,priorRate:stat.prior/stat.n};
    }
  }
  return {teaching:digest(control),results,summary};
}
if(import.meta.main){
  const result=analysis();
  if(process.argv[2]==='--write')save(path,result);
  else assert.deepEqual(result,read(path));
  console.log(result.summary);
}
