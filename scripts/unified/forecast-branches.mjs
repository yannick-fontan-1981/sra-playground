import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,digest,sum,evidence,matchSet} from './harness.mjs';
import {successes} from './success-contrasts.mjs';
import {reference} from './teaching-sources.mjs';
import {simulate} from './forecast-effects.mjs';
import {openings} from '../../src/gsa/factors/branch-opportunities.mjs';
import {move} from '../../src/gsa/factors/scene.mjs';

const path=evidence+'U224a-openings.json.gz';
const prior=read(evidence+'U223e-menus.json.gz');
export function records(article){
  const {code,trace,source}=article;
  const parent=prior.find(t=>t.code===code);
  assert.equal(parent.hash,source.hash);
  const entries=[];
  const planned=new Map(parent.questions.map(t=>[t.i,t]));
  let history=[];
  simulate(article,({i,e,s,bodies,guessed})=>{
    const readings=openings(e,s,bodies,guessed,history);
    const question=planned.get(i);
    if(question){
      assert(readings);
      const options=question.directions.map(d=>readings.get(d));
      assert(options.every(Boolean));
      entries.push({i,options});
    }
    const t=trace.events[i];
    if(t.credit||!move(t.d))history=[];
    else history=history.slice(-1).concat(t.d);
  });
  assert.equal(entries.length,parent.questions.length);
  return {code,base:digest(parent),entries};
}
export function connect(rows=read(path)){
  matchSet(rows,successes);
  return rows.map(({code,base,entries})=>{
    const ref=prior.find(t=>t.code===code);
    assert.equal(digest(ref),base);
    assert.deepEqual(ref.questions.map(t=>t.i),entries.map(t=>t.i));
    const questions=ref.questions.map((q,j)=>({...q,options:entries[j].options}));
    return {code,questions};
  });
}
if(import.meta.main){
  const [mode,dir,root,offset,stride]=process.argv.slice(2);
  const file=c=>join(dir,c+'.json.gz');
  if(mode==='--run'){
    for(const [i,c]of successes.entries())if(i%+stride===+offset){
      const r=records(root?read(join(root,c+'.json.gz')):reference(c));
      save(file(c),r);
      console.log(c,r.entries.length);
    }
  }else{
    const data=mode==='--pack'?successes.map(c=>read(file(c))):read(path);
    const groups=connect(data);
    if(mode==='--pack')save(path,data);
    console.log({cases:sum(groups,g=>g.questions.length),candidates:sum(groups,g=>sum(g.questions,t=>t.options.length))});
  }
}
