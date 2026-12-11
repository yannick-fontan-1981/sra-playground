// Only pre-command observations and the captured comparison are available here.
import {at,ensure,ink,key,list,name,natural,point,prose,units,type Point} from './intent-language.ts';
import {createStrategyReading} from './strategy-reading.ts';
import type {Sample,Reading} from './return-evidence.ts';
import type {BranchAlignmentFacts} from './choice-branch-alignment-rationale.ts';

type Before=Pick<Sample,'choice'|'command'|'publicBefore'|'palette'>;
const same=(p:unknown,q:unknown)=>JSON.stringify(p)===JSON.stringify(q);
const add=([x,y]:Point,[a,b]:Point):Point=>[x+a,y+b];
const distance=([x,y]:Point,[a,b]:Point)=>Math.abs(x-a)+Math.abs(y-b);

type Grid={origin:Point;unit:number;width:number;height:number;fixed:number[];background:number;
  pieces:{offsets:Point[];turn:boolean;ink:number}[];focused:number;focusInk:number;targets:unknown[]};
// Exhibit a possible detour, without claiming it was already committed. Track
// the first occupied square, which need not be the bounding box's corner.
function detour({choice,publicBefore,command}:Before):Reading{
  const f=choice.facts as unknown as BranchAlignmentFacts,p=f.step?.piece,d=f.step?.deflection;
  ensure(f.variant==='directed'&&f.phase==='select'&&f.step?.command==='ACTION6'&&command.id===6&&p?.shape==='turn');
  ensure(f.remainingPieces===0&&p.target&&d&&same(d.obstacle,p.target)&&d.exits.length===1&&f.deflecting);
  const m=f.model as Grid,{width:w,height:h,unit:u,origin:[ox,oy],pieces}=m;
  ensure(natural(w)&&natural(h)&&natural(u)&&m.fixed.length===w*h&&f.final===f.total&&m.targets.length===f.total);
  const start=f.positions as number[],end=f.placements as number[],i=start.findIndex((v,j)=>v!==end[j]);
  ensure(i>=0&&start.length===end.length&&start.length===pieces.length&&start.every((v,j)=>i===j||v===end[j]));
  const part=pieces[i]!,mask=part.offsets;
  ensure(part.turn&&i!==m.focused&&pieces[m.focused]?.turn&&pieces.filter(v=>v.turn).length===2&&mask.length>=3&&new Set(mask.map(v=>v.join())).size===mask.length);
  const unpack=(n:number):Point=>[natural(n)%w,Math.floor(n/w)];
  const inside=([x,y]:Point)=>x>=0&&y>=0&&x<w&&y<h;
  const pack=([x,y]:Point)=>{ensure(inside([x,y]));return y*w+x};
  const anchor=(j:number)=>add(unpack(j),mask[0]!);
  const from=anchor(start[i]!),goal=anchor(end[i]!);
  ensure(same(from,p.from)&&same(goal,p.target)&&same(command.data?.x,ox+u*from[0]+Math.floor(u/2))&&
    same(command.data?.y,oy+u*from[1]+Math.floor(u/2)));
  const def=(f.projection as {deflection:{obstacle:number;exits:number[]}}).deflection;
  ensure(pack(goal)===def.obstacle&&same(d.exits.map(pack),def.exits));
  const blocked=new Set<number>(),moving=new Set<number>();
  for(const [j,piece] of pieces.entries())for(const off of piece.offsets){
    const pos=add(unpack(start[j]!),point(off)),idx=pack(pos);
    ensure(!moving.has(idx)&&!blocked.has(idx)&&m.fixed[idx]===m.background);
    if(j===m.focused)ensure(publicBefore.frame[oy+u*pos[1]]?.[ox+u*pos[0]]===m.focusInk);
    (i===j?moving:blocked).add(idx);
  }
  function free(origin:Point){
    return mask.every(off=>{
      const v=add(origin,off);
      if(!inside(v))return false;
      const idx=pack(v);
      if(blocked.has(idx)||m.fixed[idx]!==m.background)return false;
      for(let r=0;r<u;r++)for(let c=0;c<u;c++){
        if(publicBefore.frame[oy+u*v[1]+r]?.[ox+u*v[0]+c] !== (moving.has(idx)?part.ink:m.background))return false;
      }
      return true;
    });
  }
  // A damaged input must not masquerade as a physical obstruction.
  for(let idx=0;idx<w*h;idx++){
    if(!blocked.has(idx)&&!moving.has(idx)&&m.fixed[idx]===m.background){
      const [x,y]=unpack(idx);
      ensure(publicBefore.frame[oy+u*y]?.[ox+u*x]===m.background);
    }
  }
  const first=start[i]!,last=end[i]!;
  ensure(free(unpack(first)));
  const queue=[first],paths=new Map([[first,[] as number[]]]),ambiguous=new Set<number>();
  const steps:Point[]=[[0,-1],[0,1],[-1,0],[1,0]];
  for(const k of queue){
    if(k===last)break;
    const path=paths.get(k)!;
    for(const [a,step] of steps.entries()){
      const q=add(unpack(k),step);
      if(!inside(q)||!free(q))continue;
      const n=pack(q),other=paths.get(n);
      if(!other){paths.set(n,[...path,a]);queue.push(n)}
      if((!other&&ambiguous.has(k))||other?.length===path.length+1)ambiguous.add(n);
    }
  }
  const path=paths.get(last);
  ensure(path&&path.length>distance(from,goal)&&!ambiguous.has(last));
  const runs:{op:number;n:number}[]=[];
  for(const op of path){const prev=runs.at(-1);if(prev?.op===op)prev.n++;else runs.push({op,n:1})}
  ensure(runs.length===3);
  const route=runs.map(r=>name('ACTION'+(r.op+1))+' × '+r.n).join(', then ');
  return {reason:prose('the first corner is in place', 'select the other corner at '+at(from)+' before moving it',
    'its full shape can reach '+at(goal)+' via '+route,
    'there the model turns the flow toward '+at(d.exits[0]!)+' to reach all '+units(f.total,'opening')+' at launch')};
}

type Guard={at:Point;patrols:{position:Point;heading:Point}[];pursuer:Point;patrolBody:number;pursuerBody:number;fixed:unknown[]};
type Encounter={mechanism:string;clearLanding:boolean;controls:Record<string,Point>;obstacles:number;
  guardState:{current:Guard;expected:Guard;learning:boolean;measuringPatrols:boolean;input:string;to:Point}};
// The state gives predicted identities. Sharing a destination never confirms
// that the pursuer will be visible, nor that it was seen on the shared tile.
function crossing({choice,command,publicBefore}:Before):Reading{
  const f=choice.facts as unknown as Encounter,g=f.guardState,a=g.current,b=g.expected;
  ensure(f.mechanism==='encounter_route'&&g.input===key(command)&&f.clearLanding&&!g.learning&&!g.measuringPatrols);
  ensure(f.obstacles===a.patrols.length&&f.obstacles>1&&b.patrols.length===f.obstacles&&same(a.fixed,b.fixed));
  ensure(same(b.at,g.to)&&same(add(a.at,f.controls[g.input]!),b.at)&&a.patrolBody!==a.pursuerBody);
  const site=([r,c]:Point)=>'('+[natural(c)+1,natural(r)+1].join(', ')+')';
  const mark=([r,c]:Point)=>publicBefore.frame[r]?.[c];
  const shared=(s:Guard)=>{
    const patrols=s.patrols.map(p=>site(p.position));
    ensure(new Set(patrols).size===patrols.length&&!patrols.includes(site(s.at))&&!same(s.at,s.pursuer));
    return patrols.includes(site(s.pursuer));
  };
  const hidden=shared(a);ensure(hidden!==shared(b));
  ensure(mark(a.pursuer)===(hidden?a.patrolBody:a.pursuerBody));
  const pairs=a.patrols.map((p,i)=>{
    const q=b.patrols[i]!.position;
    ensure(mark(p.position)===a.patrolBody&&same(add(p.position,p.heading),q));
    return site(p.position)+' to '+site(q);
  });
  return {expectation:prose('after '+name(g.input)+', check the piece from pixel '+site(a.at)+' to '+site(b.at),
    'check each projected patrol move, '+list(pairs),
    hidden?'look for the pursuer at '+site(b.pursuer)+'. Only a patrol mark was visible at '+site(a.pursuer)+', so the pursuer’s starting point remains unconfirmed':
    'the pursuer from '+site(a.pursuer)+' should share '+site(b.pursuer)+' with a patrol. A patrol mark alone cannot confirm or exclude the pursuer')};
}

// Map only fully aligned references. A fixed leading square inside each
// sequence and a repeated sequence without a fixed leader are distinct cases.
function reference(x:Before):Reading{
  const f=x.choice.facts as {slot:number;contents:(string|number|null)[];targets:(string|number)[];referenceBoxes:[number,number,number,number][]};
  const {slot:s,targets:t,contents,referenceBoxes:boxes}=f;
  const prior=createStrategyReading()(x as Parameters<ReturnType<typeof createStrategyReading>>[0]).reason;
  ensure(prior);
  const borders=boxes.map(([l,y,r,b],i)=>{
    ensure(l<r&&y<b&&(!i||(boxes[i-1]![2]<l&&boxes[i-1]![1]===y)));
    const rows=x.publicBefore.frame,hue=natural(rows[y]![l]!);
    for(let j=y;j<=b;j++)for(let k=l;k<=r;k++){
      ensure((rows[j]![k]===hue)===(j===y||j===b||k===l||k===r));
    }
    return hue;
  });
  const calls=t.filter((z):z is string=>typeof z==='string');
  ensure(calls.length&&calls.every(c=>/^call:\d+$/.test(c)));
  const hues=calls.map(c=>Number(c.slice(5)));
  let start:number,end:number,extra='';
  if(new Set(hues).size===calls.length){
    // Require the entire projected order to match the visible reference, and
    // each link to have a distinct, already filled leader in the remaining slots.
    const tail=t.slice(borders.length);
    ensure(tail.length===calls.length&&same(tail,contents.slice(borders.length))&&hues.every(h=>tail.includes(h)));
    ensure(s<borders.length&&same(borders,t.slice(0,borders.length).map(v=>typeof v==='string'?Number(v.slice(5)):v)));
    const linked=typeof t[s]==='string';
    if(!linked){
      ensure(typeof t[s-1]==='string'&&t[s]===t[s+1]&&contents[s+1]===null);
      const [l,y]=boxes[s]!;
      ensure((x.choice.facts.matchingSources as number[]).length===2);
      return {reason:prior+' '+prose('the next two reference borders match, starting at '+at([l,y])+'. The second token can fill the next slot')};
    }
    start=s;end=s+3;
    ensure(end<=borders.length&&typeof t[s+1]==='number'&&typeof t[s+2]==='number');
  }else{
    ensure(calls.length===2&&calls[0]===calls[1]&&t[s]===calls[0]&&s===t.indexOf(calls[0]!));
    const next=t.lastIndexOf(calls[0]!);
    const repeated=t.slice(s+1,next);
    ensure(repeated.length>1&&repeated.every(v=>typeof v==='number'));
    ensure(same(borders,[...t.slice(0,s),...repeated,...repeated,...t.slice(next+1)]));
    start=s;end=s+repeated.length;
    extra='. The same sequence repeats at '+(end+1)+'–'+(end+repeated.length);
  }
  return {reason:prior+' '+prose('reference positions '+(start+1)+'–'+end+' show '+list(borders.slice(start,end).map(v=>ink(v,x.palette)))+extra)};
}

export function createPathDetailReading(){
  return ({choice,command,palette,publicBefore}:Before):Reading=>{
    try {
      ensure(choice.evidence.length&&publicBefore.availableActionIds.includes(command.id));
      const x={choice,command,palette,publicBefore};
      switch(choice.criterion){
        case 'branch-alignment.flow-geometry-and-placement-access.v1':return detour(x);
        case 'material-route.connected-floor-and-timed-clearance.v1':return crossing(x);
        case 'slots.select_matching_token':return reference(x);
        default:return {};
      }
    }catch(e){if(e instanceof RangeError||e instanceof TypeError)return {};throw e}
  };
}
