// Test-only adapter. Propose before arbitration. Never edit tickets or game state.
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import { readHandleScene,handlePoint } from '../../../../src/sic/handle-observations.ts';
import { readContours } from '../../../../src/sic/contour-geometry.ts';
import { accessScene } from '../../../../src/sic/handle-access.ts';
import { loadHandlePolicy } from '../../../../src/logos-engine/v6-handle.ts';
import { laboratory,decide,observe } from './policy.mjs';

const threshold=Number(process.env.GSA_AFTER);
const log=data=>appendFileSync(process.argv[4]+'.gsa',JSON.stringify(data)+'\n');
const cell=n=>[n%64,n>>6].join();
const policy=await loadHandlePolicy();
function board(o,rows,api,known){
  const ref=o.observation_ref;
  const shape=known?.shape??api.spotSelectableRoster(o,rows,true)??api.spotSelectableRoster(o,rows,false);
  const scene=shape&&api.decode(rows,shape,api.fresh(o.level_epoch));
  if(scene){
    const boxes=[],walk=new Set();
    for(const [c,t] of scene.tiles){
      if(t.object)boxes.push(c);
      if(t.passable||t.object)walk.add(c);
    }
    return {...scene,shape,boxes,walk,point:a=>api.address(a.cell,shape)};
  }
  if(known?.shape)return;
  const s=readHandleScene(rows,ref,policy,known?.grid,known?.marks)??accessScene(rows,ref,policy)?.scene??readContours(rows);
  if(!s)return;
  const actors=s.actors.map(a=>({cell:cell(a.at),ink:a.ink,marker:null,at:a.at}));
  const active=actors.find(a=>a.at===s.active);
  if(!active)return;
  const boxes=s.bodies.map(b=>cell(b.at)),goals=s.goals.map(g=>cell(g.at));
  const walk=new Set([...s.floor.map(cell),...boxes,...goals]);
  return {actors,active,goals,boxes,walk,cargo:true,grid:s.grid,marks:s.goals,tiles:new Map(),plates:[],destinationGroups:[],
    point:a=>{const [x,y]=handlePoint(s.grid,a.at);return {action_ref:'ACTION6',data:{x,y}}}};
}
let test;
globalThis.gsaExperiment=(family,api)=>{
  const {propose,before,after,record}=family;
  family.propose=async function(o,rows,...rest){
    const fallback=()=>propose.call(this,o,rows,...rest);
    if(o.levels_completed<threshold)return fallback();
    if(!test||test.level!==o.levels_completed)test={level:o.levels_completed,lab:laboratory()};
    const {lab}=test;
    if(test.done)return fallback();
    const sc=board(o,rows,api,test.known);
    const stop=reason=>{
      test.done=true;
      log({level:o.levels_completed+1,reason,count:lab.count,ref:o.observation_ref});
      return fallback();
    };
    if(!sc)return stop('unreadable');
    test.known??={shape:sc.shape,grid:sc.grid,marks:sc.marks,goals:sc.goals,epoch:o.level_epoch};
    if(test.known.epoch!==o.level_epoch||lab.count>=64)return stop('end-of-window');
    sc.goals=test.known.goals;
    if(!sc.goals.length)return stop('no-target');
    for(const c of [...sc.goals,...sc.actors.map(a=>a.cell)])sc.walk.add(c);
    const ids=o.available_action_refs.filter(id=>/^ACTION[1-4]$/.test(id));
    const d=decide(sc,ids,lab);
    if(!d)return stop('no-route');
    if(lab.visits.get(d.key)>=4||!o.available_action_refs.includes(d.id))return stop('guard');
    const action=d.select?sc.point(d.select):api.command(d.id);
    if(family.state().rejectedGameOverChoices?.includes(api.materialChoice(o,action)))return stop('known-loss');
    const evidence=[o.observation_ref,...d.evidence];
    const step={from:sc.active.cell,actor:sc.active.ink,action,...(d.to?{to:d.to}:{})};
    if(d.select){
      step.select=d.select.ink;
      step.point_binding=await api.ObservedInputDomain.makeLocusWitness(o,rows,[action.data.x,action.data.y],{reason:d.kind,evidence});
    }
    const offer={kind:d.kind,steps:[step],ink:sc.active.ink,score:220,evidence,
      ...(sc.cargo?{cargoDestinations:sc.goals}:{destinations:sc.goals})};
    const h=api.fresh(o.level_epoch);
    h.shape=sc.shape;
    const p=api.proposed(o,offer,[step],evidence,h,sc);
    p.gsa=d;
    return p;
  };
  family.before=function(p,i,packet,o){
    if(!p.gsa)return before.apply(this,arguments);
    const admitted=i===0&&o.level_epoch===p.binding.level_epoch&&o.observation_ref===p.binding.observation_ref
      &&p.routeStartFrame===o.frame_hash&&o.available_action_refs.includes(p.gsa.id);
    return {admitted,reason:admitted?'gsa_bound_observation':'gsa_stale'};
  };
  family.after=function(p,i,b,a,first,second){
    if(!p.gsa)return after.apply(this,arguments);
    const boundary=b.levels_completed!==a.levels_completed||b.level_epoch!==a.level_epoch;
    const prior=board(b,first,api,test.known),next=boundary?null:board(a,second,api,test.known);
    const matched=observe(test.lab,p.gsa,prior,next,a.observation_ref);
    log({level:b.levels_completed+1,ref:b.observation_ref,after:a.observation_ref,id:p.gsa.id,kind:p.gsa.kind,
      predicted:p.gsa.to??p.gsa.select?.cell,actual:next?.active.cell,matched,boundary,evidence:p.gsa.evidence});
    return {matched,seal_prefix:true,reason:boundary?'official_boundary':'gsa_review'};
  };
  family.record=function(b,a,action,first,second,p){
    return p?.gsa?{events:[]}:record.apply(this,arguments);
  };
  return family;
};
registerHooks({load(url,ctx,next){
  const result=next(url,ctx);
  if(url.endsWith('/sic/observed-actor-composition.ts')){
    const source=String(result.source),anchor='  return family;';
    if(source.split(anchor).length!==2)throw Error('Native adapter changed');
    result.source=source.replace(anchor,'  return globalThis.gsaExperiment(family,{spotSelectableRoster,decode,fresh,address,command,materialChoice,ObservedInputDomain,proposed});');
  }
  return result;
}});
