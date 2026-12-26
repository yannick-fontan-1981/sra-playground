// Fit the action alphabet to the successful first public trajectory.
// Calibrate a separate payment mark from three transitions per layout.
// Evaluate all subsequent observations and the rival without erasures.
// No graph or label from this audit is consumed by the pilot.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {evidence,read,save,digest} from './harness.mjs';
import {sources} from './graduate-bench.mjs';
import {decode} from './distill-records.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {phrases,completed} from '../../src/gsa/factors/prefixes.mjs';
import {futures,predict,checkProgress,inverse,reconsider} from '../../src/gsa/factors/joint-tasks.mjs';
import {Quantity,externalScale} from '../../src/gsa/factors/quantity.mjs';

const same=(a,b)=>String(a)===String(b);
function calibrate(rows,lines,example,byKey){
  const counter=new Quantity();
  let next=rows;
  for(const t of example){
    const old=next;
    next=byKey.get(t.after).scene;
    const indices=[];
    for(const [y,row] of next.rows.entries())
      for(const [x,c] of row.entries())if(old.rows[y][x]!==c)indices.push([x,y]);
    counter.observe({old,next,edits:{indices},command:{d:t.action}});
    const scale=externalScale(counter,next,lines.map(g=>g.box));
    if(scale)return scale;
  }
  throw Error('no unique independent mark');
}
function bind(example,lines,words,index,start){
  const keys=new Map();
  let from=start;
  for(const t of example){
    const e=from.steps.find(s=>s.result===t.after&&s.action===t.action);
    const to=index.get(t.after);
    let after=to?.at;
    if(e.credit){
      const scene={rows:decode(e.closing[0],start.scene.w)};
      after=lines.map(g=>completed(scene,g));
      assert(after.every(x=>x!=null));
    }
    const cause=inverse(words,from.at,after);
    if(cause?.letter!=null){
      if(keys.has(e.action))assert.equal(cause.letter,keys.get(e.action));
      keys.set(e.action,cause.letter);
    }
    from=to;
  }
  assert.equal(keys.size,new Set(keys.values()).size);
  return keys;
}
function walk(n,mapping,study,index){
  const steps=[];
  const start=n;
  for(const letter of study.path){
    const action=mapping.get(letter);
    const step=n.steps.find(t=>t.action===action);
    steps.push(action);
    if(step.credit){
      assert.equal(steps.length,study.cost);
      return steps;
    }
    n=index.get(step.result);
    assert(n&&start!==n);
  }
  throw Error('unconfirmed suffix');
}

export function assess(graph,reference){
  assert.equal(graph.source,reference.hash);
  assert.equal(digest(graph.levels),graph.proof);
  const results=[];
  let keys;
  for(const l of graph.levels){
    const example=reference.steps.filter(t=>t.level===l.level);
    const lines=phrases(scan(decode(l.nodes[0].frame,l.w)));
    const words=lines.map(x=>x.word);
    const nodes=l.nodes.map(t=>{
      const scene={rows:decode(t.frame,l.w),w:l.w,h:t.frame.length/l.w};
      const at=lines.map(g=>completed(scene,g));
      assert(at.every(x=>x!=null));
      return {...t,at,scene};
    });
    const byKey=new Map(nodes.map(t=>[t.key,t]));
    const scale=calibrate(nodes[0].scene,lines,example,byKey);
    keys??=bind(example,lines,words,byKey,nodes[0]);
    const mapping=new Map([...keys].map(([k,v])=>[v,k]));
    assert(words.flat().every(x=>mapping.has(x)));
    const model=futures(words,true),retained=futures(words,false);
    const opening=model.inspect(nodes[0].at);
    assert(l.reset?.same&&l.reset.to===nodes[0].key);
    const classes=new Set();
    const stats={trials:0,credits:0,finalUnit:0,supported:0,automatic:0,
      lost:0,joint:0,noChange:0,misses:0,retentionErrors:0,short:0,undoUseful:0,
      withEvidence:0,heldOut:0,correctHeldOut:0};
    const cases=[];
    for(const [i,n]of nodes.entries()){
      const remaining=scale.read(n.scene);
      assert(remaining>0&&remaining<=scale.capacity);
      const mark=String(n.at)+'/'+remaining;
      assert(!classes.has(mark));
      classes.add(mark);
      const meter={remaining,capacity:scale.capacity,read:scale.read};
      const trial=model.inspect(n.at),fit=trial.cost<=remaining;
      const steps=[];
      for(const t of n.steps){
        const letter=keys.get(t.action);
        const effect=predict(words,n.at,letter,true,meter);
        const rival=predict(words,n.at,letter,false,meter);
        const after=byKey.get(t.result);
        const film=t.closing?.map(v=>decode(v,l.w));
        const check=checkProgress(lines,effect,meter,after?.scene,t.credit,film);
        const ok=check.compatible&&check.progress&&(t.credit||check.allowance);
        const error=!same(rival.next,check.observed)||rival.complete!==t.credit;
        const fresh=results.length>0&&!example.slice(0,scale.seen)
          .some((u,j)=>u.after===t.result&&u.action===t.action&&
            (j?example[j-1].after:nodes[0].key)===n.key);
        stats.trials++;stats.credits+=+t.credit;
        stats.finalUnit+=+(t.credit&&remaining===1);
        stats.supported+=+(!!check.frames?.length);
        stats.automatic+=+effect.renewal;
        stats.lost+=+(!effect.renewal&&effect.erased.length>0);
        stats.joint+=+(!effect.renewal&&effect.gained.length>1);
        stats.noChange+=+(!effect.renewal&&!effect.gained.length);
        stats.misses+=+!ok;stats.retentionErrors+=+error;
        stats.heldOut+=+fresh;stats.correctHeldOut+=+(fresh&&ok);
        if(effect.renewal)assert.equal(after?.key,nodes[0].key);
        steps.push({action:t.action,effect,check,ok,fresh,error});
      }
      let history=[nodes[0]];
      for(const a of n.path)history.push(byKey.get(history.at(-1).steps.find(t=>t.action===a).result));
      assert.equal(n,history.at(-1));
      const prev=history.at(-2);
      const undo=prev&&model.inspect(prev.at);
      const recover=reconsider({allowance:meter,cost:trial.cost,startCost:opening.cost},
        undo&&{cost:undo.cost,allowance:{remaining:scale.read(prev.scene),capacity:scale.capacity}});
      const restore=recover?.host??'none';
      const chosen=restore==='undo'?prev:fit?n:nodes[0];
      const schedule=walk(chosen,mapping,model.inspect(chosen.at),byKey);
      if(!fit)stats.short++;
      if(restore==='undo')stats.undoUseful++;
      if(i===0)stats.withEvidence=scale.seen;
      cases.push({i,at:n.at,remaining,minimum:trial.cost,preserving:trial.retained,restore,schedule,steps});
    }
    results.push({level:l.level,words:words.map(a=>a.map(x=>mapping.get(x))),capacity:scale.capacity,
      minimum:opening.cost,preserving:opening.retained,optimistic:retained.cost,stats,cases});
  }
  return {source:reference.hash,graph:graph.proof,proof:digest(results),results};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const graph=read(process.argv[2]??evidence+'U154a-words.json.gz');
  const r=assess(graph,sources.find(x=>x.code===graph.code));
  for(const {level,minimum,preserving,optimistic,stats} of r.results)
    console.log(level,minimum,preserving,optimistic,Object.values(stats).join(' '));
  save(process.argv[3]??evidence+'U154b-joint.json.gz',r);
}
