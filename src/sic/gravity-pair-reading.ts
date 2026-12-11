import type { NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import type { CoupledClarityFacts } from './choice-coupled-clarity.ts';
import type { CapturedChoiceRationale as Choice } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { isolatedReading } from './isolated-readings.ts';
import { publicActionLabels } from './public-command-label.ts';
import { action, count, noun, sentences, site, type Clause } from './reasoning-english.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { gravityClarityRationale, type GravityClarityFacts } from './choice-gravity-clarity.ts';
import type { GravityHistory, GravityView } from './reversible-gravity.ts';
import { sha256Bytes } from '../logos-engine/v6-hash.ts';

type Boards = {before:Rows; after:Rows; frames?:readonly Rows[]};
type Palette = readonly string[];
const same = (a:unknown,b:unknown) => JSON.stringify(a)===JSON.stringify(b);
const xy = ([x,y]:Point) => `(${x+1}, ${y+1})`;

// Reuse the native comparison and evidence checks from the two-square reader.
// For consecutive negative probes the meeting remains a question.
function probes(c:Choice, field:'reason'|'expectation', palette:Palette) {
  if (c.criterion!=='coupled_clarity.measure_direction' || !isolatedReading(c,field,palette)) return;
  const f=c.facts as unknown as CoupledClarityFacts;
  if (!Array.isArray(f.previous) || !Array.isArray(f.samples) || f.samples.length<2 || !f.untested) return;
  const [a,b]=f.sites.pieces, size=f.previous[0]![2]-a[1]+1;
  if (!f.retained) return;
  const command=publicActionLabels[f.input]!;
  if (field==='expectation')
    return `Track the top left corners of the two ${size}×${size} squares at pixels ${xy(a)} and ${xy(b)}. Does ${command} move either corner or change the gap between them?`;
  const tested=f.samples.map(s=>publicActionLabels[s.input]!);
  const list=tested.slice(0,-1).join(', ')+' and '+tested.at(-1);
  const next=f.untested.length===1 ? `${command} is the last untested direction.` : `${command} comes next in the test order.`;
  return `Both squares stayed put after ${list}. ${next} SIC is checking whether a direction can bring them closer together.`;
}


type Protective = {
  columns:number; actor:readonly number[]; tiles:string[]; at:number;
  layout:{phase:Point; pitch:number; actor:number; air:number; toggle:number; removable:number};
};
const natural=(v:unknown):v is number=>Number.isSafeInteger(v) && Number(v)>=0;
const point=(v:unknown):v is Point=>Array.isArray(v)&&v.length===2&&v.every(natural);
const cell=([x,y]:Point)=>`row ${y+1}, column ${x+1}`;
const rows=(n:number)=>Math.abs(n)+' row'+(Math.abs(n)===1?'':'s');
const fingerprint=(r:Rows)=>sha256Bytes(new TextEncoder().encode(JSON.stringify(r))).slice(0,16);

// The plan stores the landing in the original terrain coordinates. It may
// lie beyond the visible board. Never print such a row as a screen location.
function gravity(c:Choice) {
  if (!c.criterion?.startsWith('gravity_clarity.') || c.invalid || !c.facts || c.continuation || c.capturedAt?.stepIndex!==0
    || !Array.isArray(c.evidence) || c.evidence[0]!==c.capturedAt.observationRef) return;
  const f=c.facts as unknown as GravityClarityFacts, s=f.sites, scene=f.scene as GravityView|Protective;
  if (!scene || !s || !point(s.selected) || !Array.isArray(scene.tiles) || scene.at!==f.at
    || !natural(f.at) || !Number.isSafeInteger(f.landing) || Math.abs(f.direction)!==1 || !same(s.newSupports,[])) return;
  const local='layout' in scene, width=local ? scene.columns : scene.width, d=f.direction;
  const [tx,ty]=s.selected, selected=ty*width+tx, tile=scene.tiles[selected];
  if (!natural(width) || width<2 || tx>=width || !tile || !scene.tiles[f.at]) return;
  const start:Point=[f.at%width,Math.floor(f.at/width)], [x,y]=start;
  const end:Point=[(f.landing%width+width)%width,Math.floor(f.landing/width)], [u,v]=end;
  const height=scene.tiles.length/width;
  const target=cell(s.selected), dir:'down'|'up'=d===1?'down':'up', step=u>x?'Right':'Left';
  if (!natural(height) || (v-y)*d<0 || (f.frontier ? s.landing!==null : !point(s.landing) || !same(s.landing,end) || v>=height)
    || (s.support && (!point(s.support) || !same(s.support,[u,v+d]) || !s.supportPresentBefore))) return;
  if ([s.higherOpening,s.danger,s.visibleExit].some(t=>t!=null&&!point(t))) return;
  const native=gravityClarityRationale(f,c.evidence);
  if (!native || native.criterion!==c.criterion || !same(c.clause,native.clause) || !same(c.expected,native.expected)) return;
  const pitch=local?scene.layout.pitch:scene.pitch;
  if (!natural(pitch) || pitch<4 || pitch%2) return;
  const radius=pitch/2-1;
  const origin=local?scene.layout.phase:scene.origin;
  if (!point(origin)) return;
  const [ox,oy]=origin.map(z=>z<radius?z+pitch:z) as [number,number];
  let reason:string|undefined, expectation:string|undefined, guard:string|undefined;
  const click=f.edit?[ox+tx*pitch,oy+ty*pitch]:undefined;
  if (!f.edit && (tx!==u || ty!==y || Math.abs(x-u)!==1 || s.previousDirection!==d)) return;
  if (local) {
    if (d!==-1 || s.previousDirection!==d || !point(s.higherOpening) || f.routeBasis?.kind!=='higher_outlet') return;
    const opening=cell(s.higherOpening);
    if (f.edit==='air' && tile==='removable' && !f.frontier && s.support && tx===u && u===x && v<ty && ty<y) {
      expectation=`Watch column ${x+1} if the view scrolls. Does the tile at ${target} open? Look for the piece ${rows(y-v)} above its start, just below the support now at ${cell(s.support)}.`;
      guard='blocking_cell_opened';
    } else if (f.edit==='on' && tile==='off' && s.danger && tx===x-1 && ty===y-1 && f.landing===f.at
      && s.danger[0]===tx && s.danger[1]<ty && f.solidVerified) {
      reason=`Moving left now could send the piece up into the hazard at ${cell(s.danger)}. SIC first tries to make the tile at ${target} solid to stop the rise before it reaches the hazard.`;
      guard='protective_ceiling_solidified';
    } else if (!f.edit && tile==='air' && u===x-1 && v===y && s.support && scene.tiles[f.landing-width]==='on' && f.solidVerified) {
      reason=`The tile at ${cell(s.support)} is solid now. Left puts the piece directly under it, so it can cross toward the opening at ${opening} without rising here.`;
      guard='movement_stopped_under_solidified_ceiling';
    } else if (f.edit==='off' && tile==='on' && f.frontier && tx===u && u===x && ty===y-1 && same(s.higherOpening,end)) {
      reason=`The piece is directly below the opening at ${opening}. The tile at ${target} blocks the way. SIC clicks it to see if the piece can now rise through this column.`;
      guard='safe_ascent_beyond_edited_cell';
    } else return;
  } else {
    const distance=rows(v-y);
    if (f.edit==='invert') {
      if (tile!=='inverter' || f.unknownEdit || s.previousDirection!==-d || u!==x || !f.inversionEvidence?.length
        || !f.inversionEvidence.every(e=>c.evidence.includes(e))) return;
      const witness=f.inversionEvidence.some(e=>e!==c.capturedAt.observationRef);
      const why=witness ? 'A similar tile reversed the fall earlier.' : `The piece needs to go ${dir} instead of ${d===1?'up':'down'}.`;
      const act=`SIC clicks the tile at ${target}`;
      if (f.frontier) {
        if (v>=0 && v<height) return;
        reason=`${why} ${act} to send the piece ${dir} column ${u+1}, past the ${d===1?'bottom':'top'} of the view. The stop is out of sight.`;
        guard='reversal';
      } else if (s.support && v!==y) {
        const purpose=f.routeBasis?.kind==='protected'?' This prepares a protected stop.':f.routeBasis?.kind==='reachableStop'?' This is the first step toward an intermediate stop.':'';
        reason=`${why} ${act} so the piece can fall ${dir} to the support at ${cell(s.support)}.${purpose}`;
        expectation=`Follow the piece from ${cell(start)}. Does it travel ${distance} ${dir} and stop just ${d===1?'above':'below'} the support? Count against the terrain as the view scrolls.`;
      } else if (s.support && v===y && d===-1) {
        reason=`${why} ${act} to reverse the fall upward. The support at ${cell(s.support)} may keep the piece in place.`;
        expectation=`Does the tile at ${target} open? Track the piece at ${cell(start)} against the support above it. If they stay together, the direction will still need testing.`;
      } else return;
    } else if (!f.edit && d===-1 && v<y && !s.support && (tile==='air'||tile==='ceiling_open')) {
      if (f.frontier && v<0) {
        reason=`${step} takes the piece into column ${u+1}. The path above is clear to the edge, so rising there can reveal more terrain.`;
        guard='lateral';
      } else if (v===0 && !f.frontier) {
        reason=`${step} puts the piece in column ${u+1}, where it can rise to the top row. SIC expects a stop there before continuing.`;
        expectation=`Watch the move from column ${x+1} to ${u+1}. Does the piece rise ${distance} to the old top row? Follow the terrain as the view changes.`;
      } else return;
    } else return;
  }
  const command=click?6:u>x?4:3;
  return {reason,expectation,guard,command,click,f,scene,width,height,x,y,u,v,tx,ty,d,pitch,radius,ox,oy,dir};
}
type Plan=NonNullable<ReturnType<typeof gravity>>;

function finding(p:Plan,row:number) {
  const {u,v,y,d}=p, shift=v-row;
  return sentences(
    action('stop',{subject:noun('piece'),location:site(u+1,row+1),tense:'past'}),
    action('remain',{subject:noun('support'),location:site(u+1,row+d+1),state:'visible',tense:'past'}),
    ...(shift?[action('shift',{subject:noun('view'),object:count('row',Math.abs(shift)),manner:shift<0?'up':'down',tense:'past'})]:[]),
    ...(y!==v?[action('move',{subject:noun('piece'),extent:count('row',Math.abs(v-y)),manner:p.dir,tense:'past'})]:[]));
}

export function pairReading(c:Choice,field:'reason'|'expectation',palette:Palette=[]):string|undefined {
  if (field==='reason'||field==='expectation') return probes(c,field,palette) ?? gravity(c)?.[field];
}

// Match the same six-pixel actor, then align unchanged terrain. For a scroll
// beyond the whole screen the native alignment must also cite a known stop.
export function pairReturn(c:Choice,r:DirectionalReturn,b:Boards):Clause|undefined {
  const p=gravity(c), g=r.nativeCheck;
  if (!p?.guard || !g?.observationRef || g.family!=='sic_protect_gravity_route' || g.matched!==true
    || r.command!==p.command || !same(r.clickPosition,p.click) || r.restart || r.gameOver || r.toLevel!==r.fromLevel
    || r.fromLevel!==c.capturedAt.level || r.sequence!==c.capturedAt.sequence+1 || !b.frames?.length
    || b.frames.length!==r.frameCount || !same(b.frames.at(-1),b.after)) return;
  const ref=(s:string)=>/^(.+):epoch:(\d+):revision:(\d+):frame:([0-9a-f]{16})$/.exec(s);
  const a=ref(c.capturedAt.observationRef), z=ref(g.observationRef);
  if (!a || !z || a[1]!==r.sessionId || z[1]!==r.sessionId || a[2]!==z[2] || Number(a[2])!==r.fromLevel
    || Number(z[3])!==Number(a[3])+1 || a[4]!==fingerprint(b.before) || z[4]!==fingerprint(b.after)
    || z[4]!==g.boardFingerprint) return;
  const {width:w,height:h,scene,pitch,radius,ox,oy,x,y,u,v,d,tx,ty}=p;
  const parts=(board:Rows)=>geometricComponents(board).filter(k=>k.area===6 && k.bbox[2]-k.bbox[0]===1 && k.bbox[3]-k.bbox[1]===3);
  const actor=parts(b.before).find(k=>same(k.bbox,scene.actor));
  if (!actor) return;
  const matches=parts(b.after).filter(k=>k.color===actor.color);
  if (matches.length!==1) return;
  const [left,top,right]=matches[0]!.bbox;
  if (![left,right].includes(ox+u*pitch)) return;
  const phase=(top+radius)%pitch, origin=phase<radius?phase+pitch:phase;
  const row=(top+radius-origin)/pitch, shift=v-row;
  if (!natural(row) || row>=h || row+d<0 || row+d>=h) return;
  const patch=(board:Rows,i:number,j:number,base:number)=>{
    const cx=ox+i*pitch,cy=base+j*pitch;
    return board.slice(cy-radius,cy+radius+1).flatMap(line=>line.slice(cx-radius,cx+radius+1));
  };
  const before=(i:number,j:number)=>patch(b.before,i,j,oy);
  const after=(i:number,j:number)=>patch(b.after,i,j,origin);
  const stop=after(u,row+d), area=(pitch-1)**2;
  if (stop.length!==area || new Set(stop).size===1) return;
  const target=before(tx,ty), changed=after(tx,ty-shift);
  let anchors=0;
  for (let j=0;j<h;j++) if (j-shift>=0 && j-shift<h) for (let i=0;i<w;i++) {
    if (i===x&&j===y || i===u&&j===v || i===tx&&j===ty) continue;
    const original=before(i,j);
    if (!same(original,after(i,j-shift))) return;
    if (new Set(original).size>1) anchors++;
  }
  if ('layout' in scene) {
    const {air,toggle,removable}=scene.layout;
    if (anchors<6 || p.guard!==g.reason || actor.color!==scene.layout.actor) return;
    const solid=(tile:number[],ink:number)=>tile.filter(k=>k===ink).length===area-4;
    switch (p.f.edit) {
      case 'air': if (!solid(target,removable) || changed.length!==area || changed.some(k=>k!==air)) return; break;
      case 'on': if (solid(target,toggle) || !solid(changed,toggle)) return; break;
      case 'off': if (!solid(target,toggle) || ty-shift<h || !solid(stop,toggle)) return; break;
      default: if (!solid(stop,toggle)) return;
    }
  } else {
    const o=g.observationFacts as Record<string,unknown>|undefined;
    if (!o || o.schema!=='sic.aligned-fall.v1' || o.beforeRef!==c.capturedAt.observationRef || o.afterRef!==g.observationRef
      || o.start!==p.f.at || o.end!==row*w+u || o.shift!==shift || o.landing!==v || o.width!==w
      || o.selected!==ty*w+tx || o.inverted!==(p.guard==='reversal') || o.spreadInstead!==false) return;
    if (o.memory) {
      const m=p.f.memory as GravityHistory;
      const tile=m?.terrain?.[[u,m.rowOrigin+v+d].join(',')];
      if (g.reason!=='gravity_landing_confirmed_by_remembered_terrain' || !['wall','inverter'].includes(tile??'')) return;
      if (tile==='inverter' && stop.filter(k=>k===scene.inverterInk).length!==area-4) return;
    } else if (anchors<6 || g.reason!==(o.inverted?'reversed_fall_confirmed_by_terrain_alignment':'gravity_landing_confirmed_by_terrain_alignment')) return;
  }
  return finding(p,row);
}

export function pairResultText(c:Choice,clause:Clause,_palette:Palette=[]):string|undefined {
  if (clause.kind!=='sentences') return;
  const first=clause.clauses[0];
  if (first?.kind!=='action'||first.verb!=='stop'||first.location?.kind!=='site') return;
  const p=gravity(c), row=first.location.row-1;
  if (!p?.guard || !natural(row) || row>=p.height || !same(clause,finding(p,row))) return;
  const {u,v,y,tx,ty,d,dir}=p;
  const shift=v-row, end=cell([u,row]), target=cell([tx,ty]), support=cell([u,row+d]);
  const moved=`The view shifted ${rows(shift)} ${shift<0?'up':'down'}.`;
  if (p.f.edit==='on') return `The tile at ${target} turned solid. The piece stayed at ${end}. It can now try moving left under the new block.`;
  if (!p.f.edit && !p.f.frontier) return `The piece moved left to ${end} and stopped under the tile at ${support}. That tile held, so the piece can continue across.`;
  if (p.f.edit==='air') return `The tile opened. The piece rose ${rows(y-v)} to just below the support at ${support}. It still appears at ${end} because the view rose with it. The support blocks a further rise here.`;
  if (p.f.edit==='off') return `The piece rose ${rows(y-v)} to the old top row and stopped at ${end}, under the block at ${support}. The clicked tile scrolled out of sight. Its final state is unknown.`;
  const travel=p.f.edit?`The fall reversed. The piece moved ${rows(v-y)} ${dir}.`:`The piece moved ${u<p.x?'left':'right'} and rose ${rows(v-y)}.`;
  const basis=Math.abs(shift)>=p.height-1?' The landing matches previously mapped terrain.':'';
  return `${travel} ${moved} The piece stopped at ${end}, ${d===1?'above':'below'} the block at ${support}.${basis} The piece needs another way ${dir}.`;
}
