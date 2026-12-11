// Reader-facing projections of an already selected choice. No ranking is run here.
// Only the captured facts and public command enter this side of the boundary.
import { addressedCommandLabel } from './public-command-label.ts';
import { colorName } from './contact-discoveries.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';

export type Intent = { reason?: string; expectation?: string };
export type Command = { id: number; data?: { x?: number; y?: number } };
export type Point = readonly [number, number];
export type Choice = Pick<CapturedChoiceRationale, 'criterion' | 'facts' | 'evidence'>;
export function ensure(ok: unknown): asserts ok { if (!ok) throw new RangeError('Missing or conflicting choice fact'); }
export function project(read: () => Intent | undefined) {
  try { return read(); } catch (e) { if (e instanceof RangeError || e instanceof TypeError) return; throw e; }
}
export function natural(value: number) { ensure(Number.isSafeInteger(value) && value >= 0); return value; }
export function point(value: Point | string): Point {
  if (typeof value === 'string') {
    ensure(/^\d+,\d+$/.test(value));
    const [x,y] = value.split(',').map(Number);
    return [natural(x!), natural(y!)];
  }
  ensure(Array.isArray(value) && value.length === 2);
  return [natural(value[0]), natural(value[1])];
}
export function at(value: Point | string, scale = 1) {
  const [x,y] = point(value);
  return 'row ' + (1+y/scale) + ', column ' + (1+x/scale);
}
export function units(n: number, name: string, plural = name+'s') { return natural(n)+' '+(n===1 ? name : plural); }
export function prose(...parts: (string | false | undefined | null)[]) {
  return parts.filter(Boolean).map(p => String(p).replace(/^./, v => v.toUpperCase())+'.').join(' ');
}
export function key(c: Command) {
  return 'ACTION'+natural(c.id)+(c.data?.x == null ? '' : ':'+natural(c.data.x)+','+natural(c.data.y!));
}
export function name(k: string) {
  const label = addressedCommandLabel(k);
  ensure(label && /^ACTION(?:[1-57]|6:\d+,\d+)$/.test(k));
  return label;
}
export function ink(index: number, palette: readonly string[]) {
  ensure(palette[natural(index)]?.match(/^#[0-9a-f]{6}$/i));
  return colorName(index, palette);
}
export function list(parts: string[], conjunction = 'and') {
  ensure(parts.length && parts.every(Boolean));
  return parts.length === 1 ? parts[0]! : parts.slice(0,-1).join(', ')+' '+conjunction+' '+parts.at(-1);
}
type Target = { command: {action_ref:string; data:{x:number;y:number}}; shape: { area:number; color:number } };
type Trial = {
  depth:number; comparison:{ probe:string; alternative?:string; witnessedReturns:number; alternativeReturns:number;
    otherInputs:number; criterion:string; nearestAlternatives:{ action:string; returns:number }[] };
  target?: Target; peer?: Target;
};
function trial(f: Trial, k:string, c: Command, palette: readonly string[]): Intent | undefined {
  const {comparison:t, depth, target, peer} = f;
  const a = name(t.probe), b = t.alternative && name(t.alternative);
  const n = natural(t.witnessedReturns), m = natural(t.alternativeReturns);
  ensure(t.probe === key(c) && k.split('.')[1] === t.criterion && natural(depth) === depth);
  if (t.criterion === 'only') {
    ensure(!b && t.otherInputs === 0 && !t.nearestAlternatives.length && c.id < 5);
    if (depth) return {reason: prose('the nearest known board where '+a+' still needs a test is '+units(depth,'step')+' away',
      a+' is the only test left at that distance, so take the first known step back toward that board')};
  } else {
    ensure(b && b !== a && natural(t.otherInputs)>0 && t.nearestAlternatives.some(r=>r.action===t.alternative && r.returns===m));
  }
  const others = t.otherInputs>1 && units(t.otherInputs,'other input')+' remain to be tested on this board';
  const tie = n ? a+' and '+b+' have each been tested '+units(n,'time')+' in this comparison' : 'neither '+a+' nor '+b+' has been tested in this comparison';
  if (c.id===6 && t.criterion==='encounter_order' && target && peer && b) {
    const size = natural(target.shape.area), other = natural(peer.shape.area);
    ensure(n===m && other>0 && depth===0 && target.command.data.x===c.data?.x && target.command.data.y===c.data?.y);
    const piece = (p: Target) => 'the '+ink(p.shape.color,palette)+' shape at '+at([p.command.data.x,p.command.data.y]);
    ensure(t.alternative==='ACTION6:'+peer.command.data.x+','+peer.command.data.y);
    const pair=n===0?'neither shape has been tested in this comparison':'both shapes have been tested '+units(n,'time')+' in this comparison';
    const aim='look for a response at the click or elsewhere on the board';
    if(k==='input.encounter_order.input_order' && size===other)
      return {reason:prose(pair,'both have '+units(size,'pixel')+', so the test order puts '+piece(target)+' before '+piece(peer),aim,others)};
    if(k==='input.encounter_order.larger_shape' && size>other)
      return {reason:prose(pair,'test '+piece(target)+' first because its '+units(size,'pixel')+' outnumber the '+other+' in '+piece(peer),aim,others)};
    return;
  }
  if (c.id>4 || depth || (b && !/^ACTION[1-4]$/.test(t.alternative!))) return;
  let ranking:string;
  if (t.criterion==='only') ranking=a+' is the only remaining test in the current comparison';
  else if (k==='input.fewer_returns' && n<m) ranking='try '+a+' before '+b+' because this comparison has '+units(n,'test')+' of '+a+' against '+m+' of '+b;
  else if (k==='input.encounter_order.input_order' && n===m) ranking=tie+', so the test order puts '+a+' first';
  else return;
  return {
    reason:prose(ranking,'use '+a+' to find out which shape, if any, moves in this arrangement',others),
    expectation:prose('compare each shape before and after '+a,'look for a change in position or appearance and check whether the available commands change'),
  };
}
type Preview = { preview:{ from:Point; indicated:Point; command:string; basis:string;
  witness:{ command:string; arrived:Point; indicated:Point; arrivedBox:number[]; before:string; after:string } } };
type Controls = {command:string;available:string[];prior?:{command:string;color:number;from:number[];to:number[];displacement:Point}};
export function explorationIntent(choice:Choice, c:Command, palette:readonly string[]) {
  return project(() => {
    const {criterion:k,facts:f}=choice;
    ensure(choice.evidence.length);
    if (k.startsWith('input.')) return trial(f as Trial,k,c,palette);
    const a=name(key(c));
    if (k==='prepared.recheck_witnessed_preview') {
      const {preview:p}=f as Preview, w=p.witness;
      ensure(w.command===p.command && p.command===key(c) && w.before && w.after && w.before!==w.after);
      const [x,y]=point(w.indicated), [l,t,r,b]=w.arrivedBox;
      ensure(l!<=x/2 && x/2<=r! && t!<=y/2 && y/2<=b!);
      const when=p.basis==='observed_in_previous_level'?'in an earlier level':'earlier in this level';
      ensure(['observed_in_previous_level','observed_here'].includes(p.basis));
      return {reason:prose(when+', '+a+' brought a piece onto the spot marked at '+at(w.indicated,2),
        'try '+a+' again to see whether the marker now predicts a move from '+at(p.from,2)+' to '+at(p.indicated,2))};
    }
    if (k==='controls.first_unmeasured' || k==='controls.compare_observed_motion') {
      const {command,available,prior}=f as Controls;
      ensure(command===key(c) && available.includes(command) && new Set(available).size===available.length);
      if (!prior && k==='controls.first_unmeasured' && available[0]===command && available.length>1) {
        const rest=list(available.slice(1).map(name));
        return {reason:prose('start with '+a+', the first of '+units(available.length,'untested control')+' in the test order',
          'record which shape moves and how far so a later test of '+rest+' has a point of comparison')};
      }
      if (k!=='controls.compare_observed_motion' || !prior || prior.command===command) return;
      const axes = ['right','down'], reverse=['left','up'];
      const shifts=prior.displacement.map((d,i)=>{
        ensure(Number.isInteger(d) && prior.from[i]!+d===prior.to[i]! && prior.from[i+2]!+d===prior.to[i+2]!);
        return d ? units(Math.abs(d),'pixel')+' '+(d>0?axes[i]:reverse[i]) : '';
      }).filter(Boolean);
      const here=(box:number[])=>at([box[0]!,box[1]!]);
      return {reason:prose('after '+name(prior.command)+', the matching '+ink(prior.color,palette)+' outline appeared '+list(shifts)+' from its old position at '+here(prior.from),
        'try '+a+' to see whether the outline at '+here(prior.to)+' moves again or another shape responds')};
    }
  });
}
