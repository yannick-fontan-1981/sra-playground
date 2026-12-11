import {at,ensure,ink,key,name,natural,prose,units,type Point} from './intent-language.ts';
import {createContrastReading} from './contrast-reading.ts';
import type {InventoryAccessFacts} from './choice-inventory-access-rationale.ts';
import type {NestedPassageChoiceFacts} from './choice-nested-passage-rationale.ts';
import type {Reading} from './return-evidence.ts';

type Row=Parameters<ReturnType<typeof createContrastReading>>[0];
type Before=Pick<Row,'choice'|'publicBefore'|'palette'|'command'>;
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const cell=(v:readonly number[])=>at([natural(v[1]!),natural(v[0]!)]);
const guarded=(fn:()=>Reading)=>{
  try{return fn();}catch(e){if(e instanceof RangeError||e instanceof TypeError)return {};throw e;}
};

// Inventory vectors and the planner's projected state must independently
// describe the same slot. A pick establishes no rule about spending an item.
function inventory(x:Before):Reading{
  const f=x.choice.facts as unknown as InventoryAccessFacts;
  const {current,expected,objectAt,objectIndex:id,objectColor:colour,crossing,slotBoxes:boxes,
    inventoryBefore:a,inventoryAfter:b,beforeEnergy:energy,afterEnergy:cost,remaining}=f;
  ensure(f.projectedRoute&&!f.opaqueDisplay&&f.input===key(x.command)&&f.input&&id!==undefined&&colour!==undefined);
  ensure(a&&b&&boxes&&boxes.length===a.length&&a.length===b.length&&a.filter(i=>i===null).length===f.freeSlots);
  ensure(energy!==null&&cost!==null&&natural(energy)===natural(cost)+1&&remaining!==null&&natural(remaining)>0&&!f.remainingIncludesCurrent);
  ensure(crossing&&expected&&current&&f.milestoneAt&&f.goal);
  const state=f.sourceState as {before:{energy:number;held:unknown};projected:{energy:number;held:unknown}};
  const vector=(v:unknown)=>Array.isArray(v)?v:[v];
  ensure(state.before.energy===energy&&state.projected.energy===cost&&same(vector(state.before.held),a)&&same(vector(state.projected.held),b));
  const pick=f.kind==='pick',slot=(pick?b:a).indexOf(id);
  ensure(slot>=0&&(pick?b:a).lastIndexOf(id)===slot&&a.every((v,i)=>i===slot||b[i]===v));
  const [l,t,r,d]=boxes[slot]!;
  ensure(natural(l)<=r&&natural(t)<=d&&x.publicBefore.frame[d]![r]!==undefined);
  const visible=x.publicBefore.frame.slice(t,d+1).some(row=>row.slice(l,r+1).includes(colour));
  const item=ink(colour,x.palette)+' object',hole='slot '+(slot+1),door='the passage at '+cell(crossing);
  if(pick){
    ensure(!visible&&a[slot]===null&&!a.includes(id)&&objectAt&&same(current,expected)&&same(current,objectAt)&&same(current,f.target));
    const next=f.milestone==='charge'&&remaining>cost?
      'that leaves '+units(cost,'unit')+' for '+units(remaining,'planned command')+', so the next stop is the refill at '+cell(f.milestoneAt):
      f.milestone==='unlock'&&same(crossing,f.milestoneAt)?'the plan then takes it to the matching passage at '+cell(crossing):'';
    ensure(next);
    return {reason:prose('press '+name(f.input)+' to store the '+item+' at '+cell(current)+' in '+hole+
        (f.milestone==='charge'?' for '+door:''),next),
      expectation:prose('look for the '+item+' in the empty '+hole+' at pixel row '+(Math.floor((t+d)/2)+1)+', column '+(Math.floor((l+r)/2)+1),
        'that would confirm pickup only','watch the slot again at the passage to see whether the object is spent')};
  }
  ensure(f.kind==='unlock'&&visible&&same(expected,crossing)&&b[slot]===(f.reusable?id:null));
  const [y,u]=current,[row,col]=expected;
  ensure(Math.abs(y-row)+Math.abs(u-col)===1&&name(f.input)===(row<y?'Up':row>y?'Down':col>u?'Right':'Left'));
  return {reason:prose('the '+item+' in '+hole+' matches '+door,
    'use '+name(f.input)+' from '+cell(current)+' to try to open it',
    f.reusable?'check whether the object stays in the slot for another crossing':
    f.milestone==='pick'?'an empty slot would leave room for the pickup at '+cell(f.milestoneAt):'watch for the slot to empty as the piece enters')};
}

// Reuse the geometry checks on the chosen step, then independently verify
// the destination in the final layout. A free corner alone is insufficient.
function translate(x:Before):Reading{
  const f=x.choice.facts as unknown as NestedPassageChoiceFacts;
  const {room:r,opening:o,laterRoom:later,clearance:c}=f;
  const {layout:{pitch,origin}}=f.before as {layout:{pitch:number;origin:number[]}};
  const {steps}=f.route as {steps:{position:{rooms:number[][]}}[]};
  const final=steps.at(-1)!.position.rooms;
  const shift=(index:number)=>final[index]!.map((v,i)=>origin[i]!+v*pitch);
  const dir=name(f.command).toLowerCase();
  const group='the '+r.width+' × '+r.height+' room and '+(f.carried===1?'its inner room':'all '+f.carried+' rooms inside it');
  if(o&&f.kind==='opening'){
    const dest=shift(r.index);
    ensure(o.projected.every((v,i)=>v===o.before[i]!+dest[i]!-r.before[i]!));
    const axis=o.after[0]!==o.before[0]?0:1, label=axis?'row ':'column ';
    const gap=Math.abs(o.after[axis]-o.projected[axis])/pitch;
    ensure(natural(gap)>0);
    return {reason:prose('to connect the source to the exit, the opening at '+at(o.before)+' needs to reach '+label+(o.projected[axis]+1),
      'move '+group+' one cell '+dir,'that brings the opening to '+label+(o.after[axis]+1)+', still '+units(gap,'cell')+' short')};
  }
  ensure(c&&later?.opening&&f.kind==='clear_room');
  ensure(same(shift(later.index),c.footprint.slice(0,2))&&same(later.before,later.after)&&same(shift(r.index),r.after.slice(0,2)));
  const [l,y,h]=c.conflict;
  return {reason:prose('move '+group+' one cell '+dir+' to clear row '+(y+1)+', columns '+(l+1)+'–'+(h+1),
    'the '+later.width+' × '+later.height+' room needs that entire strip to bring its opening to '+at(later.opening))};
}

type Light={kind:string;origin:Point;target:Point;goal:Point;route:Point[];failedSites:Point[];exposedSites:string[];
  scene:{actor:Point;goal:Point};timing:{period:number;samples:string[];elapsed:number}|null;
  lit:number;samples:number;period:number|null;pauseFrames:number;transitFrames:number;routeLength:number;interrupted:boolean;
  compared:{lit:number;toward:number;length:number;nearFailure:boolean}[]};
const light=(x:Before)=>x.choice.facts as unknown as Light;
function exposure(x:Before,prev?:Row):Reading{
  const f=light(x),p=prev&&light(prev);
  ensure(same(f.origin,f.scene.actor)&&same(f.goal,f.scene.goal)&&f.routeLength===f.route.length);
  if(f.kind==='sample'){
    ensure(!f.period&&f.timing?.period===0&&same(f.target,f.origin)&&f.samples===f.timing.samples.length&&
      f.samples===f.timing.elapsed+1&&f.samples>1&&natural(f.pauseFrames)>0&&!f.route.length&&key(x.command)==='ACTION5');
    return {reason:prose('no repeat yet in '+units(f.samples,'observation'),
      'use '+name(key(x.command))+' to watch '+units(f.pauseFrames,'more frame')+' from '+at(f.origin)+' before choosing when to cross')};
  }
  ensure(key(x.command)==='ACTION6:'+f.target.join(',')&&same(f.target,f.route.at(-1)));
  if(f.kind==='refuge'){
    ensure(prev&&p?.kind==='sample'&&prev.receipt.nativeCheck.reason==='path_refused_or_interrupted'&&prev.receipt.nativeCheck.matched===false);
    ensure(f.interrupted&&!f.timing&&!f.samples&&!f.lit&&f.failedSites.some(t=>same(t,p.origin))&&!same(f.origin,p.origin)&&
      !f.exposedSites.includes(f.target.join(','))&&f.exposedSites.length&&f.compared.length>1&&
      f.compared.every(c=>!c.lit&&!c.nearFailure&&!c.toward&&c.length>=f.routeLength)&&
      f.compared.filter(c=>c.length===f.routeLength).length===1);
    return {reason:prose('the wait at '+at(p.origin)+' broke the timing record, but the exposure map still helps',
      'from '+at(f.origin)+', click '+at(f.target)+' to restart observations',
      'its '+f.routeLength+'-step route is the shortest of '+f.compared.length+' unlit options and no exposure was recorded at that stop')};
  }
  ensure(f.kind==='timed_route'&&f.period&&f.period===f.timing?.period&&f.period===f.samples&&same(f.target,f.goal)&&
    f.timing.samples.length===f.period&&f.lit===0&&natural(f.transitFrames)>0);
  return {reason:prose('the measured pattern repeats every '+units(f.period,'frame'),
    'starting now should keep the piece clear of the light and patrols for all '+f.transitFrames+' frames of the crossing',
    'click the exit at '+at(f.target))};
}

function pigment(x:Before):Reading{
  const f=x.choice.facts as unknown as {relation:string;target:number;active:number;selecting:boolean;unfinished:number;
    regionAnchor:Point;click:Point;topologyEvidence:{scope:string;observation_ref:string};regionCells:Point[];exampleBounds:number[]};
  ensure(f.relation==='pocket'&&!f.selecting&&f.target===f.active&&f.unfinished>1&&same(f.click,f.regionAnchor)&&
    key(x.command)==='ACTION6:'+f.click.join(',')&&f.topologyEvidence.scope==='uniform_ink_in_matching_example_pockets'&&
    x.choice.evidence.includes(f.topologyEvidence.observation_ref)&&f.regionCells.some(p=>same(p,f.click)));
  const [l,t]=f.exampleBounds;
  return {reason:prose('every pocket in the example at '+at([l!,t!])+' is '+ink(f.target,x.palette),
    'that color is already selected, so click the pocket at '+at(f.click))};
}

export function createImpactReading(){
  const certify=createContrastReading();
  let last:Row|undefined;
  return (x:Row):Reading=>{
    const {choice,publicBefore,command,palette}=x, prior=last;last=undefined;
    const verified=certify(x);
    if(!choice?.evidence?.length||!publicBefore.availableActionIds.includes(command.id))return {};
    const before={choice,publicBefore,command,palette},k=choice.criterion;
    const stable=x.publicAfter?.frames?.length&&same(x.publicAfter.frames.at(-1),x.publicAfter.frame);
    if(stable)last=x;
    const joined=prior&&prior.choice.criterion===k&&prior.sequence+1===x.sequence&&prior.publicBefore.level===publicBefore.level&&
      prior.publicAfter.level===publicBefore.level&&same(prior.publicAfter.frame,publicBefore.frame)&&
      same(prior.publicAfter.availableActionIds,publicBefore.availableActionIds)?prior:undefined;
    const intent=guarded(()=>{
      if(k==='inventory-access.object-match-slot-and-reserve.v1')return inventory(before);
      if(k==='nested-passage.opening-connection-and-room-clearance.v1'&&verified.reason)return translate(before);
      if(k==='lit-route.exposure-ranking-and-measured-phase.v1')return exposure(before,joined);
      if(k==='legend-recolor.example-correspondence.v1')return pigment(before);
      if(k==='prepared.recheck_witnessed_preview'&&verified.expectation){
        const {from,indicated,witness}=choice.facts.preview as {from:Point;indicated:Point;witness:{from:Point}};
        const y=(from[1]+1)/2;
        return {reason:prose('this click previously brought a piece from column '+(witness.from[0]/2+1)+' to the marker in column '+(indicated[0]/2+1),
          'the marker spans rows '+y+' and '+(y+1),'click its upper half at '+at([indicated[0]/2,y-1])+' to test the move from column '+(from[0]/2+1))};
      }
      return {};
    });
    if(!stable)return intent;
    const observed=guarded(()=>{
      const check=x.receipt.nativeCheck;
      if(k==='legend-recolor.example-correspondence.v1'&&verified.result&&intent.reason)
        return {result:verified.result+' This one click does not establish a general rule for how color spreads.'};
      if(k==='lit-route.exposure-ranking-and-measured-phase.v1'&&intent.reason&&light(x).kind==='sample'){
        const f=light(x);
        if(check.reason==='path_refused_or_interrupted'&&check.matched===false)
          return {result:prose('the wait at '+at(f.origin)+' broke the run of '+units(f.samples,'observation'),
            'the next frame cannot be counted as a continuation','no cycle had been confirmed')};
      }
      return {};
    });
    return {...intent,...observed};
  };
}
