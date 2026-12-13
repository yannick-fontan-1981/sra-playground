import type {Application,EpisodeStep} from './coherence-transfer.ts';
import { findRelayPlan, relayControlOccupied as occupied, relayGateClosed, relayPlatformAvailable,
  type RelayModel, type RelayState, type RelayStep } from './observed-relay-plan.ts';
import { explainRoute, rejectedForecasts, type CoherenceClaim, type Dispute } from './coherence-library.ts';

type Reading = {pixels:number[];mirror:(readonly number[])[]|null};
type Role = {verifiedPush?:string;pull?:string;transpose?:{pattern:number[];reference:string}};
export type AccessInput = {
  tiles:Map<string,Reading>; mask:number[]; pitch:number; backing:number; inks:number[]; goalInk:number;
  roles:Role[]; trigger?:string; triggerProof?:string; rosterProof:string; evidence:string;
  controls:RelayModel['controls']; cargo?:number[]; support?:number[]; gateProof?:string;
};
export type Access = {
  source:string; observations:EpisodeStep[]; applications:Application[];
  glyph:number[]; frame:number; medium:number; exposed:number; covered:number;
  switches:Record<number,number>; links:Record<number,number>;
  platforms:NonNullable<RelayModel['platforms']>; pistons:Record<number,number>;
  evidence:string[]; scope:string; claims:CoherenceClaim[][];
};
const encode=(key:string)=>{const [x,y]=key.split(',').map(Number);return x!+64*y!};
const distance=(x:number,y:number)=>Math.abs(x%64-y%64)+Math.abs((x>>6)-(y>>6));
const axes=[-64,64,-1,1];
export const carries=(pixels:number[],glyph:number[],mask:number[])=>mask.every(i=>pixels[i]===glyph[i]);

// Recover the ground from repeated destination rims, independently of the
// backing under a selected actor. Never infer a new role from a hue alone.
export function interpretAccess(input:AccessInput) {
  const {tiles,mask,pitch,inks,roles,goalInk}=input;
  if(inks.length!==2||new Set(inks).size!==2||roles.length!==2||pitch<3||pitch%2===0)return;
  const swap=roles.find(r=>r.transpose)?.transpose, drag=roles.find(r=>r.pull);
  if(!!swap===!!drag||!input.gateProof||!input.rosterProof)return;
  if(!swap&&!roles.some(r=>r.verifiedPush))return;
  const glyph=swap?.pattern??input.cargo;
  const mid=Math.floor(pitch*pitch/2);
  if(!glyph||glyph.length!==pitch*pitch||!mask.includes(mid))return;
  const cells=[...tiles].map(([k,t])=>({cell:encode(k),p:t.pixels,m:t.mirror}));
  const targets=cells.filter(({p})=>p[mid]!==goalInk&&p.every((v,i)=>i===mid||v===goalInk));
  if(targets.length!==inks.length||targets[0]!.p[mid]!==targets[1]!.p[mid])return;
  const floor=targets[0]!.p[mid]!,goals=targets.map(t=>t.cell);
  const corners=[0,pitch-1,pitch*(pitch-1),pitch*pitch-1];
  const sides=[mid-pitch,mid+pitch,mid-1,mid+1];
  const controls=new Map<number,number>(), marks=new Map<number,number[]>();
  const gates:RelayModel['gates']=[], links:Record<number,number>={},pistons:Record<number,number>={};
  const platforms:Access['platforms']=[];
  const start:RelayState={actors:inks.map(()=>-1),loads:[],supports:[],reflectors:[]};
  let active=-1;
  const bank:number[]=[], water:number[]=[],arms:number[][]=[],shades=new Set<number>();
  const hidden:number[]=[],uncovered:number[]=[],frames=new Set<number>();
  for(const {cell,p,m} of cells){
    const uniform=p.every(v=>v===p[0]);
    if(uniform&&p[0]===input.backing)continue;
    if(uniform&&p[0]!==floor){water.push(cell);shades.add(p[0]!);continue}
    if(uniform||goals.includes(cell)){bank.push(cell);continue}
    if(m){arms.push(m.map(([x,y])=>x!+64*y!));start.reflectors.push(cell);bank.push(cell);continue}
    const rim=corners.map(i=>p[i]!);
    const actor=inks.findIndex(ink=>mask.filter(i=>p[i]===ink).length>=mask.length-1&&p[mid]===ink);
    const load=carries(p,glyph,mask);
    if(actor>=0||load){
      if(actor>=0){
        if(load||start.actors[actor]!==-1)return;
        start.actors[actor]=cell;
        if(mask.some(i=>p[i]!==inks[actor])){
          if(active!==-1)return;
          active=actor;
        }
      }else start.loads.push(cell);
      bank.push(cell);
      const frame=rim.find(v=>rim.filter(x=>x===v).length===3);
      if(frame!==undefined){
        const accent=rim.find(v=>v!==frame)!;
        if(controls.has(accent))return;
        frames.add(frame);controls.set(accent,cell);
      }else if(rim.every(v=>v===rim[0])&&rim[0]!==floor)hidden.push(cell);
      continue;
    }
    if(!rim.every(v=>v===rim[0]))return;
    const frame=rim[0]!,accent=p[mid]!,spokes=sides.map(i=>p[i]!);
    if(frame===floor&&spokes.every(v=>v===spokes[0])){
      if(controls.has(accent)||accent===floor)return;
      frames.add(spokes[0]!);controls.set(accent,cell);uncovered.push(cell);bank.push(cell);
    }else if(spokes.every(v=>v===spokes[0])&&accent!==frame){
      frames.add(frame);marks.set(cell,p);
    }else{
      const ink=spokes.find(v=>spokes.filter(a=>v===a).length===3);
      if(ink===undefined||!(spokes.includes(accent)||spokes.includes(frame)))return;
      const axis=axes[spokes.findIndex(a=>a!==ink)];
      if(!axis||ink===floor||ink===frame)return;
      frames.add(frame);links[cell]=ink;pistons[cell]=-axis;bank.push(cell);
    }
  }
  if(active<0||start.actors.includes(-1)||!start.loads.length||frames.size!==1||shades.size!==1
    ||uncovered.length<1||!marks.size||!Object.keys(links).length||arms.length!==(swap?1:0))return;
  const frame=[...frames][0]!,medium=[...shades][0]!;
  for(const [cell,p] of marks){
    const control=controls.get(p[mid]!);
    if(control===undefined||!sides.every(i=>p[i]===medium))return;
    platforms.push({cell,control,activeWhenPressed:true});water.push(cell);
  }
  const independent=[...new Set(platforms.map(p=>p.control))];
  if(independent.length!==1)return;
  const exposed=independent[0]!;
  const unmatched=[...controls].filter(([ink,c])=>c!==exposed&&!Object.values(links).includes(ink));
  const candidates=hidden.filter(c=>axes.some(a=>c+a===exposed||bank.includes(c+a)&&
    (Math.abs(a)===1?c>>6===exposed>>6:c%64===exposed%64)&&distance(c+a,exposed)<distance(c,exposed)));
  if(unmatched.length!==1||candidates.length!==1)return;
  const covered=candidates[0]!;
  const axis=axes.find(d=>distance(covered+d,exposed)<distance(covered,exposed));
  if(!axis||distance(covered,exposed)<2||(covered%64!==exposed%64&&covered>>6!==exposed>>6))return;
  for(let x=covered+axis;x!==exposed;x+=axis)if(!bank.includes(x))return;
  links[covered]=unmatched[0]![0];pistons[covered]=axis;
  for(const [k,accent] of Object.entries(links)){
    const control=controls.get(accent), cell=Number(k);
    if(control===undefined||!Number.isInteger(control))return;
    const observed=cells.find(t=>t.cell===cell)!.p;
    if(cell!==covered&&(observed[mid]===floor)!==occupied(start,control))return;
    gates.push({cell,control,closedWhenPressed:false});
  }
  if(new Set(gates.map(g=>g.control)).size!==gates.length||!occupied(start,controls.get(links[covered]!)!))return;
  const switches=Object.fromEntries([...controls].map(([ink,c])=>[c,ink]));
  const evidence=[input.rosterProof,input.gateProof,input.evidence,...roles.flatMap(r=>[r.transpose?.reference,r.pull,r.verifiedPush]).filter((v):v is string=>!!v)];
  if(swap){
    if(!input.trigger||!input.triggerProof)return;
    evidence.push(input.triggerProof);
  }
  const model:RelayModel={floor:new Set(bank),water:new Set(water),goals,gates,plate:null,arms,
    platforms,observedPistons:pistons,actorPiston:!!drag,observedLoadSupport:!!swap,
    trigger:swap?input.trigger!:'',nearestReflection:true,allowIntermediatePeerPush:true,activeActor:active,
    controls:input.controls,capacity:roles.map(r=>r.transpose||r.pull?0:start.loads.length),
    ...(drag?{pull:roles.map(r=>!!r.pull)}:{exchanges:roles.map(r=>r.transpose?{actor:swap!.reference,cargo:swap!.reference}:undefined)})};
  const scope=JSON.stringify([bank,water,goals,gates,platforms,arms,inks,glyph,input.controls,model.trigger,model.pull,pistons,model.capacity,frame,medium,switches]);
  const access:Access={source:input.evidence,observations:[],applications:[],glyph,frame,medium,exposed,covered,switches,links,platforms,pistons,evidence,scope,claims:[]};
  return {model,access,start,floor,bank,water,arms};
}

export async function composeAccess(input:AccessInput, remaining:number, disputes:Dispute[], schedule:{yieldControl:()=>Promise<void>;signal?:AbortSignal}) {
  const scene=interpretAccess(input);
  if(!scene)return;
  const {model:m,access,start}=scene;
  m.refutedTransitions=rejectedForecasts(access.scope,disputes);
  const axis=access.pistons[access.covered]!;
  const approaching=new Set<number>();
  for(let i=access.covered+axis;;i+=axis){approaching.add(i);if(i===access.exposed)break}
  const opposite=m.gates.find(g=>g.cell===access.covered)!.control!;
  const initialIsland=new Set([opposite]);
  for(const x of initialIsland)for(const d of axes)if(m.floor.has(x+d))initialIsland.add(x+d);
  const waiting=start.actors.findIndex(p=>initialIsland.has(p));
  const rank=(s:RelayState)=>{
    const travel=s.actors.reduce((a,p)=>a+Math.min(...m.goals.map(q=>distance(p,q))),0);
    if(m.exchanges)return travel*3.5+Math.min(...s.loads.map(l=>distance(l,access.exposed)),5)*4;
    const here=s.actors[waiting]!;
    const isolated=initialIsland.has(here)||access.platforms.some(p=>p.cell===here);
    return travel*2+(isolated?s.loads.filter(l=>!approaching.has(l)).length*15+30:0);
  };
  const line=await findRelayPlan(m,start,{...schedule,singleStep:true,maxNodes:65000,
    objective:{accept:s=>m.goals.every(c=>s.actors.includes(c)),rank}});
  if(!line?.length)return;
  const claims=explainRoute(m,access,line);
  if(!claims)return;
  let selected=m.activeActor,count=line.length;
  for(const t of line){if(t.actor!==selected)count++;selected=t.actor}
  if(count>remaining)return;
  access.claims=claims;
  return {...scene,line};
}
