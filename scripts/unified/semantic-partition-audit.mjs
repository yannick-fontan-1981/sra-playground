import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {approved,stream,compare,measures} from './semantic-choice-audit.mjs';
import {assess,features,interior,nextContext} from '../../src/gsa/factors/response-learning.mjs';
import {describeSituation,response,partitions,evaluateChoices} from '../../src/gsa/factors/semantic-partitions.mjs';

export function alternatives(fixed,r,items){
  const top=Math.max(...fixed),leaders=fixed.map(t=>t===top);
  const local=r.guesses.map(g=>g.probability);
  const ready=leaders.every((yes,i)=>!yes||r.guesses[i].n);
  const winning=local.map((q,i)=>leaders[i]?q:-Infinity);
  const active=r.tree?.choice?.i;
  const intentional=r.tree?.height>1&&active!=null&&!r.cut;
  const priority=items.map((t,i)=>Number(active===i));
  const mix=fixed.map((x,i)=>x+.25*(local[i]-.5));
  return {fixed,local,mix,shared:ready?winning:fixed,live:winning,
    plan:intentional?priority:fixed,agreed:intentional&&leaders[active]?priority:fixed,
    low:top<=.5&&ready?winning:fixed,strict:ready&&Math.max(...winning)>.5?winning:fixed};
}
function group(){
  return {trials:0,possible:0,equivalent:0,visited:0,fit:0,cut:0,predictions:0,
    rules:0,choices:0,search:0,capped:0,assessed:0,correct:0,branches:0,
    first:0,second:0,third:0,contradicted:0};
}
export function assessArms(inputs,bank,degree=3){
  const scores={},byType={},folds=bank.folds.map(()=>({})),proofs=[],data=group();
  for(const source of inputs){
    const match=bank.folds.filter(t=>t.test.includes(source.source.code));
    assert.equal(match.length,1);
    const [f]=match;
    assert.equal(digest(f.models),f.hash);assert.ok(!f.donors.includes(source.source.code));
    const history=new Map(),seen=new Set();let last,previous;
    proofs.push(source.trace.proof);
    stream(source,true,({v,options,n,credit})=>{
      const s=v.scene;
      if(!v.previous){seen.clear();last=previous=undefined}
      seen.add(interior(s.rows));
      const items=options.map(x=>describeSituation(s,x.c,x.claims,last));
      const type=items[0].m;
      if(!history.has(type))history.set(type,[]);
      const records=history.get(type),facts=options.map(t=>features(s,t.c,previous));
      const fixed=facts.map(x=>assess(f.models,undefined,x).fixed);
      const y=options.map(t=>t.value);
      if(Math.min(...y)!==Math.max(...y)){
        const same=items.every(t=>t.m===type);
        data.trials++;
        const {stats,rules}=partitions(same?records:[],items,{degree});
        for(const k in stats)data[k]+=stats[k];
        const r=evaluateChoices(rules,items);
        if(rules.length){
          const best=rules[0];
          data.choices++;data.search+=r.work;data.capped+=Number(r.cut);
          data.rules+=rules.length;
          data[['first','second','third'][best.axes.length-1]]++;
          data.contradicted+=Number(!!best.contradicted);
          if(r.tree?.height>1)data.branches++;
        }
        const vectors=alternatives(fixed,r,items);
        for(const [name,order]of Object.entries(vectors)){
          for(const dest of [scores,folds[bank.folds.indexOf(f)],byType[type]??={}])
            compare(dest[name]??=measures(),order,y);
        }
        for(const [i,t]of r.guesses.entries()){
          if(!t.n)continue;
          data.predictions++;
          if(t.probability===.5)continue;
          data.assessed++;
          data.correct+=Number((t.probability>.5)===(y[i]>0));
        }
      }
      // Only the action actually taken can train the live reader.
      const symbol=response(s,n,credit,y[0]<0,seen);
      if(symbol){
        last={...items[0],symbol};
        records.push(last);if(records.length>28)records.shift();
      }
      previous=n?nextContext(facts[0],y[0]>0,previous):undefined;
    });
  }
  return {scope:'Cross validation on earlier successes. One history per universe. Counterfactual forks never teach the reader.',
    degree,input:digest(proofs),data,scores,folds,byType};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=assessArms(approved(),read(evidence+'U350a-learning.json.gz'));
  const file=evidence+'U376a-partitions.json',base=read(evidence+'U367b-debate.json');
  assert.equal(r.input,base.input);assert.equal(r.scores.fixed.comparisons,base.scores.fixed.comparisons);
  assert.deepEqual(r.scores.fixed,base.scores.fixed);
  console.log(r.data);for(const [k,t]of Object.entries(r.scores))console.log(k,t.top,t.bestTerminal,t.loss);
  if(process.argv.includes('--save'))save(file,r);else assert.deepEqual(read(file),r);
}
