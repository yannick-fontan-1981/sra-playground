import type { NativePoint as Point, NativeRows as Rows, NativeBox as Box } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale as Choice } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { TerminalTrial } from './terminal-contact.ts';
import {action,noun,site,sentences} from './reasoning-english.ts';

const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const mid=([x,y,u,v]:Box):Point=>[x+u,y+v];
const pt=([x,y]:Point)=>site(x/2+1,y/2+1,'pixel');
const valid=(v:unknown):v is number=>Number.isSafeInteger(v)&&Number(v)>=0;
const box=(b:unknown):b is Box=>Array.isArray(b)&&b.length===4&&b.every(valid)&&b[0]!<b[2]!&&b[1]!<b[3]!;
type Boards={before:Rows;after:Rows;frames?:readonly Rows[]};

// A transferred contact is a test. Require the whole visible patch at the
// translated centre in every frame, not the largest changed region.
export function observedTerminalMark(c:Choice,r:DirectionalReturn,{before,after,frames}:Boards){
  const t=c.facts.terminal as TerminalTrial|undefined, g=r.nativeCheck;
  const a=t?.contactBoxes?.piece, b=t?.contactBoxes?.marker;
  if(c.criterion!=='prepared.test_terminal_contact'||g?.family!=='sic_test_prepared_effects'
    ||g.reason!=='measure_prepared_return'||g.matched!==null||r.gameOver||r.restart||r.fromLevel!==r.toLevel
    ||r.clickPosition||!frames||frames.length<2||frames.length!==r.frameCount||!same(frames.at(-1),after)
    ||!t?.witness||!t.currentMotionWitness||t.distance!==1||t.op!=='ACTION'+r.command||c.facts.b!==t.op
    ||t.before!==c.capturedAt.observationRef||!c.evidence.includes(t.before)||!box(a)||!box(b)
    ||!same(mid(a),t.from)||!same(mid(b),t.to)||!same(t.goal,t.site)||!same(t.to,t.site)
    ||!Array.isArray(t.pitch)||!t.pitch.every(valid))return;
  const dx=b[0]-a[0],dy=b[1]-a[1],span=Math.abs(dx)+Math.abs(dy);
  if(!span||dx*dy||r.command!==(dx?dx>0?4:3:dy>0?2:1)
    ||dx!==b[2]-a[2]||dy!==b[3]-a[3]||span*2!==t.pitch[dx?0:1]
    ||span<=(dx?a[2]-a[0]:a[3]-a[1]))return;
  const width=before[0]?.length??0;
  if([before,...frames].some(m=>m.length!==before.length||m.some(l=>l.length!==width))
    ||Math.max(a[2],b[2])>=width||Math.max(a[3],b[3])>=before.length)return;
  const ink=before[a[1]]![a[0]], mark=before[b[1]]![b[0]];
  if(!valid(ink)||!valid(mark)||ink===mark)return;
  const filled=(m:Rows,[l,top,right,bottom]:Box,k:number)=>m.slice(top,bottom+1)
    .every(row=>row.slice(l,right+1).every(v=>v===k));
  if(!filled(before,a,ink)||!filled(before,b,mark)||!filled(after,b,ink)
    ||after.slice(a[1],a[3]+1).some(row=>row.slice(a[0],a[2]+1).includes(ink)))return;
  let previous=0,intermediate=false;
  for(const frame of [before,...frames]){
    const offsets=[];
    for(let n=0;n<=span;n++){
      const x=n*Math.sign(dx),y=n*Math.sign(dy);
      if(filled(frame,[a[0]+x,a[1]+y,a[2]+x,a[3]+y],ink))offsets.push(n);
    }
    if(offsets.length!==1||offsets[0]!<previous)return;
    previous=offsets[0]!;
    if(previous>0&&previous<span)intermediate=true;
  }
  if(!intermediate||previous!==span)return;
  return sentences(action('move',{subject:noun('piece',{ink}),origin:pt(t.from),tense:'past',
    destination:{preposition:'onto',term:noun('mark',{ink:mark,location:pt(t.site)})}}),
    action('advance',{subject:noun('level'),tense:'past',negative:true}));
}
