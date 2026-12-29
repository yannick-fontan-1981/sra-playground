// A click, an approach and an activation can address the same
// visible relation. The physical address is used locally and does
// not belong to any transferred predicate.
import {move,at,unit,locus,contains,grain,taxicab} from './scene.mjs';
import {features,describe,encode} from './induction.mjs';
import {hypotheses,aftermath,anticipate,applyRoles} from './functional-roles.mjs';

export const surroundings=['present','bounded','onInk','centred','hollow','edge',
  'majority','single','couple','embedded','inside','linked','contact','frame','repeated',
  'side','opposite','cross','uniform','corner','split','junction','distinct','similar',
  'unique','exceptions','near','larger','smaller','envelope'];
export const situations=[...Object.keys(hypotheses),'inferred','authority','sameBody',
  'sameInk','sameKind','family','sharedSize','aligned','neighbors','past','samePoint','sameType',
  'repeated','tested','modified','resisted'];
if(Math.max(situations.length,surroundings.length)>30)throw Error('Predicate overflow');
export const fields={site:features,local:surroundings,context:situations};
const same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
export function destination(s,command,window){
  if(command.p)return {p:command.p,target:locus(s,command.p),input:'address'};
  if(move(command.d)){
    const translated=anticipate(s,window,command.d);
    if(translated)return {...translated,input:'approach'};
  }
  if(command.d===5&&window?.actor)return {p:window.actor.p,target:window.actor,input:'activate'};
}
function relative(s,p,t,raw){
  const mark=t??raw;
  const pigment=s.rows[p[1]]?.[p[0]];
  const rate=grain(s);
  const neighbors=unit.slice(1).map(u=>at(p,u,rate)).map(([x,y])=>s.rows[y]?.[x]);
  const equal=neighbors.map(k=>k===pigment);
  const n=equal.filter(Boolean).length;
  const opposed=equal[0]&&equal[1]||equal[2]&&equal[3];
  const group=mark&&s.inks.get(mark.color);
  const small=mark?.bounded&&mark.area*2<=mark.a*mark.b;
  const other=t?.largeNeighbors?.filter(k=>k.bounded)??[];
  return encode({present:!!mark,bounded:t?.bounded,onInk:t&&t===raw,
    centred:same(p,t?.p),hollow:small&&mark!==raw,edge:neighbors.includes(undefined),
    majority:mark&&mark.area*2>s.h*s.w,single:group?.length===1,couple:group?.length===2,
    embedded:!!t?.container,inside:!!t?.encloses?.length,linked:t?.neighbors.size>1,
    contact:t?.neighbors.size===2,frame:t&&t!==raw&&contains(t.bbox,p),repeated:t?.copies>1,
    side:n>0,opposite:opposed,cross:n>2,uniform:n===4,corner:n===2&&!opposed,split:n===2,
    junction:n===3,distinct:t?.repeats>t?.copies,similar:t?.comparable>t?.repeats,
    unique:t?.comparable===1,exceptions:new Set(neighbors).size>2,
    near:t&&t.margin<t.scale,larger:!!other.length,smaller:!!t?.smallNeighbors?.length,
    envelope:t?.container?.bounded},surroundings);
}
export class Encounters{
  constructor(){this.reset()}
  reset(){this.window=this.last=undefined;this.memory=new Map()}
  propose(s,c){
    const address=destination(s,c,this.window);
    if(!address)return;
    const {p,target:t,input}=address;
    const actor=this.window?.actor,raw=s.label(p),prior=this.last;
    const anchor=t??raw,datum=anchor&&this.memory.get(anchor.kind);
    const roles={};
    if(t)applyRoles(this.window,t,(_f,_cue,_role,name)=>{roles[name]=true});
    const previous=prior?.object,centre=anchor?.p;
    const context=encode({...roles,inferred:!!actor,authority:this.window?.authority,sameBody:t&&actor===t,
      sameInk:actor&&anchor?.color===actor.color,sameKind:actor&&anchor?.kind===actor.kind,
      family:actor&&anchor?.shape===actor.shape,sharedSize:actor&&actor.a===anchor?.a&&actor.b===anchor?.b,
      aligned:actor&&centre&&(centre[0]===actor.p[0]||centre[1]===actor.p[1]),
      neighbors:actor&&anchor&&taxicab(centre,actor.p)<=Math.max(actor.scale,anchor.scale),
      past:!!prior,samePoint:same(prior?.p,p),sameType:previous&&anchor?.kind===previous.kind,
      repeated:previous&&anchor?.shape===previous.shape,tested:!!datum,modified:datum?.local,resisted:datum&&!datum.local
    },situations);
    return {input,p,object:anchor,site:t?.bounded?describe(t):null,local:relative(s,p,t,raw),context};
  }
  learn(s,n,c,reading,change){
    if(!n||s.h!==n.h||s.w!==n.w){this.reset();return}
    if(reading?.object&&change?.local!=null)this.memory.set(reading.object.kind,{local:change.local});
    this.last=reading;
    this.window=aftermath(s,n,c,this.window);
  }
}
export function response(s,reading,rows){
  if(!rows||!reading||s.h!==rows.length||s.w!==rows[0]?.length)return {};
  const {p:[x,y],object:t}=reading;
  if(s.rows[y]?.[x]==null)return {};
  const local=s.rows[y][x]!==rows[y][x];
  let inside=false,remote=false;
  const box=t?.bounded?t.bbox:[x,y,x,y];
  for(let j=0;j<s.h;j++)for(let i=0;i<s.w;i++)if(s.rows[j][i]!==rows[j][i]){
    if(i>=box[0]&&i<=box[2]&&j>=box[1]&&j<=box[3])inside=true;
    else remote=true;
    if(inside&&remote)return {local,inside,remote};
  }
  return {local,inside,remote};
}
