import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { symbolicDigest } from '../logos-engine/v6-hash.ts';
import { poseFamilyKey } from './pose-families.ts';
import type { FrontierContact } from './contact-frontier.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, check, count, input, noun, relate, sentences, site } from './reasoning-english.ts';

const actor = noun('piece', { modifier: 'controlled' });
const tile = (rows: NativeRows, [l,t,r,b]: NativeBox) => rows.slice(t,b+1).flatMap(row => row.slice(l,r+1));
const same = (a: number[], b: number[]) => a.length === b.length && a.every((v,i) => b[i] === v);

// An untested contact has no reusable push law. Locate both distinct patterns
// on the decision image and check that the proposed landing shows bare floor.
export function firstContactTest(c: FrontierContact, rows: NativeRows | undefined) {
  const s = c.project.steps[0], walk = !s?.role;
  const probe = c.project.steps[walk ? 1 : 0], p = c.decisionPremises?.[walk ? 1 : 0];
  if (!rows?.length || c.project.purpose !== 'test_contact' || c.acquired || c.priorContact || !c.actor
    || !c.origin || !c.pitch || !c.width || !s || !probe?.role || probe.role === c.actor || probe.boundary || probe.passenger
    || !p?.destinationOnFloor || !p.destinationFree || !p.oppositeStance || !p.refusalExcluded || p.actor !== probe.from
    || probe.to !== c.project.site || probe.to !== p.object || probe.placed === undefined || probe.placed !== p.objectDestination
    || !/^ACTION[1-4]$/.test(s.op) || !/^ACTION[1-4]$/.test(probe.op) || walk && (s.to !== probe.from
      || !c.decisionPremises?.[0]?.refusalExcluded || c.decisionPremises[0].actor !== s.from || s.boundary || s.passenger)) return;
  const sites = [s.from, ...(walk ? [s.to] : []), probe.to, probe.placed];
  if (!sites.every(n => Number.isSafeInteger(n) && n >= 0) || new Set(sites).size !== sites.length
    || probe.placed - probe.to !== probe.to - probe.from
    || !sites.every((n,i) => !i || Math.abs(n % c.width - sites[i-1]! % c.width)
      + Math.abs(Math.floor(n / c.width) - Math.floor(sites[i-1]! / c.width)) === 1)) return;
  const center = (n: number) => [c.origin[0] + n % c.width * c.pitch[0], c.origin[1] + Math.floor(n / c.width) * c.pitch[1]];
  const parts = geometricComponents(rows);
  const shape = (n: number, id: string) => {
    const [x,y] = center(n);
    const hits = parts.filter(({ bbox:[l,t,r,b], mask, color }) => l+r === x && t+b === y && mask.length > 1
      && symbolicDigest(poseFamilyKey({ bbox:[l,t,r,b], mask, palette_value:color })).slice(0,24) === id);
    return hits.length === 1 ? hits[0] : undefined;
  };
  const body = shape(s.from,c.actor), object = shape(probe.to,probe.role);
  if (!body || !object || body.color === object.color) return;
  const [l,t,r,b] = body.bbox;
  const box = (n: number): NativeBox => {
    const [x,y] = center(n);
    const dx = (x!-l-r)/2, dy = (y!-t-b)/2;
    return [l+dx,t+dy,r+dx,b+dy];
  };
  const source = body.bbox, part = box(probe.to), landing = box(probe.placed), stance = box(probe.from);
  if (!same([...object.bbox],[...part]) || ![stance,landing].every(bounds => bounds.every(Number.isSafeInteger)
    && bounds[0]>=0 && bounds[1]>=0 && bounds[2]<rows[0]!.length && bounds[3]<rows.length)
    || (r-l+1)*2 > c.pitch[0] || (b-t+1)*2 > c.pitch[1]) return;
  const floor = tile(rows,landing), piece = tile(rows,part), active = tile(rows,source);
  if (new Set(floor).size !== 1 || floor.includes(body.color) || floor.includes(object.color)
    || new Set(active).size < 2 || new Set(piece).size < 2 || walk && !same(tile(rows,stance),floor)) return;
  const at = (n: number) => site(n % c.width + 1, Math.floor(n / c.width) + 1);
  const move = action('move', { subject:noun('object', { location:at(probe.to) }), destination:{preposition:'to',term:at(probe.placed)}, tense:'can' });
  const proof = { walk, source, part, landing, stance, active, piece, floor, start:s.from, target:probe.from, site:probe.to, end:probe.placed, command:s.op };
  return { proof,
    why: walk ? action('reach', { object:at(probe.from), instrument:input(Number(s.op.slice(6))),
      purpose:action('test', {object:noun('contact', {article:undefined, with:noun('object',{ location:at(probe.to) })})}) })
      : sentences(action('show',{ subject:noun('cell',{location:at(probe.placed)}), object:noun('pattern',{of:noun('floor')}) }),
        action('use',{ object:input(Number(s.op.slice(6))), purpose:check(move) })),
    expected: walk ? check(relate('while', action('reach',{subject:actor,object:at(probe.from)}),
      action('stay',{subject:noun('object'),location:at(probe.to)})))
      : sentences(check(action('appear',{ subject:noun('pattern',{of:noun('object')}),location:at(probe.placed) })),
        check(action('reach',{subject:actor,object:at(probe.to)})))
  };
}

export function firstContactFinding(choice: CapturedChoiceRationale, receipt: DirectionalReturn, before: NativeRows, after: NativeRows) {
  const f = choice.facts.firstContact as NonNullable<ReturnType<typeof firstContactTest>>['proof'];
  const width = Number(choice.facts.width);
  if (!f || ![f.source,f.part,f.stance,f.landing].every(box => Array.isArray(box) && box.length === 4
      && box.every(n=>Number.isSafeInteger(n) && n>=0) && box[2]<before[0]!.length && box[3]<before.length)
    || ![f.active,f.piece,f.floor].every(p=>Array.isArray(p) && p.length>1)
    || new Set(f.floor).size!==1 || new Set(f.active).size<2 || new Set(f.piece).size<2 || same(f.active,f.piece)
    || !Number.isSafeInteger(width) || width <= 0 || choice.facts.purpose !== 'test_contact'
    || receipt.nativeCheck?.reason !== 'measure_prepared_return' || f.command !== 'ACTION'+receipt.command
    || !same(tile(before,f.source),f.active) || !same(tile(before,f.part),f.piece) || !same(tile(before,f.landing),f.floor)
    || !same(tile(after,f.source),f.floor) || !same(tile(after,f.landing),f.floor)
    || !same(tile(after,f.part),f.walk ? f.piece : f.active)
    || f.walk && (!same(tile(before,f.stance),f.floor) || !same(tile(after,f.stance),f.active))) return;
  const at = (n: number) => site(n % width + 1, Math.floor(n / width) + 1);
  const reached = action('reach',{subject:actor,object:at(f.walk ? f.target : f.site),tense:'past'});
  return f.walk ? sentences(reached, action('stay',{subject:noun('pattern',{of:noun('object'),location:at(f.site)}),state:'unchanged',tense:'past'}))
    : sentences(reached, action('stay',{subject:count('pixel',f.floor.length,f.floor.length),state:'unchanged',location:at(f.end),tense:'past'}),
      action('remain',{subject:noun('destination',{of:noun('object')}),state:'unknown'}));
}
