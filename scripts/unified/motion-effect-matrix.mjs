// Project all legal directions before consulting any realized outcome.
// Within a row, 0 denotes no change and 1 denotes a public level credit.
// Other labels identify equality only within the same image. No image,
// identifier, trajectory or outcome table becomes input to the pilot.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest,matchSet} from './harness.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {episodes} from './site-hypotheses-audit.mjs';
import {successes} from './admitted-games.mjs';
import {decode} from './distill-records.mjs';
import {experiment} from './motion-view-audit.mjs';
import {scan,move} from '../../src/gsa/factors/scene.mjs';
import {readOccupants} from '../../src/gsa/factors/disclosures.mjs';
import {transition,wins,identify} from '../../src/gsa/factors/processes.mjs';
import {contacts} from '../../src/gsa/factors/contact-evidence.mjs';
import {alternatives} from '../../src/gsa/factors/scope.mjs';

function label(key){
  const table=new Map([[key,0]]);
  return x=>{
    if(!table.has(x))table.set(x,table.size+1);
    return table.get(x);
  };
}
export function forecast(g,s,menu){
  const a=label(s.agents[s.turn]),z=label(identify(s));
  const at=state=>!state?[null,null]:[a(state.agents[s.turn]),z(identify(state))];
  const radius=g.areas?.get(g.tones[s.turn])??g.range;
  const {enclosed,inside,beyond,diamond}=alternatives(radius||1);
  const rules={...contacts,enclosed,inside,beyond,diamond};
  const choices={};
  for(const d of menu.filter(move)){
    const fields=Object.values(rules).map(op=>{
      const args=[];args[s.turn]=op;
      const v=transition(g,s,d,args);
      if(v&&wins(g,v))return [1,1];
      return at(v??s);
    });
    choices[d]={actor:fields.map(v=>v[0]),world:fields.map(v=>v[1])};
  }
  return {choices,names:Object.keys(rules),radius:radius||0,at};
}
export function receipt(projection,g,report,frame,w){
  const credit=report.credit;
  if(credit)return [1,1];
  if(report.lost||!frame)return [null,null];
  const grid=scan(decode(frame,w));
  if(grid.h<g.m.stride*3||grid.w<g.m.stride*3)return [null,null];
  return projection.at(readOccupants(g,grid)?.state);
}
export function collectInputs(data){
  matchSet(data.map(t=>t.source),successes);
  const prior=read(evidence+'U141-inferences.json.gz');
  const controls=read(evidence+'U394a-views.json');
  const rows=[];
  let names;
  for(const {source,trace,audit}of data){
    const fold=prior.folds.find(f=>f.test.includes(source.code));
    assert(!fold.donors.includes(source.code));assert.equal(digest(fold.models),fold.hash);
    const roles=fold.models.inferences.find(t=>t.op==='relative').roles;
    const batches=[];
    let start=0;
    for(const list of episodes(source,trace)){
      const observations=[];
      const tally=experiment(list,roles,{},undefined,(g,s,menu,i)=>{
        const p=forecast(g,s,menu);
        if(!names)names=p.names;
        assert.deepEqual(names,p.names);
        const event=list[i],log=audit.rows[start+i];
        const exposures=[{command:{action:event.d},result:log.after,frame:list[i+1]?.frame},...log.forks];
        const actions=[];
        for(const {command:{action:d},result,frame}of exposures){
          if(!move(d))continue;
          const forecast=p.choices[d];
          assert(forecast);
          const credit=result.won>log.before.won;
          const outcome=receipt(p,g,{credit,lost:result.state==='GAME_OVER'},frame,event.w);
          actions.push({d,forecast,credit,outcome});
        }
        assert.equal(actions[0].d,event.d);
        assert.equal(actions[0].credit,!!event.credit);
        observations.push({role:s.turn,radius:p.radius,actions});
      });
      start+=list.length;
      if(tally.bound)batches.push({shared:tally.shared,observations});
    }
    assert.equal(start,trace.events.length);
    const control=controls.groups.find(t=>t.code===source.code);
    assert.equal(batches.length,control.bound);
    rows.push({code:source.code,batches});
  }
  const batches=rows.flatMap(t=>t.batches),obs=batches.flatMap(t=>t.observations),actions=obs.flatMap(t=>t.actions);
  return {scope:'Admitted historical successes. Forecast table frozen before reading any outcomes. The first entry is the replayed intervention. Other entries are measurements at the same public origin and never fed to the main learner.',
    names,summary:{episodes:batches.length,frames:obs.length,actions:actions.length,readable:actions.filter(t=>t.outcome[0]!=null).length,
      credit:actions.filter(t=>t.credit).length},source:controls.inputs,rows,proof:digest(rows)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const data=collectInputs(approved());save(process.argv[2],data);
  console.log(JSON.stringify(data.summary));
}
