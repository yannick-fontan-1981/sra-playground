// Evidence about a later use on the actual trajectory is frozen
// before reading any paired alternative. The examiner checks each site
// and, when possible, the recipient of the projected movement.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {digest,evidence,read,save} from './harness.mjs';
import {scan,key,vector} from '../../src/gsa/factors/scene.mjs';
import {ReadAfterWrite,decode,inheritance} from '../../src/gsa/factors/read-after-write.mjs';
const command=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const roles=['expected','verified','direction'];

export function play(examples){
  const reader=new ReadAfterWrite(),events=[];
  let s=scan(examples[0].view);
  for(const [at,t]of examples.entries()){
    const c=command(t),prior=reader.propose(s,c);
    const next=examples[at+1]&&scan(examples[at+1].view);
    const result=reader.observe(s,c,t.credit?undefined:next,at,prior);
    if(prior.reads.length||result.changes.length)events.push({at,reads:prior.reads,...result});
    s=next;
  }
  return events;
}
function retrieve(t,i,examples){
  const lag=i-t.at;
  assert(lag>0&&i<=t.last);
  const frame=k=>{
    const h=t.history[k];
    if(!h||h.credit||h.observation.state!=='NOT_FINISHED')return;
    assert.equal(h.k,t.at+k+1);
    return h.observation.frame;
  };
  return {before:lag===1?examples[t.at].view:frame(lag-2),after:frame(lag-1)};
}
export function diagnosis(positions,before,actual,w){
  if(!before||before.length!==actual.length||before[0].length!==w)return 'missing';
  return positions.some(i=>before[Math.floor(i/w)][i%w]!==actual[Math.floor(i/w)][i%w])?'altered':'equal';
}
function motion(t,alt,v){
  if(!alt.before||!alt.after)return 'unseen';
  const first=alt.x??=scan(alt.before);
  const p=first.kinds.get(t.kind);
  if(p?.length!==1||p[0].signature!==t.signature)return 'absent';
  const next=alt.y??=scan(alt.after);
  const u=next.kinds.get(t.kind);
  if(u?.length!==1)return 'absent';
  return key(vector(t.p,u[0].p))===key(v)?'same':'different';
}
const initialize=()=>Object.fromEntries(roles.map(r=>[r,Object.fromEntries(inheritance.map(m=>[m,{}]))]));
export function audit(events,examples,omissions){
  const store=new Map(omissions.map(t=>[t.at,t]));
  const out=new Map(omissions.map(t=>[t.at,{at:t.at,lost:!t.won,level:t.level,cases:initialize()}]));
  for(const {at:i,reads,changes,taken,operations}of events){
    let scene;
    const alternatives=new Map(),actual=examples[i].view;
    const add=(reading,modes,claim)=>{
      for(const [at,data]of decode(reading,operations)){
        const item=out.get(at);
        if(!item)continue;
        if(!alternatives.has(at))alternatives.set(at,retrieve(store.get(at),i,examples));
        const alt=alternatives.get(at);
        const present=new Set(data.last??[]);
        const width=actual[0].length;
        for(const [name,positions]of Object.entries(data)){
          const unseen=positions.filter(k=>!present.has(k));
          let outcome;
          for(const mode of modes){
            const entry=item.cases[mode][name];
            if(!entry.first){
              entry.first=i-at;
              entry.condition=diagnosis(positions,alt.before,actual,width);
            }
            if(unseen.length&&!entry.older){
              entry.older=i-at;entry.original=diagnosis(unseen,alt.before,actual,width);
            }
            if(mode==='verified'){
              const t=(scene??=scan(actual)).all[claim.id];
              outcome??=motion(t,alt,claim.v);
              if(!entry.movement)entry.movement=outcome;
              if(unseen.length&&!entry.pastMovement)entry.pastMovement=outcome;
            }
          }
        }
      }
    };
    for(const q of reads)add(q.sites,taken.includes(q.id)?['expected','verified']:['expected'],q);
    if(changes.length)add(changes,['direction']);
  }
  return [...out.values()];
}
const amount=(a,f)=>a.filter(f).length;
const counts=a=>Object.fromEntries([...Map.groupBy(a.filter(Boolean),k=>k)].map(([k,v])=>[k,v.length]));
export function report(items){
  const result={n:items.length,loss:amount(items,t=>t.lost)};
  for(const r of roles){
    result[r]={};
    for(const key of inheritance){
      const hits=items.filter(t=>t.cases[r][key].first);
      const novel=hits.filter(t=>!t.cases[r].last.first);
      const info=hits.map(t=>t.cases[r][key]);
      result[r][key]={detected:amount(hits,t=>t.lost),false:amount(hits,t=>!t.lost),
        additional:amount(novel,t=>t.lost),extra:amount(novel,t=>!t.lost),
        first:counts(info.map(t=>t.condition)),overwritten:counts(info.map(t=>t.original)),
        newSites:counts(novel.map(t=>t.cases[r][key].condition)),
        movement:counts(info.map(t=>t.movement)),earlierMovement:counts(info.map(t=>t.pastMovement)),
        newMove:counts(novel.map(t=>t.cases[r][key].movement))};
    }
  }
  return result;
}
function inspect(path,fixture,prior,diagnostic){
  const data=read(join(path,diagnostic?'U563-trace.json.gz':'U435-events/'+fixture.code+'.json.gz'));
  assert.equal(prior.source,data.hash);
  assert.equal(digest(data.examples),diagnostic?read(evidence+'U563c-preparations.json').locks.observations:data.digest);
  const events=play(data.examples),trace=digest(events);
  let omissions;
  if(diagnostic){
    const source=read(evidence+'U563c-preparations.json.gz');
    const rows=Array.from({length:4},(_,i)=>read(join(path,'U563-prefix-4-'+i+'.json.gz')));
    omissions=rows.flatMap(t=>t.items).sort((a,b)=>a.at-b.at);
    assert.equal(omissions.length,source.records.length);
    for(const [j,t]of omissions.entries()){
      for(const h of t.history)assert.equal(digest(h.observation),h.after);
      assert.equal(digest(t.history.map(({observation,...h})=>h)),source.records[j].evidence);
    }
  }else{
    const source=read(join(path,'U567-omissions',fixture.code+'.json.gz'));
    assert.equal(digest(source),fixture.hash);omissions=source.items;
  }
  const items=audit(events,data.examples,omissions);
  assert.deepEqual(items.map(t=>t.at),prior.items.map(t=>t.at));
  for(const [j,t]of items.entries()){
    const base=prior.items[j];assert.equal(t.lost,base.lost);
    for(const method of roles)assert.equal(t.cases[method].last.first,base.signals[method]);
  }
  console.log(items.length,events.length);
  return {diagnostic,source:data.hash,trace,items};
}
export function main(path){
  const source=read(evidence+'U567b-follow.json.gz'),earlier=read(evidence+'U568b-uses.json.gz');
  for(const entry of [source,earlier])assert.equal(entry.summary.proof,digest(entry.records));
  const records=earlier.records.map((p,i)=>inspect(path,source.records[i],p,p.diagnostic));
  const summary={parent:earlier.summary.proof,proof:digest(records),protocol:digest(read(evidence+'U569a-protocol.json')),
    admitted:report(records.filter(t=>!t.diagnostic).flatMap(t=>t.items)),
    diagnostic:report(records.at(-1).items)};
  if(process.argv.includes('--save')){
    save(evidence+'U569b-rewrites.json',summary);save(evidence+'U569b-rewrites.json.gz',{summary,records});
  }
  for(const k of ['diagnostic','admitted'])for(const r of roles){
    const a=summary[k][r];console.log(k,r,...Object.entries(a).map(([m,q])=>m+' '+q.detected+'/'+q.false));
  }
}
if(import.meta.main)main(process.argv[2]);
