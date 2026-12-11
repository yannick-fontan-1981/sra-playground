// Relate a landing to the *captured* next interaction, including when it is
// outside the issued prefix. Only the observation side reads returned frames.
import { at, ensure, ink, key, list, name, natural, point, prose, units, type Point } from './intent-language.ts';
import type { Sample, Reading } from './return-evidence.ts';
import type { PullCircuitPlan } from './observed-pull-circuits.ts';

type RecordOfMove = Sample & {officialCompletion?:boolean};
type Before = Pick<Sample,'command'|'palette'|'choice'|'publicBefore'>;
type Rows = Sample['publicBefore']['frame'];
type Site = string;
type Pose = PullCircuitPlan['start'];
type Leg = PullCircuitPlan['steps'][number];
type Gate = PullCircuitPlan['field']['gates'][number];
type Circuit = {
  before:Pose; step:Leg; next?:Leg; nextBefore?:Pose; stance?:Site; marks:Site[];
  effect:{opened:Gate[];closed:Gate[];bodies:Site[];pressed:Site[];released:Site[]};
  goal:Site; grid:{phase:Point;pitch:number}; futurePiece?:Site; revelation?:Pose[];
  routeEvidence?:PullCircuitPlan['routeEvidence']; segmentRemaining:number;
};
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const direction:Record<string,Point>={ACTION1:[0,-1],ACTION2:[0,1],ACTION3:[-1,0],ACTION4:[1,0]};
function slide(site:Site,delta:Point,n=1){
  const [u,v]=point(site);
  return [u+n*delta[0],v+n*delta[1]].join(',');
}
const along=(site:Site,cmd:string,n=1)=>slide(site,direction[cmd]!,n*3);
function cell(site:Site){
  const [u,v]=point(site);
  return at([Math.floor(u/3),Math.floor(v/3)]);
}
// These are the cross and rim glyphs of the measured three-pixel grid.
// No absolute pigment, board origin or level is part of their recognition.
function tile(rows:Rows,site:Site) {
  const [u,v]=point(site);
  const pixels=rows.slice(v,v+3).flatMap(r=>r.slice(u,u+3));
  ensure(pixels.length===9);
  return pixels;
}
const arms=[1,3,5,7];
const corners=[0,2,6,8];
function actor(t:number[]){
  const color=t[4]!;
  ensure(arms.filter(i=>t[i]===color).length===3&&corners.every(i=>t[i]!==color));
  return color;
}
function load(t:number[]){
  ensure(arms.every(i=>t[i]===t[1])&&t[4]!==t[1]);
  return [t[1],t[4]];
}
function safely<T>(read:()=>T){
  try {return read()} catch(e){if(!(e instanceof RangeError||e instanceof TypeError))throw e;}
}
function settled(x:RecordOfMove) {
  ensure(x.receipt.nativeCheck.matched!==false);
  const rows=x.officialCompletion?x.publicAfter.frames[0]:x.publicAfter.frame;
  ensure(rows);
  return rows;
}
function landing(x:RecordOfMove,from:Site,to:Site){
  const rows=settled(x);
  ensure(actor(tile(x.publicBefore.frame,from))===actor(tile(rows,to)));
  return rows;
}
function finish(x:RecordOfMove,from:Site,to:Site){
  ensure(x.officialCompletion);
  landing(x,from,to);
  return prose('the controlled piece reached the exit at '+cell(to),'the game confirmed completion of this level');
}

function separation(x:Before){
  const f=x.choice.facts as {command:string;actor:Site;target:Site;departure:Site;patternCount:number};
  const cmd=key(x.command), rows=x.publicBefore.frame;
  ensure(f.command===cmd&&f.actor===f.departure&&along(f.target,cmd)===f.actor&&natural(f.patternCount)>0);
  actor(tile(rows,f.actor));
  const pattern=load(tile(rows,f.target));
  return {
    reason:prose(name(cmd)+' leaves a gap beside the object at '+cell(f.target),
      'moving away tests whether the object follows into that gap'),
    expectation:prose('watch the object and the square being vacated at '+cell(f.actor),
      'does the object follow or stay put').replace(/\.$/,'?'),
    observe:(r:RecordOfMove)=>{
      const after=landing(r,f.actor,along(f.actor,cmd));
      ensure(same(pattern,load(tile(after,f.actor)))&&!same(pattern,safely(()=>load(tile(after,f.target)))));
      return prose('the object’s pattern shifted into the vacated square at '+cell(f.actor),
        'this supports trying another pull in the same direction');
    }
  };
}
type Arrangement={actor:Site;arrangement:string};
type Contact={before:Arrangement;after:Arrangement;input?:string;command?:{action_ref:string}};
type Placement={step:Contact;motion:string;covered:number;moved:Site|null;marks:Site[];gained:Site[];next?:Contact;nextBody?:Site};
function placement(x:Before) {
  const f=x.choice.facts as unknown as Placement;
  const {step:{before,after,command},marks}=f, cmd=key(x.command), rows=x.publicBefore.frame;
  ensure(f.motion==='pull'&&command?.action_ref===cmd&&after.actor===along(before.actor,cmd)&&marks.length);
  const old=before.arrangement.split(';'),now=after.arrangement.split(';');
  const held=marks.filter(m=>old.includes(m));
  ensure(held.length===f.covered&&held.every(m=>now.includes(m))&&old.length===now.length);
  actor(tile(rows,before.actor));
  const gained=marks.filter(m=>now.includes(m)&&!old.includes(m));
  ensure(same(gained,f.gained)&&gained.length<=1);
  const from=along(before.actor,cmd,-1);
  const moved=old.includes(from);
  ensure((moved?before.actor:null)===f.moved);
  ensure(same(old.map(k=>k===from?before.actor:k).sort(),now.slice().sort()));
  const target=marks.includes(before.actor);
  const place='the control at '+cell(before.actor);
  const pattern=moved?load(tile(rows,from)):undefined;
  const kept=held.length?(held.length===1?'control already held':units(held.length,'control')+' already held'):null;
  let reason:string;
  if(moved&&target){
    reason=prose(name(cmd)+' lets the piece at '+cell(from)+' take over '+place,
      kept&&'the '+kept+' should remain covered');
  }else if(moved&&f.next&&f.nextBody===before.actor){
    const n=f.next, action=n.input??n.command?.action_ref;
    ensure(action&&n.before.arrangement.split(';').includes(before.actor)&&along(before.actor,action)===n.before.actor&&
      along(n.before.actor,action)===n.after.actor&&n.after.arrangement.split(';').includes(n.before.actor));
    const immediate=n.before.actor===after.actor;
    const next=immediate?'from there, ':'once the controlled piece reaches '+cell(n.before.actor)+', ';
    reason=prose(name(cmd)+' pulls the piece from '+cell(from)+' into the square being vacated',
      next+name(action)+' could pull it '+(marks.includes(n.before.actor)?(immediate?'onto the control at '+cell(n.before.actor):'onto that control'):'again'),
      kept&&'the '+kept+' should remain covered');
  }else if(!moved&&held.length===marks.length){
    reason=prose('all '+held.length+' controls now have a piece on them',
      name(cmd)+' advances to '+cell(after.actor)+' without pulling any piece off its control');
  }else ensure(!moved&&marks.includes(after.actor));
  return {
    reason:reason!,
    expectation:moved&&target?prose('check that the controlled piece reaches '+cell(after.actor),
      'the other piece should stay on the control it takes over'):undefined,
    observe:(r:RecordOfMove)=>{
      ensure(target&&moved||!moved&&marks.includes(after.actor));
      const rejected=r.receipt.nativeCheck;
      const interrupted=!moved&&rejected.matched===false&&rejected.reason==='coverage_pull_contradicted';
      const out=interrupted?r.publicAfter.frame:landing(r,before.actor,after.actor);
      ensure(actor(tile(rows,before.actor))===actor(tile(out,after.actor)));
      for(const m of held)ensure(same(tile(rows,m),tile(out,m)));
      const total=held.length+gained.length;
      if(moved){
        ensure(same(load(tile(out,before.actor)),pattern)&&!same(pattern,safely(()=>load(tile(out,from)))));
        return prose('the controlled piece reached '+cell(after.actor),'the following piece took over '+place,
          total===1?'one of the '+marks.length+' controls now holds a movable piece':total+' of '+marks.length+' controls now hold movable pieces');
      }
      const patches=changedTiles(rows,out,before.actor,[before.actor,after.actor]);
      ensure(patches.length===1);
      const k=patches[0]!, oldGate=tile(rows,k),gate=tile(out,k);
      ensure(corners.every(i=>oldGate[i]===gate[i])&&arms.every(i=>oldGate[i]===oldGate[0]&&gate[i]===gate[4]&&gate[i]!==oldGate[i]));
      return prose('the controlled piece stepped onto the mark at '+cell(after.actor),
        'the barrier at '+cell(k)+' now shows an open passage',
        interrupted&&'the route assumed a fixed barrier, so SIC pauses to reassess it',
        'the mark still needs a piece to hold it when the controlled piece leaves');
    }
  };
}
function changedTiles(rows:Rows,out:Rows,origin:Site,skip:Site[]){
  const [u,v]=point(origin),changed:string[]=[];
  for(let y=v%3;y+3<=rows.length;y+=3)for(let x=u%3;x+3<=rows[0]!.length;x+=3){
    const site=x+','+y;
    if(!skip.includes(site)&&!same(tile(rows,site),tile(out,site)))changed.push(site);
  }
  return changed;
}
function coverage(x:Before){
  const f=x.choice.facts as {command:string;motion:string;actor:Site;marks:Site[];held:number;bodyCount:number;exit:Site;routeCommands:number};
  const cmd=key(x.command), row=x.publicBefore.frame;
  ensure(f.command===cmd&&f.motion==='pull'&&natural(f.routeCommands)>0&&f.bodyCount===f.marks.length);
  actor(tile(row,f.actor));
  const to=along(f.actor,cmd);
  const held=f.marks.filter(m=>m!==f.actor&&safely(()=>load(tile(row,m))));
  ensure(held.length===f.held&&held.length);
  const final=to===f.exit;
  const check=(r:RecordOfMove)=>{
    const after=landing(r,f.actor,to);
    for(const k of held)ensure(same(tile(row,k),tile(after,k)));
    return after;
  };
  if(held.length===f.marks.length){
    ensure(along(f.actor,cmd,f.routeCommands)===f.exit);
    return {
      reason:prose('all '+held.length+' marks are held by movable pieces',final?
        name(cmd)+' now tests the exit without disturbing them':
        name(cmd)+' follows the clear line to the exit at '+cell(f.exit)+' without disturbing them'),
      expectation:prose('check that the controlled piece reaches '+cell(to),final?'look for confirmation that the level is complete':'watch for any piece leaving its mark'),
      observe:(r:RecordOfMove)=>{
        check(r);
        return final?finish(r,f.actor,to):prose('the controlled piece reached '+cell(to)+' with every mark still covered',
          'the exit is '+units(f.routeCommands-1,'step')+' away');
      }
    };
  }
  ensure(f.marks.includes(f.actor)&&held.length+1===f.marks.length);
  const from=along(f.actor,cmd,-1), pattern=load(tile(row,from));
  return {
    reason:prose('the controlled piece is holding the last mark itself',
      name(cmd)+' should pull the piece at '+cell(from)+' onto that mark and free the controlled piece to head for the exit'),
    expectation:prose('check that a piece stays on the mark at '+cell(f.actor)+' when the controlled piece leaves',
      'the other marks should remain covered'),
    observe:(r:RecordOfMove)=>{
      const after=check(r);
      ensure(same(load(tile(after,f.actor)),pattern)&&!same(pattern,safely(()=>load(tile(after,from)))));
      return prose('the controlled piece reached '+cell(to)+' and a movable piece took its place on the mark',
        'all '+f.marks.length+' marks now stay covered without the controlled piece');
    }
  };
}

function describeGate(gate:Gate,rows:Rows,closed:boolean){
  const t=tile(rows,gate.at);
  if('pattern' in gate)ensure(t.join(',')===(closed?gate.pattern.closed:gate.pattern.open));
  else{
    ensure(corners.every(i=>t[i]===gate.rim)&&arms.includes(gate.back)&&
      arms.every(i=>i===gate.back||t[i]===gate.accent));
    ensure(closed?t[gate.back]===gate.rim&&t[4]!==gate.rim:t[gate.back]===t[4]&&t[4]!==gate.rim);
  }
}
function shiftEnd(leg:Leg){
  const motion=leg.gateMotion!;
  ensure(motion.shifts.length===1);
  const s=motion.shifts[0]!;
  ensure(!s.actor&&s.bodies.includes(s.gate)&&Math.abs(s.delta[0])+Math.abs(s.delta[1])===3);
  let last=s.gate;
  for(let i=0;i<s.bodies.length;i++){
    ensure(s.bodies.includes(last));
    last=slide(last,s.delta);
  }
  ensure(leg.after.bodies.includes(last)&&!motion.bodies.includes(last));
  return {s,last,count:s.bodies.length};
}
function approach(f:Circuit,cmd:string){
  const n=f.next!, p=f.nextBefore!, old=f.step.after;
  ensure(n&&p&&f.stance===p.actor&&same(p.bodies,old.bodies)&&same(p.closed,old.closed));
  const turn=n.action.action_ref, dest=n.after.actor;
  ensure(along(p.actor,turn)===dest);
  const staging=old.actor===p.actor;
  const [u,v]=point(p.actor),[i,j]=point(old.actor);
  const onAxis=u===i||v===j;
  const closing=onAxis&&Math.abs(u-i)+Math.abs(v-j)===3;
  const lead=name(cmd)+(staging?' puts the controlled piece in position at ':
    closing?' brings the controlled piece within one square of ':' follows the route to ')+cell(p.actor);
  const future=(staging?'from here, ':'from there, ')+name(turn);
  if(f.futurePiece){
    ensure(p.bodies.includes(f.futurePiece)&&along(f.futurePiece,turn)===p.actor&&n.after.bodies.includes(p.actor)&&!n.after.bodies.includes(f.futurePiece));
    return prose(f.effect.bodies.length?name(cmd)+' pulls a piece into '+cell(f.before.actor)+' and sets up a second pull':lead,
      future+' could draw the piece at '+cell(f.futurePiece)+' into the vacated square',
      f.routeEvidence?.retained&&'the previous check supports continuing this route');
  }
  ensure(f.marks.includes(dest));
  const held=f.marks.filter(m=>p.bodies.includes(m)&&n.after.bodies.includes(m));
  const open=p.closed.filter((c,i)=>c&&!n.after.closed[i]).length;
  const close=p.closed.filter((c,i)=>!c&&n.after.closed[i]).length;
  if(n.gateMotion){
    const {s,last}=shiftEnd(n);
    const pull=p.bodies.find(b=>!n.gateMotion!.bodies.includes(b));
    ensure(close===1);
    if(pull)ensure(along(pull,turn)===p.actor&&s.gate===p.actor);
    return prose(lead, future+' would press the control at '+cell(dest)+(pull?' and pull the piece behind onto the barrier':''),
      'the closing barrier should push the piece '+(f.marks.includes(last)?'onto the control at ':'to ')+cell(last)+
      (open===1?', opening another passage':''));
  }
  ensure(open+close>0&&!(open&&close));
  if(open&&held.length===1&&f.marks.length===2&&!staging&&!closing){
    const [a,b]=point(f.before.actor),vertical=a===i;
    const aligned=vertical?j===v:i===u;
    const improving=vertical?Math.abs(j-v)<Math.abs(b-v):Math.abs(i-u)<Math.abs(a-u);
    const why=aligned?name(cmd)+' aligns the controlled piece with the approach '+(vertical?'row':'column')+' for the free control':
      improving?name(cmd)+' narrows the '+(vertical?'vertical':'horizontal')+' gap to the approach square at '+cell(p.actor):lead;
    return prose(why, 'a piece is holding the other control at '+cell(held[0]!),
      'pressing the free one later should open '+(open===2?'both barriers':open===1?'the barrier':units(open,'barrier')));
  }
  return prose(lead,future+' would press the control at '+cell(dest),
    (held.length===1&&f.marks.length===2?'with the other control still held, ':'')+
    (open+close===2?'both barriers':open+close===1?'the barrier':units(open+close,'barrier'))+
    ' should '+(open?'open':'close'));
}
function gateReturn(x:RecordOfMove,f:Circuit){
  const {before,step,effect,marks}=f, rows=x.publicBefore.frame;
  const after=landing(x,before.actor,step.after.actor);
  const opened=effect.opened,closed=effect.closed;
  ensure(opened.length+closed.length);
  for(const g of [...opened,...closed]){
    describeGate(g,after,closed.includes(g));
    ensure(!same(tile(rows,g.at),tile(after,g.at)));
    if(!before.bodies.includes(g.at)&&before.actor!==g.at)describeGate(g,rows,opened.includes(g));
  }
  const held=marks.filter(m=>before.bodies.includes(m)&&step.after.bodies.includes(m));
  const motif=load(tile(rows,before.bodies[0]!));
  ensure(step.after.bodies.every(k=>same(load(tile(after,k)),motif)));
  const change=(gs:Gate[],word:string)=>gs.length?(
    gs.length===1?'the barrier at '+cell(gs[0]!.at)+' '+word:
      'the barriers at '+list(gs.map(g=>cell(g.at)))+' '+word):null;
  if(step.gateMotion){
    const motion=step.gateMotion;
    ensure(motion.shifts.length);
    const out=[ 'the controlled piece reached the control at '+cell(step.after.actor) ];
    ensure(effect.pressed.includes(step.after.actor));
    for(const s of motion.shifts){
      ensure(!s.actor&&closed.some(g=>g.at===s.gate));
      const end=slide(s.gate,s.delta,s.bodies.length);
      ensure(step.after.bodies.includes(end)&&!before.bodies.includes(end));
      const chain=s.bodies.length>1;
      out.push('the barrier at '+cell(s.gate)+' closed', (chain?'the front of the line':'a movable piece')+
        ' now occupies '+(marks.includes(end)?'the control at ':'')+cell(end));
    }
    return prose(...out,change(opened,'opened'));
  }
  const release=effect.released[0], press=effect.pressed[0];
  ensure(Boolean(release)!==Boolean(press));
  if(release)ensure(before.actor===release||before.bodies.includes(release));
  if(press)ensure(press===step.after.actor);
  return prose(release?'the control at '+cell(release)+' is free again':'the controlled piece reached the control at '+cell(press!),
    effect.bodies.length===1&&'a movable piece followed into '+cell(effect.bodies[0]!),
    held.length>0&&held.length===marks.length-1&&(held.length===1?'another piece still holds the other control':'the other controls are still held'),
    change(opened,'opened'),change(closed,'closed'));
}
function circuit(x:Before){
  const f=x.choice.facts as unknown as Circuit, cmd=key(x.command), rows=x.publicBefore.frame;
  const {before,step,effect}=f;
  const from=before.actor,to=step.after.actor;
  ensure(f.grid.pitch===3&&same(f.grid.phase,point(from).map(v=>v%3))&&
    step.action.action_ref===cmd&&along(from,cmd)===to);
  actor(tile(rows,from));
  if(to===f.goal){
    const held=f.marks.filter(m=>before.bodies.includes(m));
    ensure(same(before.bodies,step.after.bodies)&&same(before.closed,step.after.closed));
    return {
      reason:prose(name(cmd)+' reaches the exit at '+cell(to)+' in one step',
        held.length&&held.length===f.marks.length?'the movable pieces can keep every control pressed':'no further change to the barriers is needed on this route'),
      observe:(r:RecordOfMove)=>finish(r,from,to)
    };
  }
  if(f.revelation){
    ensure(f.revelation.length>1&&f.revelation.every(p=>same(p,step.after)));
    return {
      expectation:prose('check that the controlled piece reaches '+cell(to),
        'look at the uncovered square at '+cell(from)+' for the shape and direction of the barrier'),
      observe:(r:RecordOfMove)=>{
        const t=tile(landing(r,from,to),from);
        ensure(corners.every(i=>t[i]===t[0])&&t[4]!==t[0]&&arms.filter(i=>t[i]===t[4]).length===1);
        return prose('the controlled piece reached '+cell(to),'an open barrier is now visible at '+cell(from),
          'its link to a control still needs checking');
      }
    };
  }
  if(step.gateMotion||effect.opened.length||effect.closed.length){
    let reason:string|undefined;
    if(step.gateMotion?.shifts.length===1&&effect.pressed.includes(to)){
      const {s,last,count}=shiftEnd(step), pull=before.bodies.find(k=>!step.gateMotion!.bodies.includes(k));
      ensure(effect.closed.some(g=>g.at===s.gate&&g.marks.includes(to)));
      if(pull)ensure(from===s.gate&&along(pull,cmd)===from);
      reason=prose(name(cmd)+' presses the control at '+cell(to)+(pull?' and pulls the piece behind onto the barrier':''),
        'as the barrier at '+cell(s.gate)+' closes, it should push '+(count===1?'the piece':'the line of '+count+' pieces')+
        (count===1?' to ':' one square, bringing the front piece to ')+(f.marks.includes(last)?'the control at ':'')+cell(last),
        effect.opened.length===1&&'that should open the passage at '+cell(effect.opened[0]!.at));
    }
    return {reason,observe:(r:RecordOfMove)=>gateReturn(r,f)};
  }
  if(f.next)return {reason:approach(f,cmd)};
  return {};
}
import { measureComponentTranslations as motions, describeDisplacement } from './observed-translation.ts';
import type { NativeBox as Box, NativeCommand as Command } from '../logos-engine/v6-native-types.ts';

const corner=(b:Box):Point=>[b[0],b[1]];
const center=(b:Box):Point=>[Math.floor((b[0]+b[2]+1)/2),Math.floor((b[1]+b[3]+1)/2)];
const inside=([u,v]:Point,b:Box)=>u>=b[0]&&u<=b[2]&&v>=b[1]&&v<=b[3];
const offset=([x,y]:Point,[a,b]:Point):Point=>point([x+a,y+b]);
function crop(rows:Rows,b:Box){
  ensure(b[0]>=0&&b[1]>=0&&b[2]>=b[0]&&b[3]>=b[1]&&b[3]<rows.length&&b[2]<rows[0]!.length);
  return rows.slice(b[1],b[3]+1).flatMap(r=>r.slice(b[0],b[2]+1));
}
function square([x,y]:Point,size:number):Box{
  ensure(natural(size)>0);
  return [x,y,x+size-1,y+size-1];
}
function match(x:Before,c:Command){
  ensure(c.action_ref==='ACTION'+x.command.id&&c.data?.x===x.command.data?.x&&c.data?.y===x.command.data?.y);
}
function button(x:Before):Point{
  ensure(x.command.id===6);
  return point([x.command.data!.x!,x.command.data!.y!]);
}
function singleMotion(x:RecordOfMove,origin?:Point){
  const items=motions(x.publicBefore.frame,settled(x),c=>c.area>1)
    .filter(m=>!origin||same(corner(m.from.bbox),origin));
  ensure(items.length===1);
  const {from,to,displacement}=items[0]!;
  return {color:ink(from.color,x.palette),delta:displacement,box:to.bbox,start:corner(from.bbox),end:corner(to.bbox),code:from.color};
}
function moved(x:RecordOfMove,from?:Point,to?:Point){
  const m=singleMotion(x,from);
  ensure(!to||same(to,m.end));
  return 'a matching '+m.color+' shape shifted from '+at(m.start)+' to '+at(m.end);
}
function cavity(x:Before){
  const f=x.choice.facts as {strategy:string;command:string;slots:number;openings:Box[];tracked?:Point;
    frontier:{depth:number;comparison:{probe:string;alternative:string;criterion:string;
      witnessedReturns:number;alternativeReturns:number;nearestAlternatives:{action:string;returns:number}[]}}};
  const c=f.frontier.comparison, cmd=key(x.command), [first,...others]=f.openings;
  ensure(f.strategy==='compare_access_to_slot'&&!f.tracked&&f.frontier.depth===0&&
    c.probe===cmd&&cmd===f.command&&c.alternative!==cmd&&direction[cmd]&&direction[c.alternative]&&
    first&&others.length&&f.slots===f.openings.length&&new Set(f.openings.map(b=>b.join(','))).size===f.slots);
  const n=natural(c.witnessedReturns), m=natural(c.alternativeReturns);
  ensure(c.nearestAlternatives[0]?.action===c.alternative&&c.nearestAlternatives[0].returns===m&&
    c.nearestAlternatives.every(t=>t.action!==cmd&&t.returns>=m));
  const tie=c.criterion==='encounter_order'&&m===0&&n===0;
  ensure(tie||c.criterion==='fewer_returns'&&n<m);
  const lead=name(cmd),peer=name(c.alternative);
  const vertical=others.every(b=>b[0]===first[0]&&b[2]===first[2]);
  const horizontal=others.every(b=>b[1]===first[1]&&b[3]===first[3]);
  ensure(vertical!==horizontal);
  const line=(vertical?'column ':'row ')+(first[vertical?0:1]+1);
  const classification=f.slots+' possible openings along '+line;
  return {
    reason:prose('SIC needs to find which shape can move toward the '+classification,
      tie?'neither '+lead+' nor '+peer+' has been tested in this comparison, so the input order puts '+lead+' first':
        lead+' has fewer recorded tests than '+peer+' here ('+n+' versus '+m+')'),
    expectation:prose('watch which shape moves with '+lead,
      'compare its stopping point with the openings along '+line),
    observe:(r:RecordOfMove)=>{
      const t=singleMotion(r);
      const box=t.box;
      ensure(f.openings.every(b=>(box[2]<b[0]||box[0]>b[2]||box[3]<b[1]||box[1]>b[3])&&
        same(crop(x.publicBefore.frame,b),crop(settled(r),b))));
      return prose('a matching '+t.color+' shape shifted '+describeDisplacement(t.delta)+' and stopped at '+at(t.end),
        'it finished outside the openings','this alone does not establish direct control');
    }
  };
}
function cursor(x:Before){
  const f=x.choice.facts as {unique:boolean;continuation:boolean;effect:{action:string;delta:Point;evidence:string[];floor:string};
    candidates:{from:Point;to:Point}[];move:{from:Point;to:Point}};
  const {from,to}=f.move,{effect:t}=f, cmd=key(x.command);
  ensure(f.unique&&f.candidates.length===1&&t.action===cmd&&t.evidence.length>=2&&t.evidence.every(k=>x.choice.evidence.includes(k)));
  const start=f.candidates[0]!;
  ensure(same(offset(from,t.delta),to)&&same(f.continuation?start.to:start.from,from));
  const rows=x.publicBefore.frame, color=rows[from[1]]![from[0]]!;
  ensure(x.palette[rows[to[1]]![to[0]]!]===t.floor&&x.palette[color]!==t.floor);
  return {
    reason:prose((f.continuation?'the next square':'only one starting position')+' fits the movement seen earlier',
      name(cmd)+' should shift the '+ink(color,x.palette)+' shape '+describeDisplacement(t.delta)+' across matching ground'),
    expectation:prose('look for the shape at '+at(from)+' to reach '+at(to)),
    observe:(r:RecordOfMove)=>prose(moved(r,from,to),'this agrees with the earlier movement')
  };
}
function outsideClick(x:RecordOfMove,area:Box){
  const p=x.publicBefore.frame,q=settled(x),changes:Point[]=[];
  p.forEach((row,v)=>row.forEach((a,u)=>{if(!inside([u,v],area)&&a!==q[v]?.[u])changes.push([u,v])}));
  ensure(changes.length>1);
  const start=changes[0]!,end=changes.at(-1)!;
  const unchanged=same(crop(p,area),crop(q,area));
  return prose('the board changed away from the click, including '+at(start)+(same(start,end)?'':' and '+at(end)),
    unchanged&&'the clicked area itself looks unchanged','the effect on access is still unclear');
}
function tiedClick(x:Before){
  type Tested={score:number[];command:Command};
  const f=x.choice.facts as {chosen:Tested;alternative:Tested;difference:number;depth:number};
  match(x,f.chosen.command);
  const other=f.alternative.command;
  ensure(other.action_ref==='ACTION6'&&f.difference===-1&&f.chosen.score.length&&same(f.chosen.score,f.alternative.score));
  const p=button(x),q=point([other.data!.x!,other.data!.y!]);
  ensure(!same(p,q));
  return {
    reason:prose('the clicks at '+at(p)+' and '+at(q)+' tied in the comparison',
      'the original input order puts the first click ahead'),
    expectation:prose('watch the area at '+at(p)+' and look for a separate change elsewhere on the board'),
    observe:(r:RecordOfMove)=>outsideClick(r,square(p,1))
  };
}
function selection(x:Before){
  type Marked={box:Box;ink:number};
  const f=x.choice.facts as {cursor:{stage:string;command:string;point:Point;source:Marked;target:Marked;
    feedback?:boolean;offsets:Point[];projectedMove:{command:string;delta:Point;evidence:string};evidence:string[]}};
  const {source:a,target:b,stage,projectedMove:move}=f.cursor;
  const p=x.publicBefore.frame, action=name(move.command);
  ensure(f.cursor.command===key(x.command)&&f.cursor.evidence.every(k=>x.choice.evidence.includes(k))&&
    x.choice.evidence.includes(move.evidence)&&inside(f.cursor.point,b.box)&&a.ink!==b.ink);
  const target=crop(p,b.box),source=crop(p,a.box);
  ensure(target.every(t=>t===b.ink)&&source.every(t=>t===a.ink)&&source.length===target.length);
  const former='the '+ink(a.ink,x.palette)+' piece at '+at(center(a.box));
  if(stage==='select'){
    ensure(inside(button(x),b.box)&&f.cursor.offsets.length);
    return {
      reason:prose('a mark beside the matching shape at '+at(center(b.box))+' suggests it might be selectable',
        'click it to test whether control can switch from '+former),
      expectation:prose('look for a visible response to the click','a movement test can distinguish the two shapes even if neither changes now'),
      observe:(r:RecordOfMove)=>{
        ensure(same(p,settled(r)));
        return prose('the board looks unchanged','the click alone cannot show which shape will respond');
      }
    };
  }
  ensure(stage==='verify'&&move.command===key(x.command)&&f.cursor.feedback===false);
  return {
    reason:prose('the click gave no visible feedback',action+' previously moved the original piece '+describeDisplacement(move.delta)+
      ', so repeating it can reveal which piece responds now'),
    expectation:prose('watch whether the clicked shape at '+at(center(b.box))+' moves while '+former+' stays put'),
    observe:(r:RecordOfMove)=>{
      const m=singleMotion(r,corner(a.box));
      ensure(same(m.delta,move.delta)&&same(crop(settled(r),b.box),target));
      return prose('the '+m.color+' shape shifted '+describeDisplacement(m.delta)+' while the clicked shape stayed in place',
        'this argues against a switch of control');
    }
  };
}
type Walk={target:{box:Box};route:{command:Command;from:Box;to:Box}[]};
type Panel={
  command:Command;phase:string;target:Box;peer:Box;linked:boolean;previousCommand:string;
  beforeDistance:number;afterDistance:number;routeLength:number;source:{
    walk:Walk; comparison:{control:{command:Command;evidence:string};marker:Box;peer:Box;link:string};
    panelKeys:string[];attempted:string[];changedByClick:{action:string;evidence:string};
    recalledDirection:{inputs:string[];refs:string[]};
    alignment:{motion:{delta:Point;evidence:string;footing:{command:Command}};mechanism:{region:Box}};
  }
};
function walk(x:Before,f:Panel){
  const {route,target}=f.source.walk;
  const i=(x.choice as {capturedAt?:{stepIndex:number}}).capturedAt?.stepIndex;
  ensure(i!==undefined&&natural(i)<route.length&&f.routeLength===route.length&&same(target.box,f.target)&&same(f.target,route.at(-1)!.to));
  const {command,from,to}=route[i]!, rows=x.publicBefore.frame;
  match(x,command);
  ensure(same(offset(corner(from),direction[key(x.command)]!.map((v,j)=>v*(from[j+2]!-from[j]!+1)) as unknown as Point),corner(to)));
  const contact=i===route.length-1,uncover=f.phase==='uncover_source';
  return {
    reason:uncover?prose(name(key(x.command))+' moves the piece off '+at(center(from)),
      'this should expose the surface underneath so it can be compared with the other markers'):undefined,
    observe:(r:RecordOfMove)=>{
      const check=r.receipt.nativeCheck, out=r.publicAfter.frame;
      const a=crop(rows,from),b=crop(out,from),c=crop(rows,to),d=crop(out,to);
      if(check.reason==='panel_boundary_contact_blocked'){
        ensure(check.matched===false&&contact&&same(a,b)&&same(c,d));
        return prose('the piece is still visible at '+at(center(from)),
          'the projected contact at '+at(center(to))+' failed, so SIC stops this route');
      }
      ensure(r.officialCompletion?check.reason==="official_boundary":check.matched===true&&(check.reason===(contact?'panel_boundary_contact_reached':'panel_walk_step_confirmed')));
      const overlap=[...new Set(a.filter((k,j)=>b[j]!==k&&d.some((v,i)=>v===k&&c[i]!==k)))];
      ensure(overlap.length===1);
      const color=ink(overlap[0]!,x.palette),partial=d.some(t=>t!==overlap[0]);
      return prose((partial?'part of the '+color+' piece is visible':'the '+color+' piece is visible')+' at '+at(center(to)),
        r.officialCompletion?'the game confirmed completion of this level':contact?'this matches the projected contact square':
          'the next part of the route still leads toward '+at(center(f.target)));
    }
  };
}
function panel(x:Before){
  const f=x.choice.facts as unknown as Panel, s=f.source,p=x.publicBefore.frame;
  ensure(x.choice.criterion==='panel.'+f.phase);
  if(f.phase==='reach_floor_edge'||f.phase==='uncover_source')return walk(x,f);
  match(x,f.command);
  if(f.phase==='compare_marker'&&f.linked){
    const z=s.comparison;
    match(x,z.control.command);
    ensure(same(f.target,z.marker)&&same(f.peer,z.peer)&&!same(f.target,f.peer)&&[z.link,z.control.evidence].every(k=>x.choice.evidence.includes(k)));
    return {
      reason:prose('the piece is on the marker at '+at(center(f.target)),
        'try the known control at '+at(button(x))+' here to check whether it links this marker to the one at '+at(center(f.peer))),
      expectation:prose('compare the starting marker with the other one','watch where the piece stops after the click'),
      observe:(r:RecordOfMove)=>{
        ensure(r.receipt.nativeCheck.reason==='panel_control_displaced_piece_from_marker');
        const m=singleMotion(r,corner(f.target));
        return prose('the '+m.color+' shape left the starting marker',
          same(m.end,corner(f.peer))?'it appeared at the comparison marker at '+at(center(f.peer)):
          'it appeared at '+at(m.end)+', away from the comparison marker');
      }
    };
  }
  if(f.phase==='recheck_prior_level_direction'){
    const c=s.recalledDirection,t=s.changedByClick,k=key(x.command);
    ensure(c.inputs.includes(k)&&c.refs.some(k=>x.choice.evidence.includes(k))&&f.previousCommand===t.action&&
      t.action.startsWith('ACTION6:')&&x.choice.evidence.includes(t.evidence));
    return {
      reason:prose('the previous click changed the board',
        name(k)+' worked on an earlier level, so retry it before relying on direct movement here'),
      expectation:prose('watch for a piece to move '+name(k).toLowerCase()+' from its current position after the click'),
      observe:(r:RecordOfMove)=>{
        const m=singleMotion(r),d=direction[k]!;
        ensure(m.delta[0]*d[0]+m.delta[1]*d[1]>0&&m.delta[0]*d[1]===m.delta[1]*d[0]);
        return prose('the '+m.color+' shape shifted '+describeDisplacement(m.delta)+' to '+at(center(m.box)),
          'this supports using a direction again after the panel change');
      }
    };
  }
  if(f.phase==='test_panel_control'){
    ensure(s.panelKeys.includes(key(x.command))&&!s.attempted.includes(key(x.command))&&inside(button(x),f.target));
    return {
      reason:prose('the control at '+at(button(x))+' remains untested in this panel comparison',
        'a click can reveal whether it affects the playing area'),
      expectation:prose('watch for a change away from the button as well as a response on the panel'),
      observe:(r:RecordOfMove)=>outsideClick(r,f.target)
    };
  }
  if(f.phase==='test_new_control'){
    ensure(inside(button(x),f.target));
    return {observe:(r:RecordOfMove)=>{
      ensure(r.receipt.nativeCheck.reason==='revealed_control_left_visible_state_unchanged'&&same(crop(p,f.target),crop(settled(r),f.target)));
      return prose('the new control at '+at(button(x))+' looks unchanged','no lasting change was detected on the playing surface or panel');
    }};
  }
  if(f.phase==='align_support'){
    const {motion:t,mechanism:m}=s.alignment;
    match(x,t.footing.command);
    const a=m.region,b=a.map((v,i)=>v+t.delta[i%2]!) as unknown as Box;
    ensure(f.beforeDistance>f.afterDistance&&x.choice.evidence.includes(t.evidence));
    const rim=(rows:Rows,box:Box)=>{
      const all=crop(rows,box),w=box[2]-box[0]+1;
      const outside=all.filter((_,j)=>j<w||j>=all.length-w||j%w===0||j%w===w-1);
      ensure(new Set(outside).size===1&&new Set(all).size>1);
      return outside;
    };
    const border=rim(p,a);
    return {observe:(r:RecordOfMove)=>{
      const after=settled(r);
      ensure(same(rim(after,b),border)&&!same(crop(after,a),crop(p,a))&&!same(crop(after,b),crop(p,b)));
      return prose('the tool’s outline shifted '+describeDisplacement(t.delta)+' to '+at(center(b)),
        f.afterDistance?'the projected alignment still needs another adjustment':'the outline reached the projected alignment with the support');
    }};
  }
  return {};
}
type Token={at:Point;color:number};
type Remote={
  probe:boolean;knownTransfer:boolean;unmeasured:number;current:Token&{cell:number};remaining:number;
  step:{command:Command;point:Point;direction:string;control:number;kind:string;index:number;landing:Point;
    expectedActor:Point;next:{cell:number};transfer:{box:Box}};
  acquisition?:Token;
  model:{
    actorInk:number;portal:Box;terrain:{width:number;pitch:number;origin:Point};
    effects:unknown[];scene:{pitch:number;arena:Box;controls:{box:Box;color:number}[];candidates:Token[]};
    portals:{index:number;pads:Point[]}[];layout:{actorInk:number;pitch:number;switches:{box:Box}[];toolInk:number;buttons:Box[];field:Box}
  }
};
function remote(x:Before){
  const f=x.choice.facts as unknown as Remote,{step:s,model:m,current:a}=f,{scene,layout}=m;
  const c=x.choice.criterion,p=x.publicBefore.frame,cmd=key(x.command);
  if(s.command)match(x,s.command);
  if(c==='remote.distinguish_actor_on_supported_landings'){
    const [first,second]=scene.candidates;
    ensure(f.probe&&first&&second&&scene.candidates.length===2&&first.color!==second.color&&!a&&direction[cmd]);
    const describe=(t:Token)=>{
      ensure(crop(p,square(t.at,scene.pitch)).every(v=>v===t.color));
      return 'the '+ink(t.color,x.palette)+' shape at '+at(t.at);
    };
    return {
      reason:prose('either of two shapes could be the one under control',
        'try '+name(cmd)+' to see which one can move onto a supported square'),
      expectation:prose('compare '+describe(first)+' with '+describe(second),'watch which one moves and where it stops'),
      observe:(r:RecordOfMove)=>{
        const t=singleMotion(r),other=scene.candidates.find(k=>k.color!==t.code)!;
        ensure(scene.candidates.some(k=>k.color===t.code&&same(k.at,t.start))&&
          same(t.delta,direction[cmd]!.map(v=>v*scene.pitch))&&crop(settled(r),square(other.at,scene.pitch)).every(v=>v===other.color));
        return prose('the '+t.color+' shape shifted '+describeDisplacement(t.delta)+' to '+at(t.end),
          'the '+ink(other.color,x.palette)+' shape stayed in place','the first shape is now the stronger candidate');
      }
    };
  }
  if(c==='remote.test_first_unmeasured_support_control'){
    const control=scene.controls[natural(s.control)]!;
    ensure(f.probe&&m.effects.length===scene.controls.length&&natural(f.unmeasured)===1&&m.effects[s.control]===null&&
      m.effects.filter(t=>t===null).length===1&&inside(button(x),control.box));
    const origin=square(a.at,scene.pitch);
    ensure(crop(p,origin).every(v=>v===a.color));
    return {
      reason:prose('the '+ink(control.color,x.palette)+' button at '+at(button(x))+' is the only control here whose effect is still unknown',
        'test it before counting on a path through the passage'),
      observe:(r:RecordOfMove)=>{
        const out=settled(r);
        ensure(same(crop(p,origin),crop(out,origin)));
        const changed:Point[]=[];
        p.forEach((row,v)=>row.forEach((value,u)=>{
          if(inside([u,v],scene.arena)&&value!==out[v]?.[u]&&out[v]?.[u]===control.color)changed.push([u,v]);
        }));
        ensure(changed.length>1);
        return prose('the piece stayed at '+at(a.at),'the passage now shows the button’s '+ink(control.color,x.palette)+
          ' color at '+at(changed[0]!)+' and elsewhere','a crossing still needs testing');
      }
    };
  }
  if(c==='remote.measure_tool_control'){
    ensure(f.probe&&s.kind==='button'&&same(button(x),s.point)&&inside(s.point,layout.buttons[s.index]!));
    return {observe:(r:RecordOfMove)=>{
      const last=settled(r),changes=r.publicAfter.frames.slice(0,-1).flatMap(rows=>
        motions(p,rows,part=>part.color===layout.toolInk&&part.area>1));
      ensure(changes.length===1&&same(crop(p,layout.field),crop(last,layout.field)));
      const move=changes[0]!;
      return prose('the '+ink(layout.toolInk,x.palette)+' tool briefly shifted '+describeDisplacement(move.displacement),
        'the playing area then returned to its starting appearance','this click did not leave the tool in a new position');
    }};
  }
  if(c==='remote.reuse_verified_pad_transfer'&&s.kind==='portal'){
    const pair=m.portals.filter(t=>inside(button(x),layout.switches[t.index]!.box));
    ensure(f.knownTransfer&&same(s.point,button(x))&&pair.length===1&&pair[0]!.pads.length===2);
    const starts=pair[0]!.pads.filter(k=>crop(p,square(k,layout.pitch)).every(v=>v===layout.actorInk));
    const start=starts[0]!,end=s.expectedActor;
    ensure(starts.length===1&&!same(start,end)&&pair[0]!.pads.some(k=>same(k,end)));
    return {
      reason:prose('the piece has reached the pad at '+at(start),
        'use the control at '+at(button(x))+' that previously linked these pads to reach the other side'),
      expectation:prose('look for the piece to leave this pad and reappear at '+at(end)),
      observe:(r:RecordOfMove)=>prose(moved(r,start,end),'the landing matches the earlier transfer')
    };
  }
  if(['remote.reach_missing_control_marker','remote.follow_supported_footprints',
    'remote.test_matching_pad_control','remote.reuse_verified_pad_transfer'].includes(c)){
    let from:Point,to:Point;
    if(s.landing){
      from=a.at;to=s.landing;
      if(s.transfer)ensure(inside(button(x),s.transfer.box));
    }else if(s.next){
      const {width,pitch,origin}=m.terrain;
      const position=(cell:number):Point=>offset(origin,[cell%width*pitch,Math.floor(cell/width)*pitch]);
      from=position(a.cell);to=position(s.next.cell);
      if(c==='remote.reuse_verified_pad_transfer')ensure(f.knownTransfer&&inside(button(x),m.portal));
    }else{
      ensure(s.kind==='walk'&&s.direction===cmd);
      to=s.expectedActor;
      from=offset(to,direction[cmd]!.map(v=>-layout.pitch*v) as unknown as Point);
      ensure(crop(p,square(from,layout.pitch)).every(t=>t===layout.actorInk));
    }
    return {observe:(r:RecordOfMove)=>{
      if(r.officialCompletion)return prose(moved(r,from,to),'the game confirmed completion of this level');
      const check=r.receipt.nativeCheck;
      if(check.matched===false){
        ensure(check.reason==='route_blocked_on_observed_surface'&&same(crop(p,layout.field),crop(r.publicAfter.frame,layout.field)));
        return prose('the piece stayed at '+at(from)+' instead of reaching '+at(to),
          'the next step assumed this square was accessible, so the route needs checking again');
      }
      if(c==='remote.follow_supported_footprints')return undefined;
      if(c==='remote.reach_missing_control_marker'&&f.acquisition&&!same(f.acquisition.at,to)){
        return prose(moved(r,from,to),'the marker at '+at(f.acquisition.at)+' is still ahead');
      }
      if(c==='remote.reach_missing_control_marker'&&s.kind==='walk'){
        return prose(moved(r,from,to),'compare the panel before relying on a new control');
      }
      if(c==='remote.test_matching_pad_control'||c==='remote.reuse_verified_pad_transfer')
        return prose(moved(r,from,to),'the return supports a transfer between these pads');
    }};
  }
  return {};
}
type Draft={reason?:string; expectation?:string; observe?:(r:RecordOfMove)=>string|undefined};
function project(x:Before):Draft{
  const c=x.choice.criterion;
  if(c==='travel.test_separation')return separation(x);
  if(c==='coverage.prepare_simultaneous_coverage'||c==='coverage.test_exit_with_full_coverage')return coverage(x);
  if(['coverage.prepare_remaining_placement','coverage.hold_new_mark','coverage.preserve_coverage','coverage.reach_interaction_stance'].includes(c))return placement(x);
  if(c.startsWith('circuit.'))return circuit(x);
  if(c==="cursor.reuse_compatible_landing")return cursor(x);
  if(c==="cavity-access.measured-stop-or-contrasting-control.v1")return cavity(x);
  if(c==="composition.retained_input_order")return tiedClick(x);
  if(c==="prepared.cursor_select"||c==="prepared.cursor_verify")return selection(x);
  if(c.startsWith("panel."))return panel(x);
  if(c.startsWith("remote."))return remote(x);
  return {};
}
export function createMovementReading(){
  return (x:RecordOfMove):Reading=>{
    if(!x.choice?.evidence?.length)return {};
    const {command,palette,choice,publicBefore}=x;
    const d=safely(()=>project({command,palette,choice,publicBefore}));
    if(!d)return {};
    const result=safely(()=>d.observe?.(x));
    return {...d.reason&&{reason:d.reason},...d.expectation&&{expectation:d.expectation},...result&&{result}};
  };
}
