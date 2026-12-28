import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,digest,evidence,game} from './harness.mjs';
import {inspect} from './panel.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {geometry} from './success-orders.mjs';
import {forecasts,outcome} from './graduate-contributions.mjs';
import {Contributions,satisfied} from '../../src/gsa/factors/superposition.mjs';
const data=evidence+'U213n-';
const claim=t=>t?.modeling?.question?.inference;
const same=(a,b)=>digest(a)===digest(b);

// Challenge the forecasts already issued by the autonomous pilot.
// Confirm every recognition, including idle selectors and every indirect
// probe against the same prefix. Outcomes of forks never train the agent.
export async function replayChannels(r,decisions){
  const h=dispatcher(r.seed),b=bench(h,r),rows=[];
  const learner=new Contributions({channelTests:true});
  try{
    let state=await b.prefix(0),opening=true,left;
    for(const [i,step] of r.steps.entries()){
      const q=claim(decisions[i]),level=step.level;
      if(opening){learner.boundary();left=game.get(r.code).budgets[level-1]}
      const view=geometry(decisions[i].modeling.question,state),physical=view.act;
      const base=b.expected(i),scene=view.scene(state),menu=view.menu(state.availableActionIds);
      assert.equal(signature(state),base);
      const v=learner.propose(scene,menu,left);
      const g=learner.model;
      assert(same(v.proof.channels,q.channels));
      const choices=forecasts(learner,q.relation,menu);
      assert.equal(choices.length,q.channels.length);
      assert.equal(physical(v.command).action,step.action);
      assert.deepEqual(physical(v.command).point,step.point);
      const fork=async commands=>{
        assert.equal(signature(state),base);
        let after=state;
        const path=[];
        for(const c of commands){
          if(after.state!=='NOT_FINISHED'||after.levelsCompleted>=level)break;
          assert(after.availableActionIds.includes(physical(c).action));
          after=await b.call(physical(c));
          const credit=after.levelsCompleted>=level;
          const seen=credit?'credit':g.read(view.scene(after));
          path.push({command:c,signature:signature(after),credit,seen});
        }
        const back=await b.restore(i,after,after.levelsCompleted>=level,opening);
        state=back.state;
        assert.equal(signature(state),base);
        return {method:back.restoration,path,after};
      };
      const trials=[];
      for(const channel of q.channels){
        const baseline=choices.find(t=>same(t.command,channel.command));
        assert(baseline);
        const {method,after}=await fork([channel.command]);
        const actual=outcome(g,baseline,after,after.levelsCompleted>=level,view.scene);
        const record={command:channel.command,method,seen:actual.actual,verdict:actual.verdict,after:actual.signature};
        if(channel.probe?.status==='separated'){
          const suffix=channel.probe.commands;
          const a=await fork(suffix),b=await fork([channel.command,...suffix]);
          record.probe={left:a.path,right:b.path,restore:[a.method,b.method]};
        }
        trials.push(record);
      }
      rows.push({i,base,trials});
      state=await b.advance(i);
      const credit=state.levelsCompleted>=level;
      learner.observe(scene,credit?undefined:view.scene(state),v.command,credit,v);
      opening=credit;left--;
    }
    assert.equal(state.state,'WIN');
    return {code:r.code,audit:r.audit,costs:b.costs,rows};
  }finally{h.close()}
}
if(import.meta.main&&process.argv[2]==='--replay'){
  const dir=join(process.argv[3],'native','counted-factoredallchannels');
  const packet=read(join(dir,'ONDE.json.gz'));
  const p=inspect(packet,read(join(dir,'panel.json.gz')).manifest);
  const result=await replayChannels(p,packet.receipt.unified.decisions);
  console.log(result.costs,result.rows.length,result.rows.flatMap(t=>t.trials).filter(t=>t.probe).length);
  save(data+'repairs.json.gz',result);
}

function confirmProbe(q,channel,test){
  const probe=channel.probe;
  assert.equal(probe.status,'separated');
  const a=test.probe.left,b=test.probe.right;
  assert.deepEqual(a.map(t=>t.command),probe.commands);
  assert.deepEqual(b.map(t=>t.command),[channel.command,...probe.commands]);
  assert.equal(test.after,b[0].signature);
  const verify=(obs,expected)=>{
    if(obs.credit)return satisfied(q.target,expected);
    return !!obs.seen&&!satisfied(q.target,expected)&&same(obs.seen.measures,expected);
  };
  const split=verify(a.at(-1),probe.left)&&verify(b.at(-1),probe.right)&&
    !same(a.at(-1).seen?.measures??a.at(-1).seen,b.at(-1).seen?.measures??b.at(-1).seen);
  assert(a.slice(0,-1).every((t,i)=>t.seen&&b[i+1].seen&&!t.credit&&!b[i+1].credit&&
    same(t.seen.measures,b[i+1].seen.measures)));
  return split;
}
export function channelEvidence(){
  const p=read(data+'paired.json.gz'),summary=read(data+'paired.json'),actual=read(data+'repairs.json.gz');
  assert.equal(digest(p),summary.chain);
  const views=p.map(t=>{
    assert.equal(t.row.hash,t.proof.hash);
    assert.equal(t.row.audit,digest(t.decisions));
    const all=t.decisions.flatMap(d=>claim(d)?.channels??[]);
    const probes=all.filter(x=>x.probe?.status==='separated');
    return {view:t.row.view,active:t.row.policy===summary.policies[1],
      covered:all.length,probes:probes.length,finished:t.row.levels===t.proof.won};
  });
  const held=p.find(t=>t.row.view==='native'&&t.row.audit===actual.audit&&t.row.code===actual.code);
  assert(held&&actual.rows.length===held.decisions.length);
  let trials=0,matched=0,probes=0,splits=0,latent=0,credit=0,idle=0,select=0,individual=0,decline=0;
  for(const [i,x] of actual.rows.entries()){
    assert.equal(i,x.i);
    assert.equal(x.base,i?held.row.steps[i-1].after:held.row.opening);
    const q=claim(held.decisions[i]),initial=[...q.values,q.selected];
    assert.equal(q.channels.length,x.trials.length);
    const observed=new Set();
    for(const [j,t] of x.trials.entries()){
      const c=q.channels[j];
      assert.deepEqual(c.command,t.command);
      assert(!observed.has(digest(c.command)));
      observed.add(digest(c.command));
      const forecast=c.terminal?'credit':{values:c.values.slice(0,-1),selected:c.values.at(-1),measures:c.projection};
      const right=t.verdict==='match'&&same(t.seen,forecast);
      trials++;if(right)matched++;
      if(!right)continue;
      const changed=initial.flatMap((v,k)=>v===c.values[k]?[]:[k]);
      assert.deepEqual(changed,c.changed);
      assert.deepEqual(initial.flatMap((v,k)=>v!==c.values[k]?[]:[k]),c.fixed);
      assert.deepEqual(c.gains,q.target.map((v,k)=>v==null?null:
        Math.abs(v-q.observed[k])-Math.abs(v-c.projection[k])));
      if(c.gains.some(t=>t<0))decline++;
      if(!changed.length)idle++;
      else if(changed.includes(q.values.length))select++;
      else if(changed.length===1&&changed[0]===q.selected)individual++;
      if(c.probe){
        assert(same(q.observed,c.projection)&&changed.length);
        probes++;
        if(confirmProbe(q,c,t)){
          splits++;
          if(changed.some(k=>k<q.values.length))latent++;
          if(t.probe.left.at(-1).credit||t.probe.right.at(-1).credit)credit++;
        }
      }
    }
  }
  return {chain:summary.chain,views,proof:digest(actual),costs:actual.costs,decisions:actual.rows.length,
    trials,matched,idle,individual,select,decline,probes,splits,latent,credit};
}
