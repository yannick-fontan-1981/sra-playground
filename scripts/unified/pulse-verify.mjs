import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {restore} from './pulse-campaign.mjs';
import {arms} from './pulse-subject.mjs';
import {families,digest,draw,structure} from './pulse-draw.mjs';
import {informedPair,exact} from './pulse-limits.mjs';
import {initial,advance,credit,render,translate} from './pulse-world.mjs';
import {replay} from './pulse-attempt.mjs';
import {consolidate,permits} from '../../src/gsa/knowledge/atlas/condition-induction.mjs';

const same=(x,y)=>assert.equal(digest(x),digest(y));
const total=xs=>xs.reduce((a,b)=>a+b,0);
const sourceRows=(data,r,k)=>data.runs.filter(s=>s.split===k&&s.compact===r.compact&&r.donors.includes(s.family));

function verifyInputs(data,spec){
  const {rotations,runs,bank}=data;
  assert.equal(rotations.length,16);
  assert.equal(runs.length,192);
  let commands=0;
  for(const {family,label,world,style,compact,split,result}of runs){
    const src=spec.inputs.find(i=>i.family===family&&i.label===label);
    same([src.world,src.style,src.split],[world,style,split]);
    commands+=replay({...world,compact},style,result,bank);
  }
  assert.equal(commands,data.replayed);
  for(const r of rotations){
    assert(!r.donors.includes(r.target));
    assert.equal(new Set(r.donors).size,r.kind==='pooled'?3:1);
    const train=sourceRows(data,r,'induce').flatMap(x=>x.result.samples);
    const later=sourceRows(data,r,'challenge');
    const {fit,training}=bank.read(r.sourceSeal);
    assert.equal(training,digest(train));
    const {result}=bank.read(r.admission);
    same(fit,result.fit);
    const checked=consolidate(train,later.flatMap(x=>x.result.samples));
    same(checked,result);
    assert.deepEqual(result.memory,r.memory);
    if(!fit.relation)continue;
    for(const x of later)for(const s of x.result.samples){
      const index=x.expect.indexOf(r.sourceSeal);
      const issued=bank.read(x.result.steps[s.at-1].pre);
      assert(index>=0);
      same(issued.challenge.inputs,s.inputs);
      assert.equal(issued.challenge.expect[index],permits(fit.relation,s.inputs));
    }
  }
  return commands;
}

function concordant(bank,first,second){
  let positions=0;
  for(let j=0;j<Math.min(first.steps.length,second.steps.length);j++){
    const a=first.steps[j],b=second.steps[j];
    assert.equal(a.pre,b.pre,'Different decisions with the same public past');
    positions++;
    if(a.post!==b.post){
      const x=bank.read(a.post),y=bank.read(b.post);
      assert(x.observed!==y.observed||x.credit!==y.credit,'Same response, different revision');
      return positions;
    }
  }
  assert.equal(first.steps.length,second.steps.length);
  return positions;
}

function verifyDecision(w,style,run,bank,table){
  const commands=replay(w,style,run,bank);
  let state=initial(w),loss=null;
  assert.equal(run.times.length,run.steps.length);
  for(const [i,step]of run.steps.entries()){
    const {command,prior,remaining}=bank.read(step.pre);
    if(prior){
      assert(prior.branches<=32&&prior.total.search<=60000&&prior.total.edges<=300000);
      assert((prior.issued?.branches??[]).every(p=>Array.isArray(p.expected)&&Array.isArray(p.idle)));
    }
    if(!command)continue;
    const cost=table.nodes.get(exact(state)).distance;
    state=advance(w,state,translate(style,command));
    const after=table.nodes.get(exact(state)).distance;
    same([cost,after],step.distance);
    if(cost<=remaining&&after>=remaining&&loss==null)loss=i;
    const reviewed=bank.read(step.post);
    assert.equal(reviewed.credit,credit(w,state));
    if(reviewed.credit)assert(!reviewed.review?.measured);
  }
  assert.equal(loss,run.firstLoss);
  return commands;
}

// Reproduce the information ceiling using public observation partitions.
// This check compares pixels after every contact along the common prefix
// and does not depend on the hidden queue being a visible feature.
function verifyFork(worlds,tables,style,joint){
  const states=tables.map(t=>t.root);
  const rendered=new Map(),memo=new Map();
  const image=(v,i)=>{
    const key=i+'/'+v.id;
    if(!rendered.has(key))rendered.set(key,digest(render(worlds[i],v.s,style)));
    return rendered.get(key);
  };
  function first(a,b,k){
    if(k<1||a.distance>k||b.distance>k)return [];
    const id=[a.id,b.id,k].join();
    if(!memo.has(id))memo.set(id,tables[0].menu.filter((_,i)=>{
      const l=a.edges[i],r=b.edges[i];
      if(Math.max(l.distance,r.distance)>k-1)return false;
      if(!l.distance||!r.distance||image(l,0)!==image(r,1))return true;
      return first(l,r,k-1).length>0;
    }));
    return memo.get(id);
  }
  const [x,y]=states;
  assert.equal(image(x,0),image(y,1));
  const horizon=worlds[0].budget;
  assert.deepEqual(first(x,y,horizon),joint.common);
  let k=1;
  while(k<=horizon&&!first(x,y,k).length)k++;
  assert.equal(k>horizon?null:k,joint.shortest);
}

export function verifyPulse(dir){
  const closed=restore(dir,'closed'),spec=restore(dir,'draw'),src=restore(dir,'sources');
  assert.deepEqual(closed.completed,families);
  assert.equal(digest(spec),closed.blueprint);
  assert.equal(digest(src.rotations),closed.rotations);
  same(draw(closed.seed),spec);
  const sources=new Set(spec.inputs.map(t=>structure(t.world)));
  const sourceCommands=verifyInputs(src,spec);
  let twinDecisions=0,freeCommands=0,forcedCommands=0,freeRuns=0,forcedRuns=0;
  for(const family of families){
    const {rows,bank,oracles,replayed}=restore(dir,family);
    const examined=new Set();
    let sum=0;
    for(const x of spec.pairs.filter(t=>t.family===family)){
      const {tables,full,public:joint}=informedPair(x.worlds);
      same(oracles.find(t=>t.label===x.label),{label:x.label,category:x.category,full,joint});
      assert(x.worlds.every(w=>!sources.has(structure(w))));
      for(const compact of [false,true])for(const [image,style]of x.artwork.entries()){
        const pair=x.worlds.map(w=>({...w,compact}));
        verifyFork(pair,tables,style,joint);
        const subset=rows.filter(t=>t.label===x.label&&t.compact===compact&&t.image===image);
        const conditions=family==='record'&&x.category==='maintain'?[undefined,0]:[undefined];
        for(const force of conditions){
          const [a,b]=[0,1].map(i=>subset.find(t=>t.side===i&&t.force===force));
          assert(a&&b);
          if(force==null)assert.deepEqual(Object.keys(a.outputs).sort(),Object.keys(arms).sort());
          for(const name of Object.keys(a.outputs)){
            twinDecisions+=concordant(bank,a.outputs[name],b.outputs[name]);
            for(const t of [a,b]){
              examined.add(t);
              const n=verifyDecision(pair[t.side],style,t.outputs[name],bank,tables[t.side]);
              sum+=n;
              if(force==null){freeRuns++;freeCommands+=n}
              else{forcedRuns++;forcedCommands+=n}
            }
          }
        }
      }
    }
    assert.equal(examined.size,rows.length);
    assert.equal(sum,replayed);
  }
  assert.equal(freeRuns,576*17);
  assert.equal(forcedRuns,8*7);
  return {seed:closed.seed,twinDecisions,sourceCommands,freeCommands,forcedCommands,
    freeRuns,forcedRuns,replayed:total([sourceCommands,freeCommands,forcedCommands])};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  console.log(JSON.stringify(verifyPulse(process.argv[2])));
