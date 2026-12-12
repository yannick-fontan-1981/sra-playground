// Keep the decision boundary explicit. Only the retrospective gauge reader
// receives returns. Inventory plans use the captured choice and public input.
import {at,ensure,ink,key,name,natural,prose,units,type Point} from './intent-language.ts';
import type {InventoryAccessFacts} from './choice-inventory-access-rationale.ts';
import {residualReading} from './residual-reading.ts';
import type {Reading} from './return-evidence.ts';
import type {NativeBox as Box} from '../logos-engine/v6-native-types.ts';

type Row=Parameters<typeof residualReading>[0];
type Before=Pick<Row,'choice'|'publicBefore'|'palette'|'command'>;
type State={held:number|null|(number|null)[];energy:number;charged:boolean;at:number;opened:number;objects:number[]};
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const vector=(s:State)=>Array.isArray(s.held)?s.held:[s.held];
const cell=([y,x]:Point)=>at([x,y]);
function inventory({choice,publicBefore,command,palette}:Before):Reading {
  const f=choice.facts as unknown as InventoryAccessFacts & {sourceState:{before:State;projected:State}};
  const {before:b,projected:p}=f.sourceState;
  const {inventoryBefore:a,inventoryAfter:z,expected:to,current:from,input,remaining:n}=f;
  ensure(f.projectedRoute&&!f.recalled&&a&&z&&a.length===z.length&&a.length&&same(a,vector(b))&&same(z,vector(p)));
  ensure(to&&from&&same(f.target,to)&&input===key(command)&&publicBefore.availableActionIds.includes(command.id));
  ensure(b.energy===f.beforeEnergy&&p.energy===f.afterEnergy&&natural(b.energy)>0&&natural(p.energy)>=0);
  ensure(n!==null&&natural(n)>=0&&!f.remainingIncludesCurrent&&f.freeSlots===a.filter(i=>i===null).length);
  const op=name(input),here=cell(from),there=cell(to);
  if(f.kind==='charge'||f.kind==='unlock'){
    const [y,x]=from,[r,c]=to;
    ensure(Math.abs(y-r)+Math.abs(x-c)===1&&op===(r<y?'Up':r>y?'Down':c>x?'Right':'Left')&&b.at!==p.at);
    ensure(same(b.objects,p.objects));
  }
  if(f.kind==='charge'){
    ensure(f.known&&f.meterAt&&!b.charged&&p.charged&&same(a,z)&&b.opened===p.opened&&b.energy<n&&n<=p.energy);
    const [x,y]=f.meterAt;
    ensure(publicBefore.frame[natural(y)]?.[natural(x)]!==undefined);
    return {
      reason:prose('the reserve shows '+units(b.energy,'command')+', but the route needs '+n+' after the refill',
        'move '+op+' from '+here+' to the refill at '+there),
      expectation:prose('check that the piece reaches '+there+' and read the gauge at '+at(f.meterAt),
        'the model predicts '+p.energy+' commands','the route needs at least '+n)
    };
  }
  const {objectIndex:id,objectColor:color,slotBoxes:boxes}=f;
  ensure(f.opaqueDisplay&&boxes&&boxes.length===a.length&&id!==undefined&&color!==undefined&&natural(id)<b.objects.length);
  ensure(b.energy===p.energy+1&&b.charged===p.charged&&b.objects.length===p.objects.length);
  for(const v of [a,z]){
    const ids=v.filter((i):i is number=>i!==null);
    ensure(ids.every(i=>natural(i)<b.objects.length)&&new Set(ids).size===ids.length);
  }
  const i=(f.kind==='pick'?z:a).indexOf(id);
  ensure(i>=0&&a.every((v,k)=>k===i||z[k]===v));
  const [l,t,r,u]=boxes[i]!;
  ensure(natural(l)<=natural(r)&&natural(t)<=natural(u)&&publicBefore.frame[u]?.[r]!==undefined);
  const slot='slot '+(i+1)+' at pixel ('+(1+Math.floor((l+r)/2))+', '+(1+Math.floor((t+u)/2))+')';
  const item='the '+ink(color,palette)+' object';
  if(f.kind==='unlock'){
    ensure(same(f.crossing,to)&&b.objects[id]===-1&&a[i]===id&&p.opened>b.opened&&(p.opened&b.opened)===b.opened);
    ensure(z[i]===(f.reusable?id:null));
    const keep=f.reusable;
    return {
      reason:prose('the route places '+item+' in '+slot+', behind the mask',
        'use '+op+' from '+here+' to test the matching passage at '+there,
        f.retentionProven&&keep?'an earlier crossing supports keeping the object here too':undefined),
      expectation:prose('check for entry at '+there+' and an open passage',
        'the model predicts '+(keep?'that '+item+' will stay in slot '+(i+1):'an empty slot '+(i+1)),
        'compare the crossing check with the slot marker, which hides the object’s identity')
    };
  }
  ensure(same(from,to)&&input==='ACTION5'&&b.at===p.at&&b.opened===p.opened&&b.objects.every((v,k)=>k===id||v===p.objects[k]));
  if(f.kind==='pick'){
    ensure(a[i]===null&&z[i]===id&&b.objects[id]===b.at&&p.objects[id]===-1&&same(f.objectAt,from)&&f.crossing&&f.crossing.length===2);
    return {
      reason:prose(item+' at '+here+' matches the passage at '+cell([f.crossing[0]!,f.crossing[1]!]),
        'press '+op+' to try to put it in '+slot+', which the route treats as free'),
      expectation:prose('look for '+item+' to leave the floor at '+here+' and for '+slot+' to change',
        'use the transfer check to test the pickup because the marker hides the contents')
    };
  }
  ensure(f.kind==='deposit'&&a[i]===id&&z[i]===null&&b.objects[id]===-1&&p.objects[id]===p.at&&f.milestone==='pick');
  return {
    reason:prose('the next pickup needs space','the plan assumes '+item+' occupies '+slot+', where its identity is hidden',
      'press '+op+' to try leaving it at '+here+' for later'),
    expectation:prose('look for '+item+' on the floor at '+here+' and a change in '+slot,
      'check the transfer before treating the slot as free')
  };
}

type Gauge={meter:Box;count:number;source:Box;peer:Box;action:{action_ref:string};adjustment?:{delta:number;evidence:string}};
type Change={from:number;to:number;input:string;site:Box;ref:string;frame:Row['publicAfter']['frame'];contrast?:number;origin?:number};
function strip(frame:Change['frame'],[l,t,r,b]:Box){
  ensure(natural(l)<natural(r)&&natural(t)===b&&frame[t]?.[r]!==undefined);
  return frame[t]!.slice(l,r+1);
}
function measure(x:Row,f:Gauge):Change {
  const check=x.receipt.nativeCheck;
  ensure(check?.matched&&check.reason==='magnitude_adjustment_observed'&&check.observationRef&&
    f.action.action_ref===key(x.command)&&x.publicBefore.availableActionIds.includes(x.command.id));
  const a=strip(x.publicBefore.frame,f.meter),z=strip(x.publicAfter.frame,f.meter);
  const changed=a.filter((v,i)=>v!==z[i]);
  const added=z.filter((v,i)=>v!==a[i]);
  ensure(changed.length&&new Set(changed).size===1&&new Set(added).size===1);
  ensure(a.filter(v=>v===added[0]).length===natural(f.count));
  const to=z.filter(v=>v===added[0]).length;
  ensure(to===f.count+added.length);
  return {from:f.count,to,input:key(x.command),site:f.meter,ref:check.observationRef,frame:x.publicAfter.frame};
}
export function createGaugeHistory(){
  const changes=new Map<string,Change>();
  let last:Change|undefined;
  return (x:Row):string|undefined=>{
    const prior=last;last=undefined;
    try{
      const {choice:c}=x;
      ensure(c?.evidence?.length&&!c.invalid&&x.machineChecks.capturedBeforeCommand&&x.machineChecks.evidenceAvailableBeforeCommand);

      if(!c.criterion.startsWith('animation_contact.'))return;
      const f=c.facts as unknown as Gauge;
      if(c.criterion==='animation_contact.test_regulated_contact'){
        ensure(prior?.contrast!==undefined&&prior.origin!==undefined&&prior.to===f.count&&same(prior.site,f.meter)&&
          c.evidence.includes(prior.ref)&&same(prior.frame,x.publicBefore.frame));
        return prose(name(prior.input)+' previously added '+units(prior.contrast,'pixel'),
          'here it added '+units(prior.from-prior.origin,'pixel')+' ('+prior.origin+' to '+prior.from+
          '), so SIC used that smaller increase for the next adjustment and reached '+prior.to);
      }
      const m=measure(x,f);
      ensure(!changes.has(m.ref));
      const a=f.adjustment,prev=a&&changes.get(a.evidence);
      if(prev&&a&&same(prev.site,m.site)&&c.evidence.includes(a.evidence)&&prev.input===m.input&&prev.to-prev.from===a.delta){
        if(a.delta>m.to-m.from)m.contrast=a.delta;
        if(prev===prior&&prev.contrast!==undefined&&prev.to===m.from&&same(prev.site,m.site)&&same(prev.frame,x.publicBefore.frame)){
          m.contrast=prev.contrast;m.origin=prev.from;
        }
      }
      changes.set(m.ref,m);last=m;
    }catch(e){if(!(e instanceof RangeError||e instanceof TypeError))throw e;}
    return;
  };
}

export function createMeasurementContextReading(){
  const history=createGaugeHistory();
  return (x:Row):Reading=>{
    const intro=history(x);
    if(intro){
      const result=residualReading(x).result;
      return result?{result:intro+' '+result}:{};
    }
    const {choice,command,publicBefore,palette,machineChecks:m}=x;
    if(choice?.criterion==='inventory-access.object-match-slot-and-reserve.v1'&&choice.evidence.length&&
      !choice.invalid&&m.capturedBeforeCommand&&m.evidenceAvailableBeforeCommand){
      try{return inventory({choice,command,publicBefore,palette});}
      catch(e){if(!(e instanceof RangeError||e instanceof TypeError))throw e;}
    }
    return {};
  };
}
