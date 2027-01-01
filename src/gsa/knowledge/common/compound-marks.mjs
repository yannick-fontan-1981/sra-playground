// If no signal is visible on bare ground, remove the predictable
// portion of a familiar object and look for a residual relationship.
// Keep coordinates in the original public view.
import {skeleton} from '../../factors/grounds.mjs';
import {terrain} from '../../factors/terrain.mjs';
import {indexWorld} from '../../factors/processes.mjs';
import {RoleDynamics} from '../../factors/role-dynamics.mjs';
import {directAccount} from '../atlas/direct.mjs';
import {describe} from './reachable.mjs';

const band=(a,ink)=>a.length>0&&a.every(t=>t===ink);
export function residual(frame,meter,options={}){
  const {floor,dock,unclaimed,options:materials}=frame;
  if(frame.signal!=null||!materials.length)return;
  const {ink,pieces}=materials[0];
  const backgrounds=new Map();
  for(const t of unclaimed){
    if(pieces.includes(t)||t.corner===floor||t.corner===ink||t.corner===dock.hue)continue;
    if(!band(t.ends,ink)||!pieces.some(q=>q.center===t.center))continue;
    const origin=t.corner;
    const residue=t.vertices.filter(v=>v!==origin);
    if(!backgrounds.has(origin))backgrounds.set(origin,[]);
    backgrounds.get(origin).push({site:t.i,residue});
  }
  if(!backgrounds.size||backgrounds.size>16)return;
  const choices=Array.from(backgrounds,([signal,items])=>{
    const keys=[...new Set(items.flatMap(t=>t.residue))];
    const peers=unclaimed.filter(t=>!items.some(e=>e.site===t.i)&&band(t.vertices,signal));
    const matches=keys.filter(k=>peers.some(t=>t.ends.filter(v=>v===k).length>t.ends.length/2));
    return {signal,items,keys,matches,peers:peers.map(t=>t.i)};
  });
  const roles=choices.map(t=>[
    Number(t.peers.length>0),Number(t.items.every(x=>x.residue.length===1)),
    Number(t.keys.length>0&&t.matches.length===t.keys.length)
  ]);
  const signs=options.noBinding?[1,-1,-1]:[1,1,1];
  const found=meter.ask('binding.compatible',{'binding.roles':roles,
    'binding.signs':signs,'binding.unknown':-1},'covered-signal').value;
  if(found?.length!==1)return;
  return {ink,...choices[found[0]]};
}

export function compound(x,menu,cost,options){
  const g=x.m.g,{frame}=g;
  if(g.signal!=null||!frame?.options?.length||cost.available<8)return;
  if(!cost.assess(0,frame.unclaimed.length**2))return;
  const binding=residual(frame,{ask(...args){
    if(!cost.assess(1))return {};
    return (cost.q??directAccount({limit:32})).ask(...args);
  }},options);
  if(!binding||!cost.assess(1,6*g.count))return;
  const spec=skeleton(frame.view,undefined,menu,{signal:binding.signal,cargo:binding.ink});
  if(!spec)return;
  const graph=indexWorld(terrain(spec));
  if(graph.count!==g.count||graph.w!==g.w||graph.sites.length!==g.sites.length||
    g.sites.some((p,i)=>graph.sites[i]!==p)||g.base.agents.length!==graph.base.agents.length||
    g.base.agents.some((p,i)=>graph.base.agents[i]!==p)||
    !g.base.crates.every(p=>graph.base.crates.includes(p)))return;
  const m=new RoleDynamics(graph,{separate:true,calibrate:true});
  const report=describe(m);
  if(!report||!binding.items.every(t=>m.state.crates.includes(t.site)))return;
  const pairs=report.pool.conditions.filter(c=>binding.items.some(t=>c.plates.includes(t.site))&&c.gates.length);
  if(!pairs.length)return;
  x.compound={...binding,pairs,adopted:!options.observeCompound};
  if(options.observeCompound)return;
  m.surface={...x.m.surface,superposition:true};
  x.m=m;
  x.report=report;
}