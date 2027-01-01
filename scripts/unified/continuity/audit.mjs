// C-only independent adjudicator. It enumerates the coarse action
// classes after play; it is absent from the worker's dependency closure.
import assert from 'node:assert/strict';
import {scene} from './arena.mjs';
import {stamp} from './pipe.mjs';
import {task,laws,domains} from './signals.mjs';
import {by,sum,score,max} from './review.mjs';

const equal=(p,q)=>p?.[0]===q?.[0]&&p?.[1]===q?.[1];
const polar=e=>e.face?1:0;
export function reference(e){
  const world=task(e);
  const front=scene(e,e.view);
  const hidden=e.occluded;
  const mask=e.repeated?e.active[0]:e.active[0]^e.active[1];
  const target=1^(mask^polar(e)^Number(e.law==='inverted'));
  const opportunities=[];
  const off=e.repeated&&hidden===0&&e.active[1]===1;
  const wanted=1^(hidden^polar(e)^Number(e.law==='opposite'));
  if(e.limit>1){
    if(e.law==='free')opportunities.push(0,1);
    else if(e.law!=='forbidden'&&!off)opportunities.push(wanted);
  }
  assert.equal(world.target,target);
  const after={...world.input,remaining:e.limit-1,frame:world.frame};
  return {prefix:stamp(world.input),after:stamp(after),target,possible:e.law!=='inert',
    methods:opportunities,dot:world.point,boxes:front.boxes,informative:!e.repeated||hidden===0};
}

export function evaluateLedger(entries,ref,record){
  assert.equal(entries.length,record.rows.length);
  const all=[],first=new Map(),final=new Map();
  for(const [i,entry]of entries.entries()){
    const row=record.rows[i],r=ref[i];
    const left={search:60000,walks:8,edges:300000,investigations:3,probes:11,tests:12288};
    let give=false,stop=false;
    assert(row.history.length>0&&row.history.length<=entry.limit);
    for(const [j,s]of row.history.entries()){
      assert(!stop);
      all.push(s);
      const c=s.command;
      assert.equal(s.source,j===0?r.prefix:r.after);
      if(!record.options.learn){
        const prior=j?final:first;
        const key=j?[r.prefix,row.history[0].method,r.after].join('/'):r.prefix;
        if(prior.has(key))assert.deepEqual(prior.get(key),c);
        else prior.set(key,c);
      }
      assert(Number.isInteger(s.branches)&&s.pre<=s.branches&&s.branches<=32);
      assert.deepEqual(Object.keys(s.spent),Object.keys(left));
      for(const k of Object.keys(left)){
        assert(s.before[k]>=0&&Number.isInteger(s.spent[k])&&s.spent[k]>=s.before[k]);
        left[k]-=s.spent[k];assert(left[k]>=0);
      }
      const method=c&&j===0&&entry.limit>1?
        c.d===5?1:equal(c.p,r.dot)?0:null:null;
      assert.equal(s.spent.probes,Number(method!=null));
      assert.equal(s.spent.investigations,s.spent.probes);
      if(method!=null){
        assert.equal(s.method,method);
        stop=!r.methods.includes(method);
        assert.equal(s.disposition,stop?'expired':'retrieved');
      }else{
        stop=true;
        if(c){
          assert.equal(c.d,6);
          const hit=r.boxes.findIndex(a=>a.some(t=>equal(t,c.p)));
          assert(hit>=0&&s.address===hit);
          give=r.possible&&r.target===hit;
        }
      }
    }
    assert(stop);
    assert.equal(row.credit,give);
  }
  assert.equal(all.length,record.times.length);
  const cuts=all.filter(h=>h.cuts||h.complexity?.cuts?.length).length;
  const bill=k=>sum(all.map(t=>t[k]??0));
  return {consultations:all.length,formed:sum(all.map(t=>t.complexity?.formed??0)),
    peak:max(all.map(t=>t.complexity?.peak??0)),fits:bill('fit'),asked:bill('asked'),
    readings:all.filter(t=>t.method!=null).length,cuts,
    refused:all.filter(t=>!t.command).length,
    methods:all.filter(t=>t.path?.length).length,feasible:bill('compatible'),
    updates:all.filter(t=>t.change==='revised').length,
    branches:max(all.map(t=>t.branches)),
    iterations:sum(all.map(t=>t.complexity?.comparisons??0)),
    preparatory:sum(all.map(t=>t.before.edges)),total:sum(all.map(t=>t.spent.edges)),
    tests:sum(all.map(t=>t.spent.tests)),dropped:all.filter(t=>t.change==='unrevised').length,
    hits:all.filter(t=>t.hit).length,
    discrepancies:all.filter(t=>t.method!=null&&t.read!==(t.disposition==='retrieved')).length};
}
function choose(rows){
  const n=rows.filter(t=>t.possible&&t.target===1).length;
  return Math.max(n,rows.filter(t=>t.possible&&t.target===0).length);
}
export function bound(refs,idx){
  const groups=Map.groupBy(idx.map(i=>refs[i]),s=>s.prefix);
  let immediate=0,publicLimit=0,physical=0;
  for(const g of groups.values()){
    const after=[0,1].map(i=>{
      const bins=Map.groupBy(g.filter(t=>t.methods.includes(i)),t=>t.after);
      return sum([...bins.values()].map(choose));
    });
    physical+=g.filter(t=>t.possible).length;
    const best=choose(g);
    immediate+=best;
    publicLimit+=Math.max(best,...after);
  }
  return {n:idx.length,groups:groups.size,physical,immediate,publicLimit};
}
export function segments(entries){
  const hold=e=>!['motion','refusal'].includes(e.kind);
  const main=e=>e.law==='familiar';
  const g={all:entries.map((_,i)=>i),transfer:by(entries,e=>hold(e)&&main(e)),
    sources:by(entries,e=>!hold(e)&&main(e)),
    different:by(entries,e=>!hold(e)&&main(e)&&e.face!==(e.kind==='refusal')),
    useful:by(entries,e=>hold(e)&&main(e)&&(!e.repeated||!e.occluded)),
    decorative:by(entries,e=>hold(e)&&main(e)&&e.repeated&&e.occluded===1),
    dangerous:by(entries,e=>hold(e)&&main(e)&&e.repeated&&e.occluded===0&&e.active[1]===1)};
  for(const name of laws){
    g[name]=by(entries,e=>e.law===name);
    g['transfer/'+name]=by(entries,e=>hold(e)&&e.law===name);
  }
  for(const name of domains)for(const face of [false,true])
    g[name+Number(face)]=by(entries,e=>e.kind===name&&e.face===face&&main(e));
  return g;
}

const command=t=>stamp(t.history.map(v=>v.command));
export function outcomes(entries,refs,rows,idx,base){
  const subset=idx.map(i=>rows[i]);
  const structures=Map.groupBy(idx,i=>{
    const {view,...rest}=entries[i];return stamp(rest);
  });
  const pairs=[...structures.values()].map(list=>{
    assert(list.length===2);
    return score(list.map(i=>rows[i]));
  });
  const result={n:idx.length,won:score(subset),pairs:pairs.length,
    stable:pairs.filter(n=>n===2).length,split:pairs.filter(n=>n===1).length,
    gestures:0,requested:0,needed:0,unnecessary:0,approached:0,wait:0,touch:0,
    read:0,lostTrial:0,used:0,decisions:0,received:0,
    added:0,lost:0,changed:0};
  for(const i of idx){
    const row=rows[i],s=row.history[0],r=refs[i],q=base[i];
    result.gestures+=row.history.filter(t=>t.command).length;
    result.requested+=Number(!!s.need);
    result.needed+=Number(r.informative);
    if(s.method!=null){
      result.approached++;
      if(s.method===1)result.wait++;
      else result.touch++;
      if(!r.informative)result.unnecessary++;
      if(s.disposition==='retrieved'){
        result.read++;
        result.used+=Number(row.history[1]?.address!==s.best);
        result.received+=Number(row.credit);
      }else result.lostTrial++;
    }
    if(!!s.need!==!!q.history[0].need)result.decisions++;
    if(command(row)!==command(q)){result.changed++;result.first??=i}
    if(row.credit&&!q.credit){result.added++;result.firstGain??=i}
    if(!row.credit&&q.credit){result.lost++;result.firstLoss??=i}
  }
  return result;
}
export function interaction(readers,index){
  const ordered=['plain','method','value','model'];
  const patterns={};
  const values=ordered.map(k=>score(index.map(i=>readers[k][i])));
  for(const i of index){
    const p=ordered.map(k=>+readers[k][i].credit).join('');
    patterns[p]=(patterns[p]??0)+1;
  }
  return {values,interaction:values[3]-values[1]-values[2]+values[0],patterns};
}
