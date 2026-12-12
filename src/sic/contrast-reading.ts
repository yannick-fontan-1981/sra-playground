import type { FacetGrowthFacts } from './choice-facet-growth-rationale.ts';
import { measure as readLegend } from '../logos-engine/v6-topological-recolor-geometry.ts';
// A measured displacement, inventory transition or extension belongs to the
// observation. The intent only receives the current choice and public command.
import { at, ensure, ink, key, name, natural, point, prose, units, type Point } from './intent-language.ts';
import type { Sample, Reading } from './return-evidence.ts';
import type { NestedPassageChoiceFacts } from './choice-nested-passage-rationale.ts';
import type { InventoryAccessFacts } from './choice-inventory-access-rationale.ts';
import type { LegendRecolorChoiceFacts } from './choice-legend-recolor-rationale.ts';

type Row = Sample & { sequence:number; publicAfter:{level:number} };
type Before = Pick<Row,'command'|'choice'|'palette'|'publicBefore'>;
const same = (a:unknown,b:unknown) => JSON.stringify(a)===JSON.stringify(b);
const click = (x:Before,p:Point) => ensure(key(x.command)==='ACTION6:'+point(p).join(','));
function read(fn:()=>Reading):Reading {
  try { return fn(); }
  catch (err) { if(err instanceof RangeError||err instanceof TypeError)return {}; throw err; }
}

type Box = readonly [number, number, number, number];
const size = (r:{width:number;height:number}) => natural(r.width)+' × '+natural(r.height);
const shifted = (a:readonly number[],b:readonly number[],dx:number,dy:number) =>
  a.length===b.length && a.every((v,i)=>b[i]===v+(i%2?dy:dx));
const intersection = (a:Box,b:Box) => {
  const l=Math.max(a[0],b[0]), t=Math.max(a[1],b[1]), r=Math.min(a[2],b[2]), bottom=Math.min(a[3],b[3]);
  return l<=r && t<=bottom ? [l,t,r,bottom] : null;
};
function passage(x:Before):Reading {
  const f=x.choice.facts as unknown as NestedPassageChoiceFacts;
  const {room:r,opening:o,clearance:c,laterRoom:later}=f;
  const {layout:{pitch}}=f.before as {layout:{pitch:number}};
  const {steps}=f.route as {steps:{input:string;position:unknown}[]};
  ensure(natural(pitch)>0 && f.command===key(x.command) && steps.length===f.routeLength &&
    steps[0]!.input===f.command && same(steps[0]!.position,f.projected));
  const dx=r.after[0]-r.before[0],dy=r.after[1]-r.before[1];
  ensure(Math.abs(dx)+Math.abs(dy)===pitch && shifted(r.before,r.after,dx,dy));
  const direction=dx?(dx>0?'right':'left'):(dy>0?'down':'up');
  ensure(name(f.command).toLowerCase()===direction && f.carried>0 &&
    new Set(f.carriedRooms).size===f.carried && f.carriedRooms.length===f.carried && !f.carriedRooms.includes(r.index));
  const group=size(r)+' room and '+(f.carried===1?'the room inside it':units(f.carried,'room')+' inside it');
  const move='move the '+group+' one cell '+direction;
  if(f.kind==='opening' && o && same(r,f.openingRoom) && !c) {
    ensure(shifted(o.before,o.after,dx,dy) && shifted(f.source.before,f.source.after,dx,dy));
    const along=dx?0:1, across=dx?1:0;
    const remaining=(o.projected[along]-o.after[along])/(dx||dy);
    ensure(o.after[across]===o.projected[across] && natural(remaining)>0 && remaining<f.routeLength);
    const label=dx?'column ':'row ';
    return {
      reason:prose(move, 'to connect the source to the exit, the planned route takes the opening at '+at(o.before)+
        ' to '+label+(point(o.projected)[along]+1), 'this step takes it to '+label+(o.after[along]+1)+
        ', still '+units(remaining,'cell')+' short'),
      expectation:prose('watch the opening at '+at(o.after)+' and the source marker at '+at(f.source.after),
        'both should shift '+direction+' with the nested rooms')
    };
  }
  if(f.kind==='clear_room' && c && later?.opening && !o) {
    ensure(c.room===later.index && r.index!==later.index && same(intersection(r.before,c.footprint),c.conflict) &&
      !intersection(r.after,c.footprint) && !intersection(r.before,later.before));
    const [l,t,right,bottom]=c.conflict;
    ensure(l<right && t===bottom && !dx && f.carried===1);
    const strip='row '+(natural(t)+1)+', columns '+(natural(l)+1)+'–'+(natural(right)+1);
    return {
      reason:prose(move,'the '+size(later)+' room will need '+strip+' to line up its opening at '+at(later.opening)),
      expectation:prose('check that both rooms move '+direction+' together and leave '+strip+' clear for the later move')
    };
  }
  return {};
}

type Preview = {from:Point;indicated:Point;command:string;peers:unknown[];basis:string;
  witness:{command:string;before:string;after:string;arrived:Point;indicated:Point;peers:unknown[];from:Point}};
function preview(x:Before):Reading {
  const {phase,preview:p,rule,a,b}=x.choice.facts as unknown as {phase:string;preview:Preview;rule:string;a:string;b:string};
  const w=p.witness;
  ensure(phase==='witnessedPreview' && rule==='subject_reaches_visible_indicator' && p.basis==='observed_in_previous_level' &&
    p.command===key(x.command) && a===p.command && b===a && w.command===a && !p.peers.length && !w.peers.length);
  ensure(w.before!==w.after && x.choice.evidence.includes(w.before) && x.choice.evidence.includes(w.after) &&
    same(w.arrived,w.indicated) && same(w.indicated,p.indicated) && !same(w.from,w.arrived));
  const [u,y]=point(p.from),[v,z]=point(p.indicated);
  ensure(y===z && y%2===1 && u!==v && !(u%2) && !(v%2) && !(point(w.from)[0]%2));
  const row=(y-1)/2+1;
  click(x,[v/2,row-1]);
  return {
    reason:prose('in an earlier level, this click brought a piece from column '+(point(w.from)[0]/2+1)+
      ' to the marker in column '+(v/2+1),'click '+at([v/2,row-1])+' to test whether the piece now in column '+(u/2+1)+' also reaches the marker'),
    expectation:prose('the piece and marker are centered between rows '+row+' and '+(row+1),
      'check whether the piece moves from column '+(u/2+1)+' to cover the marker in column '+(v/2+1))
  };
}

type Rows=Sample['publicBefore']['frame'];

function extension(x:Before){
  const f=x.choice.facts as unknown as FacetGrowthFacts;
  const {faceBox:b,click:p,referenceBox:r,expectedColoredPixels:pixels,faceColor:color}=f;
  ensure(f.compound && !f.side && !f.covered && !f.empty && f.strategy==='repeat_verified_extension' &&
    p && b && r && color!==undefined && pixels?.length && natural(f.prefix)>0 && natural(f.remainingUnits)>1 &&
    Array.isArray(f.placements) && same(f.placements[f.prefix],f.destination) && f.placements.length===f.prefix+f.remainingUnits);
  click(x,p);
  const shape=f.support as {bbox:Box;palette_value:number;mask:Point[];area:number};
  const before=x.publicBefore.frame;
  ensure(same(b,shape.bbox) && shape.palette_value===color && shape.mask.length===shape.area && shape.area>1 &&
    shape.mask.every(([u,v])=>before[b[1]+v]?.[b[0]+u]===color) &&
    shape.mask.some(([u,v])=>b[0]+u===p[0]&&b[1]+v===p[1]));
  const plan=new Map(pixels.map(([u,v,c])=>[u+','+v,c]));
  ensure(plan.size===pixels.length && pixels.every(([u,v])=>before[v]?.[u]!==undefined));
  const heights=[];
  for(let h=1;h<=b[1];h++){
    if(shape.mask.every(([u,v])=>plan.get((b[0]+u)+','+(b[1]+v-h))===color) &&
       shape.mask.some(([u,v])=>before[b[1]+v-h]?.[b[0]+u]!==color))heights.push(h);
  }
  ensure(heights.length===1);
  const h=heights[0]!, shade=ink(color,x.palette), ref=at([r[0],r[1]]);
  const part=f.prefix+1, total=f.placements.length;
  const intent:Reading={
    expectation:prose('look in column '+(p[0]+1)+' for the '+shade+' top face '+units(h,'row')+' higher, at row '+(p[1]+1-h),
      'compare the sides with the reference at '+ref)
  };
  if(!f.priorFaceRef)intent.reason=prose('a similar top face raised the shape before',
    'click the '+shade+' face at '+at(p)+' to add part '+part+' of '+total+' above it',
    'that would leave '+units(f.remainingUnits-1,'part')+' to match the reference at '+ref);
  return {intent, observed:(after:Rows)=>{
    ensure(pixels.every(([u,v,c])=>after[v]?.[u]===c));
    const [l,t,right,bottom]=f.worldBox!;
    const colors=new Set(pixels.map(([,,c])=>c));
    ensure(colors.size>1 && pixels.every(([u,v])=>u>l&&u<right&&v>t&&v<bottom));
    ensure(after.length===before.length && after.every((row,v)=>row.length===before[v]!.length && row.every((c,u)=>
      u<=l||u>=right||v<=t||v>=bottom ? c===before[v]![u] : !colors.has(c)||plan.has(u+','+v))));
    return prose('in column '+(p[0]+1)+', the '+shade+' top rose from row '+(p[1]+1)+' to row '+(p[1]+1-h),
      'the outline and colors match the plan for part '+part+' of '+total,
      'the number of missing parts fell from '+f.remainingUnits+' to '+(f.remainingUnits-1));
  }};
}

function reserve(x:Before,prev:Row):Reading {
  const a=prev.choice.facts as unknown as InventoryAccessFacts, b=x.choice.facts as unknown as InventoryAccessFacts;
  ensure(a.kind==='pick' && b.kind==='walk' && a.projectedRoute && b.projectedRoute &&
    a.input===key(prev.command) && b.input===key(x.command) && a.milestone==='charge' && b.milestone==='charge' &&
    a.crossing && a.objectColor!==undefined && a.objectIndex!==undefined && a.inventoryAfter && a.inventoryBefore &&
    b.beforeEnergy!==null && b.remaining!==null && b.current && b.expected && b.target);
  ensure(prev.receipt.nativeCheck.matched && prev.receipt.nativeCheck.reason==='inventory_route_return_observed' &&
    same(a.expected,b.current) && same(a.milestoneAt,b.target) && same(b.target,b.milestoneAt) && same(a.goal,b.goal) &&
    same(a.inventoryAfter,b.inventoryBefore) && same(b.inventoryBefore,b.inventoryAfter) && same(a.slotBoxes,b.slotBoxes) &&
    same((a.sourceState as {projected:unknown}).projected,(b.sourceState as {before:unknown}).before));
  const slot=a.inventoryAfter.indexOf(a.objectIndex);
  ensure(slot>=0 && a.inventoryAfter.lastIndexOf(a.objectIndex)===slot && a.inventoryBefore[slot]===null &&
    !a.inventoryBefore.includes(a.objectIndex) && a.afterEnergy===b.beforeEnergy && b.afterEnergy===natural(b.beforeEnergy)-1 &&
    b.afterEnergy>0 && natural(b.remaining)>b.beforeEnergy && a.remaining===b.remaining+1);
  const [l,t,r,bottom]=a.slotBoxes![slot]!;
  const visible=(rows:Rows)=>rows.slice(t,bottom+1).some(row=>row.slice(l,r+1).includes(a.objectColor!));
  ensure(!visible(prev.publicBefore.frame) && visible(x.publicBefore.frame));
  const [row,col]=b.current,[y,u]=b.expected;
  ensure(Math.abs(y-row)+Math.abs(u-col)===1 && name(b.input)===(y<row?'Up':y>row?'Down':u>col?'Right':'Left'));
  const cell=(v:readonly number[])=>at([v[1]!,v[0]!]);
  return {reason:prose('slot '+(slot+1)+' now holds the '+ink(a.objectColor,x.palette)+' object for the passage at '+cell(a.crossing),
    'only '+units(b.beforeEnergy,'unit')+' remain for '+units(b.remaining+1,'planned command')+', so refill first',
    'use '+name(b.input)+' to reach '+cell(b.expected)+' on the way to the refill at '+cell(b.target))};
}

// Compare all original regions before the winning animation erases borders.
// Agreement in one frame does not imply that every future click will spread.
function collective(x:Row,initial:Rows){
  const f=x.choice.facts as unknown as LegendRecolorChoiceFacts;
  click(x,f.click);
  ensure(!f.selecting&&f.active===f.target&&f.relation==='pocket'&&f.unfinished>1&&same(f.click,f.regionAnchor));
  const scene=readLegend(initial,{},[],{examples:true}) as {legend:Box;bodies:{cells:Point[];target:number}[]}|null;
  ensure(scene&&same(scene.legend,f.legend));
  const [l,t,r,b]=scene.legend;
  const stable=(rows:Rows)=>same(rows.slice(t,b+1).map(row=>row.slice(l,r+1)),initial.slice(t,b+1).map(row=>row.slice(l,r+1)));
  const match=(rows:Rows,p:{cells:Point[];target:number})=>p.cells.length&&p.cells.every(([u,v])=>rows[v]?.[u]===p.target);
  const left=scene.bodies.filter(p=>!match(x.publicBefore.frame,p));
  ensure(stable(x.publicBefore.frame)&&left.length===f.unfinished&&left.every(p=>p.target===f.target) &&
    left.filter(p=>p.cells.some(c=>same(c,f.click))&&same(f.regionCells,p.cells)).length===1);
  const i=x.publicAfter.frames.slice(0,-1).findIndex(rows=>stable(rows)&&scene.bodies.every(p=>match(rows,p)));
  ensure(i>=0);
  return prose('frame '+(i+1)+' shows '+ink(f.target,x.palette)+' in all '+left.length+' remaining regions, including the pocket clicked at '+at(f.click),
    'all '+scene.bodies.length+' regions now match the unchanged legend','the game confirmed level completion');
}

export function createContrastReading(){
  let last:Row|undefined, initial:Rows|undefined;
  return (x:Row):Reading=>{
    const prev=last;
    last=undefined;
    if(!x.choice?.evidence?.length)return {};
    const {command,choice,palette,publicBefore}=x;
    const before={command,choice,palette,publicBefore};
    const joined=prev && prev.sequence+1===x.sequence && prev.publicBefore.level===publicBefore.level &&
      prev.publicAfter.level===publicBefore.level && same(prev.publicAfter.frame,publicBefore.frame) &&
      same(prev.publicAfter.availableActionIds,publicBefore.availableActionIds);
    if(!joined)initial=publicBefore.frame;
    const k=choice.criterion;
    const intent=read(()=>{
      if(k==='nested-passage.opening-connection-and-room-clearance.v1')return passage(before);
      if(k==='prepared.recheck_witnessed_preview')return preview(before);
      if(k==='facets.reuse_extension')return extension(before).intent;
      if(k==='inventory-access.object-match-slot-and-reserve.v1' && joined && prev.choice.criterion===k)return reserve(before,prev);
      return {};
    });
    if(!x.publicAfter?.frames?.length||!same(x.publicAfter.frames.at(-1),x.publicAfter.frame))return intent;
    last=x;
    const observed=read(()=>{
      const g=x.receipt.nativeCheck;
      if(!g.matched)return {};
      if(k==='facets.reuse_extension' && g.reason==='face_effect_observed')return {result:extension(before).observed(x.publicAfter.frame)};
      if(k==='legend-recolor.example-correspondence.v1' && g.reason==='official_boundary' &&
          (x as Row&{officialCompletion?:boolean}).officialCompletion && initial)return {result:collective(x,initial)};
      return {};
    });
    return {...intent,...observed};
  };
}
