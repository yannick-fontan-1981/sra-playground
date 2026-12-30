// The second action is tested even after a failed prediction, to
// measure the cost of verification versus unconditional continuation.
// Its unprepared use is tested on the same native starting frame.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {digest,read,save} from './harness.mjs';
import {bench,signature} from './interventions.mjs';
import {dispatcher} from '../hid/native.mjs';
import {admitted} from './observed-repertoire.mjs';
import {walk,declared,pairKey} from './rehearsal-study.mjs';
import {continuation} from '../../src/gsa/factors/enable-operation.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';

const command=({d,p})=>({action:d,...p&&{point:{x:p[0],y:p[1]}}});
const legal=(s,c)=>s.state==='NOT_FINISHED'&&s.availableActionIds.includes(c.d);
const matched=(c,t)=>t?.action===c.d&&t?.point?.x===c.p?.[0]&&t?.point?.y===c.p?.[1];
function sourceFile(path){
  const r=read(path);
  assert.equal(r.signature,digest(r.requests));
  return r;
}
export async function measure(input,root,path){
  const origin=sourceFile(path),base=admitted(input);
  const proof=[],items=[],costs={};
  const paid={afterSecond:0,successful:0};
  for(const {code,hash,data} of declared(root)){
    const questions=origin.requests.filter(t=>t.code===code);
    if(!questions.length)continue;
    const source=origin.runs.find(t=>t.code===code);
    assert.equal(source.source,data.digest);assert.equal(source.hash,hash);
    const row=base.rows.find(t=>t.code===code);
    assert.equal(row.hash,hash);
    const h=dispatcher(row.seed),b=bench(h,row);
    const trials=[];
    try{
      let before=await b.prefix(0);
      const entries=Map.groupBy(questions,t=>t.index);
      let handled=0;
      for(const [index,step]of row.steps.entries()){
        for(const [key,group] of Map.groupBy(entries.get(index)??[],pairKey)){
          handled+=group.length;
          const {first,next,level}=group[0];
          assert.equal(level,step.level);
          assert.equal(signature(before),b.expected(index));
          const opening=!index||row.steps[index-1].level!==level;
          const same=matched(first,step),prefixMatch=same&&matched(next,row.steps[index+1]);
          const receipt={code,level,index,key,same,prefixMatch,first,next,
            before:signature(before),arms:group.map(t=>t.method+'/'+t.tier)};
          const credit=n=>n.levelsCompleted>before.levelsCompleted;
          if(legal(before,next)){
            const control=await b.call(command(next));
            receipt.alone={credit:credit(control),after:signature(control)};
            const restored=await b.restore(index,control,receipt.alone.credit,opening);
            before=restored.state;
            assert.equal(signature(before),receipt.before);
          }
          assert(legal(before,first));
          const middle=await b.call(command(first));
          receipt.middle=signature(middle);
          receipt.direct=credit(middle);
          if(same)assert.equal(step.after,receipt.middle);
          let previous=middle;
          if(!receipt.direct&&legal(middle,next)){
            trials.push({index,first,next,receipt,menu:middle.availableActionIds,view:middle.frame});
            const end=await b.call(command(next));
            receipt.earned=credit(end);
            receipt.after=signature(end);
            if(prefixMatch)assert.equal(receipt.after,row.steps[index+1].after);
            previous=undefined;
            if(!receipt.earned&&end.canUndo){
              paid.afterSecond++;
              const back=await b.call({action:'undo'});
              if(signature(back)===receipt.middle){previous=back;paid.successful++}
            }
          }
          const restored=await b.restore(index,previous,!previous||receipt.direct,opening);
          before=restored.state;
          receipt.restoration=restored.restoration;
          assert.equal(signature(before),receipt.before);
          items.push(receipt);
        }
        before=await b.advance(index);
      }
      assert.equal(before.state,'WIN');assert.equal(handled,questions.length);
      proof.push({code,hash,gestures:row.steps.length});
      for(const [k,v]of Object.entries(b.costs))costs[k]=(costs[k]??0)+v;
    }finally{h.close()}
    if(trials.length)walk(data,({s,study,index})=>{
      for(const t of trials)if(t.index===index){
        const m=study.examine();
        const answer=m&&continuation(m,study,s,t.menu,t.first,scan(t.view));
        t.receipt.verified=[];
        for(const [tier,c]of Object.entries(answer?.selected??{}))
          if(opKey(c)===opKey(t.next))t.receipt.verified.push(tier);
      }
    });
  }
  assert.equal(items.reduce((n,t)=>n+t.arms.length,0),origin.requests.length);
  return {scope:'diagnostic forks on previously admitted public prefixes only',proposals:origin.signature,
    items,proof,costs,paid};
}
export function summarize(items){
  const report={};
  for(const t of items)for(const k of t.arms){
    const r=report[k]??={tested:0,same:0,differentPair:0,alone:0,first:0,issued:0,verified:0,earned:0,confirmed:0,necessary:0};
    const matches=t.verified?.includes(k.split('/')[1]);
    r.tested++;r.same+=Number(t.same);r.differentPair+=Number(!t.prefixMatch);
    if(t.alone?.credit)r.alone++;
    if(t.direct)r.first++;
    if(t.after)r.issued++;
    if(matches)r.verified++;
    if(t.earned){r.earned++;if(matches)r.confirmed++;if(t.alone&&!t.alone.credit)r.necessary++}
  }
  return report;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [input,root,source,output]=process.argv.slice(2);
  const exec=await measure(input,root,source);
  save(output,exec);
  console.log(exec.items.length,exec.paid,exec.costs);
  for(const [k,v]of Object.entries(summarize(exec.items)))console.log(k,Object.values(v).join('/'));
}
