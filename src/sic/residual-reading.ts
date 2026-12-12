/** Compare the executed command with its own public return. This reader never
 * consults the game, next choice, legacy text or review registry. */
import { at, ensure, ink, key, list, name, natural, point, prose, units, type Command, type Choice, type Intent, type Point } from './intent-language.ts';
import type { NativeBox as Box, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import type { Board } from './physical-returns/index.ts';
import type { DirectionalReturn as Receipt } from './directional-return.ts';
import type { BranchAlignmentFacts } from './choice-branch-alignment-rationale.ts';
import type { FacetGrowthFacts } from './choice-facet-growth-rationale.ts';
import type { InventoryAccessFacts } from './choice-inventory-access-rationale.ts';
import type { LegendRecolorChoiceFacts } from './choice-legend-recolor-rationale.ts';
import type { MaskedPiecesChoice } from './choice-masked-pieces-rationale.ts';
import type { SlotTransferFacts } from './choice-slot-transfer-rationale.ts';
import { verifyStackedBranchLayout, type StackedBranchLayout } from './stacked-branch-layout.ts';
import { selectedRigidBodyVisible } from '../logos-engine/v6-selected-rigid-geometry.ts';
import { measure as readLegend } from '../logos-engine/v6-topological-recolor-geometry.ts';
import { measureChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { describeDisplacement, measureComponentTranslations } from './observed-translation.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';

type View = Board & { availableActionIds: readonly number[] };
type Example = { choice: Choice & { invalid?: unknown }; command: Command; publicBefore: View; publicAfter: View;
  receipt: Receipt; officialCompletion: boolean; palette: readonly string[];
  machineChecks: { capturedBeforeCommand: boolean; evidenceAvailableBeforeCommand: boolean } };
type Reading = Intent & { result?: string };
type Context = { first: Rows; last: Rows; frames: readonly Rows[]; won: boolean; palette: readonly string[];
  command: Command; guard: NonNullable<Receipt['nativeCheck']>; inputs: readonly number[] };
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const center=([x,y,u,v]:Box):Point=>[Math.floor((x+u)/2),Math.floor((y+v)/2)];
const aim=([x,y,u,v]:Box):Point=>[Math.round((x+u)/2),Math.round((y+v)/2)];
const cell=([row,col]:Point)=>at([col,row]);
const distance=([x,y]:Point,[u,v]:Point)=>Math.abs(x-u)+Math.abs(y-v);
const pixel=([x,y]:Point)=>'pixel ('+(x+1)+', '+(y+1)+')';
const click=(c:Command):Point=>{ ensure(c.id===6); return point([c.data!.x!,c.data!.y!]); };
function crop(rows:Rows,[x,y,u,v]:Box) {
  ensure(x<=u && y<=v && rows[y]?.[x]!==undefined && rows[v]?.[u]!==undefined);
  return rows.slice(y,v+1).flatMap(line=>line.slice(x,u+1));
}
function only<T>(items:T[]) { ensure(items.length===1); return items[0]!; }
const completed='the game recorded another completed level';

type MarkerPreview = {basis:string;from:Point;indicated:Point;command:string;peers:Point[];
  witness:{before:string;after:string;command:string;indicated:Point;arrived:Point;from:Point}};
function previousMarker(choice:Choice,command:Command){
  const p=choice.facts.preview as MarkerPreview;
  const w=p.witness;
  ensure(p.basis==='observed_in_previous_level' && choice.facts.rule==='subject_reaches_visible_indicator' &&
    p.command===key(command) && w.command===p.command && !same(w.from,w.arrived) && same(w.arrived,w.indicated) &&
    same(p.indicated,w.indicated) && !same(p.from,p.indicated) && choice.evidence.includes(w.before) && choice.evidence.includes(w.after));
  return p;
}
function arrival({first,last,won,guard,command,frames}:Context,choice:Choice) {
  const p=previousMarker(choice,command);
  const o=guard.observationFacts as {schema:string;status:string;from:Point;actual:Point;indicated:Point;peers:number;afterRef:string};
  ensure(!won && guard.experimentVerdict==='supported' && o.schema==='sic.preview-return.v1' && o.status==='realized'
    && o.afterRef===guard.observationRef && p.peers.length===0 && o.peers===0 && same(o.from,p.from)
    && same(o.actual,p.indicated) && same(o.indicated,p.indicated) && frames.length===1);
  const midpoint=([l,t,r,b]:Box)=>[l+r,t+b];
  const m=only(measureComponentTranslations(first,last,z=>z.area>1).filter(z=>same(midpoint(z.from.bbox),p.from)));
  ensure(same(midpoint(m.to.bbox),p.indicated) && geometricComponents(first).some(z=>same(z.bbox,m.to.bbox)));
  return prose('the piece at '+at(p.from,2)+' covered the marker at '+at(p.indicated,2)+' as predicted',
    'its outline and color matched at the new position','this supports using the marker to predict an arrival here');
}

// Pre-command comparisons never receive a returned frame or verdict.
function trial(choice: Choice, command: Command, palette: readonly string[]):Intent {
  const {criterion:k,facts:f}=choice;
  if(k==='prepared.recheck_witnessed_preview'){
    const p=previousMarker(choice,command);
    return {reason:prose('in an earlier level, the same command brought a piece to this kind of marker',
      name(p.command)+' to test whether the piece at '+at(p.from,2)+' reaches the indicated position at '+at(p.indicated,2))};
  }
  if (!k.startsWith('input.encounter_order.') || f.depth!==0) return {};
  const t=f.comparison as {probe:string;alternative:string;witnessedReturns:number;alternativeReturns:number;
    otherInputs:number;criterion:string;nearestAlternatives:{action:string;returns:number}[]};
  ensure(t.probe===key(command) && t.alternative!==t.probe && t.criterion==='encounter_order' &&
    t.nearestAlternatives.some(r=>r.action===t.alternative && r.returns===t.alternativeReturns));
  if(command.id===6){
    const target=f.target as {shape:{color:number};command:{data:{x:number;y:number}}};
    const p=click(command);
    ensure(same(target.command.data,command.data));
    return {expectation:prose('compare the '+ink(target.shape.color,palette)+' shape at '+pixel(p)+' with the surrounding board',
      'check for a change there or elsewhere, even briefly, and see whether the same commands remain available')};
  }
  if(k!=='input.encounter_order.input_order' || command.id>5 || t.alternative.match(/^ACTION[1-4]$/)) return {};
  ensure(!t.witnessedReturns && !t.alternativeReturns && natural(t.otherInputs)>0);
  const a=name(t.probe), b=name(t.alternative);
  return {reason:prose('neither '+a+' nor '+b+' has been tried in this comparison, so the test order puts '+a+' first',
      command.id===5?'test how this board responds to '+a:'use '+a+' to see which shape, if any, moves on this board',
      units(t.otherInputs,'other input')+(t.otherInputs===1?' remains':' remain')+' to be tested'),
    expectation:command.id!==5?undefined:prose('watch for a shape to move or change appearance after '+a+', even if the change lasts only one frame',
      'compare the available commands before and after the test')};
}

function alignment({first,last,guard,command,won}:Context, f:BranchAlignmentFacts) {
  const {step}=f, p=step?.piece, model=f.model as StackedBranchLayout;
  const before=f.positions as Point[], after=f.projection as Point[], targets=f.placements as Point[];
  ensure(!won && guard.matched && guard.reason==='observed_stacked_contributor_positions' && f.variant==='stacked'
    && step && p?.target && step.command==='ACTION'+command.id && model.bars.length===before.length && before.length===after.length
    && model.bars[model.carried] && model.width>0 && model.terminal>model.source[1]);
  const index=only(before.flatMap((pos,i)=>same(pos,p.from)?[i]:[]));
  ensure(same(p.target,targets[index]) && after.every((pos,i)=>i===index || same(pos,before[i])));
  const focused=(rows:Rows,positions:Point[])=>only(positions.flatMap((_,i)=>
    verifyStackedBranchLayout(rows,model,positions,i)?[i]:[]));
  const old=focused(first,before);
  ensure(focused(last,after)===index);
  const bar=p.shape==='marked'?'marked bar':'horizontal bar';
  if(f.phase==='select'){
    ensure(old!==index && same(before,after) && command.id===6);
    return prose('the highlight moved from '+at(before[old]!)+' to the '+bar+' at '+at(p.from),
      'all '+before.length+' bars stayed in place', 'the selected bar still needs to reach '+at(p.target));
  }
  ensure(f.phase==='move' && old===index && p.landing && same(p.landing,after[index]) && distance(p.from,p.landing)===1);
  const remaining=distance(p.landing,p.target);
  ensure(distance(p.from,p.target)===remaining+1 && f.moves===remaining+1);
  return prose('the '+bar+' moved from '+at(p.from)+' to '+at(p.landing)+(remaining?' as predicted':', its planned position'),
    'the other bars stayed in place',remaining>0 && 'the target at '+at(p.target)+' is now '+units(remaining,'step')+' away');
}

function submission({first,won,command,guard,palette}:Context, f:SlotTransferFacts) {
  const {contents,targets,referenceBoxes:boxes}=f;
  ensure(won && guard.matched && f.stage==='submit_completed_sequence' && key(command)===f.submit && boxes?.length
    && same(contents,targets) && contents.length>1);
  const links=targets.flatMap((t,i)=>typeof t==='string' && /^call:\d+$/.test(t)?[String(i+1)]:[]);
  if(links.length){
    ensure(targets.every(t=>typeof t==='number'||/^call:\d+$/.test(t)));
    return prose('at submission, all '+contents.length+' visible slots matched the reference, including the linked '+
      (links.length===1?'sequence in slot ':'sequences in slots ')+list(links),'after '+name(f.submit)+', '+completed);
  }
  ensure(boxes.length===contents.length);
  const order=boxes.map((box,i)=>{
    const value=targets[i];
    ensure(typeof value==='number' && crop(first,box).includes(value));
    return ink(value,palette);
  });
  return prose('at submission, '+(contents.length===2?'both':'all '+contents.length)+' slots matched the reference in order ('+list(order)+')',
    'after '+name(f.submit)+', '+completed);
}

function masked({first,frames,guard,won,command,palette}:Context, f:MaskedPiecesChoice & {movingIndex:number;before:Point[];from:Point;to:Point;finalFit:boolean}) {
  const {scene:{bodies,geometry,receptacle:goal},movingIndex:i}=f, body=bodies[i];
  ensure(won && guard.matched && f.kind==='move' && f.command===key(command) && f.finalFit && body && body.key===goal.key
    && same(f.to,goal.position) && distance(f.from,f.to)===1 && same(f.before[i],f.from) && f.before.length===bodies.length && same(goal.mask,body.mask));
  const visible=(rows:Rows,pos:Point)=>selectedRigidBodyVisible(rows,geometry,body,pos);
  const anchored=(rows:Rows)=>bodies.every((b,j)=>j===i || selectedRigidBodyVisible(rows,geometry,b,f.before[j]!));
  ensure(bodies.length>1 && visible(first,f.from) && !visible(first,f.to) && anchored(first));
  const frame=frames.findIndex(r=>visible(r,f.to) && !visible(r,f.from) && anchored(r));
  ensure(frame>=0);
  return prose('in frame '+(frame+1)+', the entire '+ink(body.color,palette)+' piece ('+units(body.mask.length,'cell')+
    ') fits the marked opening at '+at(f.to),'the other pieces are still where they were before this move',completed);
}

function assembled({first,last,won,guard,command,palette}:Context, f:FacetGrowthFacts) {
  const {worldBox:box,referenceBox:ref,expectedColoredPixels:mask}=f;
  ensure(!won && guard.matched && guard.reason==='face_effect_observed' && f.compound && same(click(command),f.click)
    && box && ref && mask?.length && Array.isArray(f.placements) && f.placements.length===natural(f.prefix)+natural(f.remainingUnits)
    && same(f.destination,f.placements[f.prefix]) && f.remainingUnits>0 && same(crop(first,ref),crop(last,ref)));
  const colors=new Set(mask.map(([,,v])=>v)), keys=new Set(mask.map(([x,y])=>x+','+y));
  ensure(colors.size>1 && keys.size===mask.length && mask.every(([x,y,v])=>x>box[0] && x<box[2] && y>box[1] && y<box[3] && last[y]?.[x]===v));
  for(const [y,row] of last.entries()) for(const [x,v] of row.entries()){
    if(x<=box[0] || y<=box[1] || x>=box[2] || y>=box[3]) ensure(first[y]![x]===v);
    else if(colors.has(v)) ensure(keys.has(x+','+y));
  }
  const {totalPixels,regions}=measureChangedRegions(first,last);
  const main=regions[0]; ensure(main && totalPixels>0);
  const [x,y,u,v]=main.box;
  const place=at([x,y])+' to '+at([u,v]);
  const changed=regions.length===1 ? 'the change spans '+place+' ('+units(totalPixels,'pixel')+')' :
    units(regions.length,'region')+' changed, the largest spanning '+place+' ('+units(main.pixels,'pixel')+')';
  const left=f.remainingUnits-1;
  const effect=f.empty?'the first piece':f.side?'the side extension':'the upward extension';
  const position=f.empty?' appeared at '+at([Math.min(...mask.map(p=>p[0])),Math.min(...mask.map(p=>p[1]))])+
    ' after the click at '+pixel(f.click!):' at '+pixel(f.click!);
  const result=effect+position+(f.empty?'. Its outline and colors match':' matches')+' the projection ('+
    list([...colors].map(v=>ink(v,palette)))+')';
  return prose(result,!f.empty && changed, left===0?'this completes the projected outline':
    units(left,'more piece')+(left===1?' is':' are')+' needed to match the reference');
}

type Region = {cells:Point[]; target:number};
function painted({first,last,frames,command,won,guard,palette}:Context,f:LegendRecolorChoiceFacts){
  ensure(!f.selecting && same(click(command),f.click) && guard.matched && (won || guard.reason==='legend_color_effect_observed'));
  const measured=readLegend(first,{},[],{examples:true}) as {bodies:Region[];legend:Box;wells:{cells:Point[];value:number}[]}|null;
  ensure(measured && same(measured.legend,f.legend));
  const {bodies,wells}=measured;
  const selected={cells:[...f.regionCells],target:f.target};
  ensure(selected.cells.length && selected.cells.some(p=>same(p,f.click)));
  const matches=(rows:Rows,r:Region)=>r.cells.every(([x,y])=>rows[y]?.[x]===r.target);
  const unchanged=(rows:Rows)=>same(crop(first,f.legend),crop(rows,f.legend))
    && wells.every(w=>w.cells.every(([x,y])=>rows[y]?.[x]===w.value));
  const unfinished=bodies.filter(b=>!matches(first,b));
  ensure(!matches(first,selected));
  const shade=ink(f.target,palette), where='the '+(f.relation==='pocket'?'pocket':'region')+' at '+pixel(f.click);
  if(won){
    const frame=frames.findIndex(r=>unchanged(r) && matches(r,selected) && bodies.every(b=>matches(r,b)));
    ensure(frame>=0 && bodies.length>1);
    return prose('in frame '+(frame+1)+', '+where+' is '+shade+' and all '+bodies.length+
      ' measured regions match their examples','the legend and color samples are unchanged',completed);
  }
  ensure(unchanged(last) && matches(last,selected));
  // Previously painted neighbours can merge with the selected region. In that case
  // report the observed color spread without inferring a new region identity.
  const changedPixels=measureChangedRegions(first,last);
  if(!bodies.some(b=>b.target===f.target && same(b.cells,f.regionCells))){
    const inside=selected.cells.filter(([x,y])=>first[y]?.[x]!==last[y]?.[x]).length;
    ensure(inside>0 && changedPixels.totalPixels>inside && last.every((line,y)=>line.every((v,x)=>first[y]?.[x]===v || v===f.target)));
    return prose(where+' turned '+shade,units(changedPixels.totalPixels-inside,'pixel')+' outside it also turned '+shade,
      'the legend and color samples stayed unchanged');
  }
  const changed=bodies.filter(b=>b.cells.some(([x,y])=>last[y]?.[x]!==first[y]?.[x]));
  ensure(changed.every(b=>b.target===f.target && matches(last,b)));
  const rest=unfinished.length-changed.length;
  return prose(where+' turned '+shade, changed.length===1?'no other measured region changed':
    units(changed.length-1,'other region')+' turned '+shade+' too, each matching its example',
    rest>0 && units(rest,'region')+(rest===1?' still needs':' still need')+' a different color');
}

function marker(before:Rows,after:Rows,from:Point,to:Point) {
  const [dr,dc]=[to[0]-from[0],to[1]-from[1]];
  ensure(distance(from,to)===1);
  const moves=measureComponentTranslations(before,after,p=>p.area>1 && !p.rectangular);
  const m=only(moves.filter(({from:{bbox:[l,t,r,b]},displacement:[x,y]})=>r-l===b-t && r>l && x===dc*(r-l+3) && y===dr*(b-t+3)));
  const [x,y,u,v]=m.from.bbox;
  ensure(m.from.area===2*((u-x)+(v-y)) && m.from.mask.every(([i,j])=>!i||!j||i===u-x||j===v-y));
  return m;
}
function inventory({first,last,frames,guard,command,won,palette}:Context, f:InventoryAccessFacts) {
  const {current:from,expected:to,objectIndex:id,inventoryBefore:a,inventoryAfter:b,slotBoxes:boxes}=f;
  ensure(f.input===key(command) && from);
  if(!won && !to && !f.interaction && f.kind==='source' && guard.matched===null && guard.reason==='compare_carrier_and_inventory_return'){
    const shifted=only(measureComponentTranslations(first,last,p=>p.area>1));
    const a=shifted.from.bbox,b=shifted.to.bbox;
    const {totalPixels,regions}=measureChangedRegions(first,last,[a,b]);
    ensure(totalPixels===1 && !same(a,b) && shifted.from.area>=4);
    const [x,y]=regions[0]!.box;
    return prose('after '+name(f.input)+', the same '+ink(shifted.from.color,palette)+' outline appeared at '+pixel([b[0],b[1]])+
      ' instead of '+pixel([a[0],a[1]])+' ('+describeDisplacement(shifted.displacement)+')',
      'outside those two areas, only the pixel at '+at([x,y])+' changed');
  }
  ensure(to && boxes?.length);
  if(won){
    ensure(guard.matched && (f.kind==='goal'||f.kind==='finish') && same(to,f.goal));
    const index=frames.findIndex(r=>{
      try {return !!marker(first,r,from,to);} catch (e) { if(e instanceof RangeError) return false; throw e; }
    });
    ensure(index>=0);
    return prose('frame '+(index+1)+' shows the controlled piece at the marked exit at '+cell(to)+
      ', with its old square at '+cell(from)+' changed',completed);
  }
  ensure(a && b && a.length===b.length && a.length===boxes.length);
  if(f.kind==='walk' && ((guard.matched===false && guard.reason==='inventory_route_return_contradicted') ||
    (guard.matched && guard.reason==='inventory_route_return_observed'))){
    ensure(f.opaqueDisplay && f.meterAt && f.beforeEnergy && f.afterEnergy && f.beforeEnergy-f.afterEnergy===1);
    marker(first,last,from,to);
    const [x,y]=f.meterAt, color=first[y]![x]!, blank=first[y]![x-1];
    const reserve=(rows:Rows,n:number)=>rows[y]?.[x-1]===blank && rows[y]?.[x+n]===blank &&
      rows[y]?.slice(x,x+n).every(v=>v===color);
    ensure(color!==blank && reserve(first,f.beforeEnergy) && reserve(last,f.afterEnergy));
    return prose('the piece reached '+cell(to)+' and the reserve fell from '+f.beforeEnergy+' to '+f.afterEnergy+' as predicted',
      !guard.matched && 'the full route check still failed','the inventory display is obscured, so this view cannot establish what the piece carries');
  }
  ensure(guard.matched && id!==undefined && f.objectColor!==undefined);
  const obj='the '+ink(f.objectColor,palette)+' object';
  const slot=(i:number)=>'slot '+(i+1)+' at '+pixel(center(boxes[i]!));
  if(f.kind==='unlock'){
    ensure(guard.reason==='inventory_key_retained_after_unlock' && same(a,b) && same(to,f.crossing));
    marker(first,last,from,to);
    const i=only(a.flatMap((v,i)=>v===id?[i]:[]));
    const was=crop(first,boxes[i]!);
    ensure(same(was,crop(last,boxes[i]!)));
    if(!f.opaqueDisplay) ensure(was.includes(f.objectColor));
    return prose('the piece entered the passage at '+cell(to),
      f.opaqueDisplay?'the crossing check supports keeping '+obj+', although the slot is obscured':
      obj+' stayed in '+slot(i));
  }
  ensure(guard.reason==='inventory_route_return_observed' && same(from,to) && (f.kind==='deposit'||f.kind==='pick'));
  const take=f.kind==='pick', i=only(a.flatMap((v,j)=>v!==b[j]?[j]:[]));
  ensure(a[i]===(take?null:id) && b[i]===(take?id:null));
  const old=crop(first,boxes[i]!), now=crop(last,boxes[i]!);
  ensure(!same(old,now));
  if(f.opaqueDisplay){
    return prose('at '+cell(from)+', the transfer check supports '+(take?'putting '+obj+' in slot '+(i+1):
      'leaving '+obj+' on the floor and freeing slot '+(i+1)), 'the slot itself is obscured, so its contents cannot be read directly');
  }
  if(take && !(now.includes(f.objectColor))){
    const newColors=[...new Set(now.filter(v=>!old.includes(v)))];
    const shade=ink(only(newColors),palette);
    return prose('the transfer check confirms that the object from '+cell(from)+' reached '+slot(i),
      'the new symbol is '+shade+', so its color alone cannot identify the object');
  }
  ensure((take?now:old).includes(f.objectColor) && !(take?old:now).includes(f.objectColor));
  return prose(take?obj+' from '+cell(from)+' appeared in the previously empty '+slot(i):
    obj+' was placed on the floor at '+cell(from)+', leaving '+slot(i)+' empty',
    boxes.length>1 && boxes.every((box,j)=>i===j || same(crop(first,box),crop(last,box))) &&
      (boxes.length===2?'the other slot stayed unchanged':'the other slots stayed unchanged'));
}

type Chase = {input:string;actor:Point;rivals:Point[];to:Point;rivalNext?:Point};
function chase({first,last,frames,guard,command,won}:Context, f:Chase){
  ensure(!won && key(command)===f.input && distance(f.actor,f.to)===1 && f.rivals.length);
  const dx=f.to[0]-f.actor[0], dy=f.to[1]-f.actor[1];
  const shifts=measureComponentTranslations(first,last,p=>p.area>1);
  const actor=only(shifts.filter(({from:{bbox:[l,t,r,b],mask,area}})=>r>l && r-l===b-t && area===4*(r-l)
    && mask.every(([x,y])=>!x||!y||x===r-l||y===b-t)));
  const [l,t,r]=actor.from.bbox, pitch=r-l+1;
  const origin=([x,y]:Point):Point=>[l+(x-f.actor[0])*pitch,t+(y-f.actor[1])*pitch];
  const rivals=geometricComponents(first);
  ensure(f.rivals.every(p=>rivals.some(z=>z.area===pitch*pitch && same(z.bbox.slice(0,2),origin(p)))));
  const [a,b]=actor.displacement, actual=point([f.actor[0]+a/pitch,f.actor[1]+b/pitch]);
  const reached=frames.findIndex(frame=>{
    const copies=geometricComponents(frame).filter(p=>p.color===actor.from.color && same(p.mask,actor.from.mask));
    return copies.length===1 && same(copies[0]!.bbox.slice(0,2),origin(f.to));
  });
  ensure(reached>=0);
  if(guard.reason==='survival_projection_contradicted' && guard.matched===false){
    ensure(a*dx+b*dy>pitch && a*dy===b*dx);
    return prose('the outlined piece reached the predicted square at '+at(f.to)+' in frame '+(reached+1),
      'the settled board shows the same outline farther along at '+at(actual),
      'that position differs from the prediction, so SIC stopped to reassess');
  }
  ensure(guard.matched && guard.reason==='both_corridor_landings_confirmed' && same(f.to,actual)
    && f.rivals.length===1 && f.rivalNext && shifts.some(m=>m.from.area===pitch*pitch
      && same(m.from.bbox.slice(0,2),origin(f.rivals[0]!)) && same(m.to.bbox.slice(0,2),origin(f.rivalNext!))));
  return prose('both predictions held','the controlled piece reached '+at(actual)+' and the rival reached '+at(f.rivalNext),
    'their separation changed from '+distance(f.actor,f.rivals[0]!)+' to '+units(distance(actual,f.rivalNext),'cell step'));
}
type Trial = {command?:string;strategy?:string;slots?:number;openings?:Box[];
  comparison?:{probe:string};depth?:number;target?:{box?:Box;shape?:{color:number}}};
function inputResult({first,last,frames,command,guard,inputs,palette,won}:Context,f:Trial) {
  ensure(!won && guard.matched===null);
  const cavity=guard.reason==='observe_slide_and_stop' && f.command===key(command);
  ensure(cavity || (guard.reason==='observed_public_input_return' && f.comparison?.probe===key(command) && f.depth===0));
  const op=name(key(command));
  const {regions,totalPixels}=measureChangedRegions(first,last);
  const inputsHeld='the same '+units(inputs.length,'command')+' remained available';
  if(!totalPixels && frames.every(r=>same(r,first))){
    if(cavity && f.slots && f.openings?.length===f.slots){
      ensure(f.openings.every(box=>same(crop(first,box),crop(last,box))));
      return prose('after '+op+', the entire board matched the starting view, including all '+f.slots+' candidate openings',
        'the recorded '+(frames.length===1?'frame does':'frames do')+' not show whether a piece entered an opening during the move');
    }
    return prose('after '+(command.id===6?'the click at '+pixel(click(command)):op)+', '+(frames.length===1?'the only returned frame':'every returned frame')+' matched the starting board',
      inputsHeld, cavity?'this leaves open whether '+op+' can slide a piece in another arrangement':
      'this test found no visible response to '+op+' in this arrangement');
  }
  const main=regions[0]; ensure(main);
  const [x,y,u,v]=main.box;
  const start=at([x,y]), end=at([u,v]), other=regions.length-1;
  const old=crop(first,main.box), next=crop(last,main.box);
  const changed=old.flatMap((color,i)=>color===next[i]?[]:[[color,next[i]!] as const]);
  const uniform=changed.length===main.pixels && changed.every(pair=>same(pair,changed[0]));
  const where=main.pixels===1?'one pixel at '+start:units(main.pixels,'connected pixel')+' between '+start+' and '+end;
  const summary=where+' changed'+(uniform?' from '+ink(changed[0]![0],palette)+' to '+ink(changed[0]![1],palette):'');
  const rest=other>0 && units(other,'other region')+' changed';
  const shifts=measureComponentTranslations(first,last,p=>p.area>=4&&p.area*4<first.length*first[0]!.length);
  if(!cavity && shifts.length && command.id!==6)return;
  if(command.id===6){
    const box=f.target?.box, p=click(command);
    ensure(box && p[0]>=box[0] && p[1]>=box[1] && p[0]<=box[2] && p[1]<=box[3]);
    const local=measureChangedRegions(first,last,[],box).totalPixels;
    const earlier=frames.slice(0,-1).some(r=>!same(crop(first,box),crop(r,box)));
    const focus='the area around '+pixel(p);
    const evidence=local ? local+' of '+totalPixels+' changed pixels fell within the box around the click at '+pixel(p) :
      earlier ? focus+' changed briefly but returned to its starting appearance':focus+' stayed unchanged throughout';
    const changes=shifts.length && shifts.every(p=>same(p.displacement,shifts[0]!.displacement));
    const shifted=changes ? units(shifts.length,'outline')+(shifts.length===1?' has a match':' have matches')+' shifted '+
      describeDisplacement(shifts[0]!.displacement):undefined;
    return prose(evidence,summary,rest,shifted,inputsHeld);
  }
  if(shifts.length){
    const groups=new Map<string,typeof shifts>();
    for(const shift of shifts){
      const delta=describeDisplacement(shift.displacement);
      groups.set(delta,[...groups.get(delta)??[],shift]);
    }
    const changes=[...groups].map(([direction,items])=>{
      const m=items[0]!, start=pixel([m.from.bbox[0],m.from.bbox[1]]);
      return items.length===1?'the '+ink(m.from.color,palette)+' shape at '+start+' has a match '+direction:
        items.length+' shapes, including the '+ink(m.from.color,palette)+' one at '+start+', have matches '+direction;
    });
    ensure(cavity && groups.size<=3);
    const motion=prose(...changes,'direct control by '+op+' remains unclear');
    if(!f.slots && f.strategy==='learn_slide_control')return motion;
    ensure(f.openings?.length && f.slots===f.openings.length && guard.experimentVerdict==='undecided');
    const altered=f.openings.filter(b=>!same(crop(first,b),crop(last,b)));
    const n=altered.length;
    ensure(n>0 && n<f.slots);
    return motion+' '+prose(units(n,'candidate opening')+' changed '+(n===1?'at ':'including the one at ')+pixel(center(altered[0]!))+
      ', while '+(f.slots-n)+' stayed the same','entry into an opening remains unconfirmed');
  }
  return prose('after '+op+', '+summary,rest,inputsHeld,
    cavity?'no unique shift of a matching piece could be established':'these changes alone do not establish which shape the command controls');
}

// Follow a single compact patch from the source. Stop at an unresolved fork
// or a missing frame and never turn proximity alone into observed contact.
type Aim={source:Box;peer:Box;point?:Point;action?:{action_ref:string;data:{x:number;y:number}}};
function trajectory({first,frames,command,guard,won}:Context, f:Aim){
  const p=click(command);
  ensure(same(p,f.point) || (f.action?.action_ref===key(command).split(':')[0] && same(command.data,f.action?.data)));
  const parts=geometricComponents(first);
  const source=only(parts.filter(v=>same(v.bbox,f.source)));
  const peer=only(parts.filter(v=>same(v.bbox,f.peer)));
  const [l,t,r,b]=f.source;
  const target=new Set(peer.mask.map(([x,y])=>(x+f.peer[0])+','+(y+f.peer[1])));
  const span=Math.max(r-l,b-t)+1;
  const tracked=new Set<string>();
  let closest:{gap:number;at:Point;frame:number}|undefined;
  let previous=center(source.bbox), lastInk:number|undefined, area:number|undefined;
  for(const [i,frame] of frames.entries()){
    const nearby=geometricComponents(frame).filter(part=>{
      const [x,y,u,v]=part.bbox;
      const size=area??source.area;
      return (lastInk===undefined || part.color===lastInk) && part.area>=size/2 && part.area<=size*2 &&
        Math.max(u-x,v-y)<=span && (i ? distance(previous,center(part.bbox))<=span+1 :
          Math.max(0,l-u,x-r)+Math.max(0,t-v,y-b)<=Math.ceil(span/2)) &&
        !parts.some(old=>old.color===part.color && same(old.bbox,part.bbox) && same(old.mask,part.mask));
    });
    if(nearby.length!==1)break;
    const piece=nearby[0]!, [x,y]=piece.bbox;
    area??=piece.area; lastInk??=piece.color;
    previous=center(piece.bbox);tracked.add(previous.join(','));
    let gap=Infinity;
    for(const [dx,dy] of piece.mask)for(const [px,py] of peer.mask){
      gap=Math.min(gap,Math.hypot(x+dx-f.peer[0]-px,y+dy-f.peer[1]-py));
    }
    if(!closest || gap<closest.gap)closest={gap,at:aim(piece.bbox),frame:i+1};
    if(!piece.mask.some(([dx,dy])=>target.has((x+dx)+','+(y+dy)))) continue;
    ensure(won && guard.matched && tracked.size>=4);
    return prose('the animation traces a path from near '+pixel(aim(f.source))+' to the target near '+pixel(aim(f.peer)),
      'in frame '+(i+1)+', the moving shape overlaps pixels the target occupied before the click',completed);
  }
  ensure(!won && guard.matched===false && guard.reason==='projected_trajectory_did_not_complete_contact' && tracked.size>=4 && closest);
  const gap=Number(closest.gap.toFixed(1));
  return prose('the closest verified approach was in frame '+closest.frame+', near '+pixel(closest.at),
    'the moving shape was still '+gap+(gap===1?' pixel':' pixels')+' from the target’s earlier outline near '+pixel(aim(f.peer)),
    'the test did not confirm contact and the level stayed the same');
}

function read(c:Context,choice:Choice){
  const {criterion:k,facts:f}=choice;
  if(k==='prepared.recheck_witnessed_preview')return arrival(c,choice);
  if(k==='branch-alignment.flow-geometry-and-placement-access.v1')return alignment(c,f as unknown as BranchAlignmentFacts);
  if(k==='slots.submit_completed_sequence')return submission(c,f as unknown as SlotTransferFacts);
  if(k==='masked-pieces.route-vacancy-and-control-test.v1')return masked(c,f as unknown as Parameters<typeof masked>[1]);
  if(k.startsWith('facets.'))return assembled(c,f as unknown as FacetGrowthFacts);
  if(k==='legend-recolor.example-correspondence.v1')return painted(c,f as unknown as LegendRecolorChoiceFacts);
  if(k==='inventory-access.object-match-slot-and-reserve.v1')return inventory(c,f as unknown as InventoryAccessFacts);
  if(k.startsWith('survival.'))return chase(c,f as unknown as Chase);
  if(k.startsWith('animation_contact.'))return trajectory(c,f as unknown as Aim);
  if(k.startsWith('input.') || k==='cavity-access.measured-stop-or-contrasting-control.v1')return inputResult(c,f as Trial);
}

export function residualReading(x:Example):Reading{
  const {choice,command,publicBefore:b,publicAfter:d,receipt:r,machineChecks:m,palette,officialCompletion:won}=x;
  const reading:Reading={};
  if(!choice?.evidence?.length || choice.invalid || !m?.capturedBeforeCommand || !m.evidenceAvailableBeforeCommand) return reading;
  try { Object.assign(reading,trial(choice,command,palette)); }
  catch(e){if(!(e instanceof RangeError || e instanceof TypeError))throw e;}
  try{
    const guard=r.nativeCheck, first=b.frame, last=d.frame, frames=d.frames;
    ensure(guard?.observationRef && guard.experimentVerdict!=='refuted' && r.command===command.id && !r.restart && !r.gameOver
      && r.fromLevel===b.level && r.toLevel===d.level && frames.length>0 && r.frameCount===frames.length
      && same(frames.at(-1),last) && b.availableActionIds.includes(command.id)
      && first.length>0 && first[0]?.length && frames.every(a=>a.length===first.length && a.every((row,y)=>row.length===first[y]?.length)));
    if(command.id===6)ensure(same(r.clickPosition,click(command)));
    if(won)ensure(guard.reason==='official_boundary' && d.levelsCompleted===b.levelsCompleted+1);
    else ensure(guard.reason!=='official_boundary' && b.level===d.level && b.levelsCompleted===d.levelsCompleted &&
      d.state==='NOT_FINISHED' && same(b.availableActionIds,d.availableActionIds));
    const result=read({first,last,frames,guard,won,palette,command,inputs:b.availableActionIds},choice);
    if(result)reading.result=result;
  }catch(e){if(!(e instanceof RangeError || e instanceof TypeError))throw e;}
  return reading;
}
