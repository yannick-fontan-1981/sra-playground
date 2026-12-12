import type {createImpactReading} from './impact-reading.ts';
import type {InventoryAccessFacts} from './choice-inventory-access-rationale.ts';
import type {Reading} from './return-evidence.ts';
import {at,ensure,ink,key,name,natural,prose,type Point} from './intent-language.ts';

type Row=Parameters<ReturnType<typeof createImpactReading>>[0];
type Position={at:number;energy:number;held:number|null|(number|null)[];objects:number[];opened:number;charged:boolean};
type Facts=InventoryAccessFacts&{sourceState:{before:Position;projected:Position}};
type Item={color:number;slot:number;crossing:Point|null;placed?:{at:Point;node:number;sequence:number}};
type Link={sequence:number;level:number;frame:Row['publicBefore']['frame'];available:readonly number[];position:Position;palette:readonly string[]};
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const vector=(v:Position['held'])=>Array.isArray(v)?v:[v];
const cell=(p:readonly number[])=>{ensure(p.length===2);return at([natural(p[1]!),natural(p[0]!)]);};
const guarded=<T>(fn:()=>T):T|undefined=>{try{return fn();}catch(e){if(e instanceof RangeError||e instanceof TypeError)return;throw e;}};
const one=(values:(number|null)[])=>{const ids=values.filter((n):n is number=>n!==null);ensure(ids.every(n=>Number.isSafeInteger(n)&&n>=0)&&new Set(ids).size===ids.length);};

function facts(x:Row):Facts{
  ensure(x.choice?.criterion==='inventory-access.object-match-slot-and-reserve.v1'&&x.choice.evidence.length&&
    x.publicBefore.availableActionIds.includes(x.command.id));
  const f=x.choice.facts as unknown as Facts,{before:b,projected:p}=f.sourceState;
  ensure(f.projectedRoute&&!f.opaqueDisplay&&!f.recalled&&f.input===key(x.command)&&f.current&&f.expected&&f.goal&&
    f.inventoryBefore&&f.inventoryAfter&&f.slotBoxes&&f.slotBoxes.length===f.inventoryBefore.length&&
    f.inventoryAfter.length===f.inventoryBefore.length&&f.slotBoxes.length>0);
  const a=f.inventoryBefore,z=f.inventoryAfter;
  one([...a]);one([...z]);
  ensure(same(vector(b.held),a)&&same(vector(p.held),z)&&f.freeSlots===a.filter(v=>v===null).length&&
    b.energy===f.beforeEnergy&&p.energy===f.afterEnergy&&f.remaining!==null&&!f.remainingIncludesCurrent&&natural(f.remaining)>=0&&
    b.objects.length===p.objects.length&&natural(b.at)>=0&&natural(p.at)>=0);
  ensure(b.objects.every(n=>Number.isSafeInteger(n)&&n>=-1)&&p.objects.every(n=>Number.isSafeInteger(n)&&n>=-1));
  if(f.kind!=='charge')ensure(natural(b.energy)===natural(p.energy)+1&&b.charged===p.charged);
  if(['walk','unlock','charge','finish'].includes(f.kind)){
    const [y,u]=f.current,[r,c]=f.expected;
    ensure(Math.abs(y-r)+Math.abs(u-c)===1&&name(f.input)===(r<y?'Up':r>y?'Down':c>u?'Right':'Left'));
  }else ensure(['pick','deposit'].includes(f.kind)&&b.at===p.at&&same(f.current,f.expected)&&same(f.target,f.current));
  if(f.kind==='walk')ensure(same(a,z)&&same(b.objects,p.objects)&&b.opened===p.opened);
  return f;
}
function visible(x:Row,f:Facts,slot:number,color:number,rows=x.publicBefore.frame){
  const box=f.slotBoxes![slot];ensure(box&&box.length===4);
  const [l,t,r,b]=box;ensure([l,t,r,b].every(n=>Number.isSafeInteger(n)&&n>=0)&&l<=r&&t<=b&&rows[b]?.[r]!==undefined);
  return rows.slice(t,b+1).some(line=>line.slice(l,r+1).includes(color));
}
function transfer(f:Facts){
  const id=f.objectIndex,color=f.objectColor,{before:b,projected:p}=f.sourceState;
  ensure(id!==undefined&&color!==undefined&&natural(id)<b.objects.length&&natural(color)>=0);
  const pick=f.kind==='pick',a=f.inventoryBefore!,z=f.inventoryAfter!,slot=(pick?z:a).indexOf(id);
  ensure(slot>=0&&(pick?z:a).lastIndexOf(id)===slot&&a.every((v,i)=>i===slot||v===z[i])&&
    b.objects.every((v,i)=>i===id||v===p.objects[i])&&b.opened===p.opened);
  if(pick)ensure(a[slot]===null&&!a.includes(id)&&b.objects[id]===b.at&&p.objects[id]===-1&&same(f.objectAt,f.current));
  else ensure(f.kind==='deposit'&&z[slot]===null&&!z.includes(id)&&b.objects[id]===-1&&p.objects[id]===b.at);
  return {id,color,slot};
}

/** A reader of checked inventory transitions. It never changes the plan.
 * Prior placements are usable only across consecutive matching public states.
 * A projection supplies a question; only a successful native return and the
 * visible slot update can enter the history used by the next command. */
export function createResourceChainReading(){
  let last:Link|undefined;
  const items=new Map<number,Item>();
  let freed:{slot:number;passage:Point;item:number;sequence:number}|undefined;
  return (x:Row):Reading=>{
    const prior=last;last=undefined;
    const f=guarded(()=>facts(x));
    const joined=f&&prior&&prior.sequence+1===x.sequence&&prior.level===x.publicBefore.level&&
      same(prior.frame,x.publicBefore.frame)&&same(prior.available,x.publicBefore.availableActionIds)&&
      same(prior.position,f.sourceState.before)&&same(prior.palette,x.palette);
    if(!joined){items.clear();freed=undefined;}
    if(!f)return {};
    const {before:b,projected:p}=f.sourceState,a=f.inventoryBefore!,z=f.inventoryAfter!;
    const answer=guarded<Reading>(()=>{
      if(f.kind==='deposit'){
        const {id,color,slot}=transfer(f);
        ensure(a.length===1&&f.freeSlots===0&&f.milestone==='pick'&&f.milestoneAt&&!same(f.milestoneAt,f.current)&&visible(x,f,slot,color));
        return {reason:prose('the only slot holds the '+ink(color,x.palette)+' object, but the next pickup is at '+cell(f.milestoneAt),
          'try '+name(f.input!)+' to place the held object at '+cell(f.current!)+' and free slot '+(slot+1),
          'leaving it here would keep it available for a later pickup')};
      }
      if(f.kind==='walk'&&f.milestone==='unlock'){
        ensure(f.milestoneAt&&same(f.target,f.milestoneAt));
        const matches=[...items].filter(([id,v])=>a.includes(id)&&same(v.crossing,f.target)&&!v.placed);
        ensure(matches.length===1);
        const [id,item]=matches[0]!,slot=a.indexOf(id);ensure(slot===item.slot&&visible(x,f,slot,item.color));
        return {reason:prose('carry the '+ink(item.color,x.palette)+' object in slot '+(slot+1)+' toward its matching passage at '+cell(f.target!),
          name(f.input!)+' should take the piece from '+cell(f.current!)+' to '+cell(f.expected!))};
      }
      if(f.kind==='unlock'&&!f.reusable&&f.milestone==='pick'&&a.length===1){
        const id=f.objectIndex,color=f.objectColor,at=f.milestoneAt;
        ensure(id!==undefined&&color!==undefined&&at&&f.crossing&&same(f.crossing,f.expected)&&a[0]===id&&z[0]===null&&
          same(b.objects,p.objects)&&p.opened!==b.opened&&visible(x,f,0,color));
        const matches=[...items].filter(([other,v])=>other!==id&&v.placed&&same(v.placed.at,at)&&b.objects[other]===v.placed.node);
        ensure(matches.length===1);const item=matches[0]![1];
        return {reason:prose('the '+ink(color,x.palette)+' object in slot 1 matches the passage at '+cell(f.crossing),
          'try '+name(f.input!)+' from '+cell(f.current!)+' to open it',
          'if this crossing empties the slot, it will make room to recover the '+ink(item.color,x.palette)+' object left at '+cell(at))};
      }
      if((f.kind==='walk'&&f.milestone==='pick')||f.kind==='pick'){
        const id=f.objectIndex,color=f.objectColor,placed=id===undefined?undefined:items.get(id)?.placed;
        ensure(id!==undefined&&color!==undefined&&placed&&items.get(id)!.color===color&&b.objects[id]===placed.node&&
          same(f.objectAt,placed.at)&&f.freeSlots!>0&&freed&&freed.sequence>placed.sequence&&a[freed.slot]===null);
        if(f.kind==='walk'){
          ensure(f.milestoneAt&&same(f.milestoneAt,placed.at)&&same(f.target,placed.at));
          return {reason:prose('the crossing at '+cell(freed.passage)+' emptied slot '+(freed.slot+1),
            'return for the '+ink(color,x.palette)+' object left at '+cell(placed.at),
            name(f.input!)+' should take the piece from '+cell(f.current!)+' to '+cell(f.expected!))};
        }
        const {slot}=transfer(f);
        ensure(f.crossing&&f.milestone==='unlock'&&same(f.milestoneAt,f.crossing)&&!visible(x,f,slot,color));
        return {reason:prose('the earlier deposit left this '+ink(color,x.palette)+' object at '+cell(placed.at)+' while the other passage was opened',
          'press '+name(f.input!)+' to put it back in slot '+(slot+1)+' for the matching passage at '+cell(f.crossing))};
      }
      return {};
    })??{};
    const observed=guarded(()=>{
      ensure(x.publicAfter?.frames?.length&&same(x.publicAfter.frames.at(-1),x.publicAfter.frame)&&
        x.publicAfter.level===x.publicBefore.level&&!x.officialCompletion&&x.receipt.nativeCheck.matched===true&&
        ['inventory_route_return_observed','inventory_key_retained_after_unlock'].includes(x.receipt.nativeCheck.reason));
      if(f.kind==='pick'||f.kind==='deposit'){
        const {id,color,slot}=transfer(f),pick=f.kind==='pick';
        ensure(visible(x,f,slot,color)===!pick&&visible(x,f,slot,color,x.publicAfter.frame)===pick);
        if(pick){ensure(f.crossing);items.set(id,{color,slot,crossing:f.crossing as Point});}
        else items.set(id,{color,slot,crossing:null,placed:{at:f.current!,node:b.at,sequence:x.sequence}});
      }else if(f.kind==='unlock'&&!f.reusable){
        const id=f.objectIndex,color=f.objectColor,slot=id===undefined?-1:a.indexOf(id);
        ensure(id!==undefined&&color!==undefined&&slot>=0&&z[slot]===null&&f.crossing&&same(f.crossing,f.expected)&&
          visible(x,f,slot,color)&&!visible(x,f,slot,color,x.publicAfter.frame));
        items.delete(id);freed={slot,passage:f.crossing as Point,item:id,sequence:x.sequence};
      }
      last={sequence:x.sequence,level:x.publicBefore.level,frame:x.publicAfter.frame,
        available:x.publicAfter.availableActionIds,position:p,palette:x.palette};
      return true;
    });
    if(!observed){items.clear();freed=undefined;}
    return answer;
  };
}
