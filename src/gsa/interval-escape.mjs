import {Investigation,licensed,act,click,numberOf} from './law-program.mjs';
import {maze,location,pointed,pixel} from './lit-maze.mjs';
import {calendar,roads,crossing,route,recordFilm,register,inspectPath,atTime} from './moving-shadows.mjs';

export function project(m,c){
  const d=numberOf(c),hold=d===5,reset=d===7;
  const aim=d===6?pointed(m,c.data.x,c.data.y):m.pos;
  const path=roads(m,m.pos).get(aim)??[],points=hold?
    Array(m.wait).fill(pixel(m,m.pos)):crossing(m,m.pos,path);
  const target=reset?m.start:path.includes(m.goal)?m.goal:path.at(-1)??m.pos;
  const {hit,observed}=inspectPath(m,m.time,points);
  return {hold,reset,target,path,points,observed,hit,credit:target===m.goal&&!hit};
}
export class IntervalEscape extends Investigation {
  constructor(k){super(k,'interval-escape')}
  recognize(b){
    if(![5,6,7].every(i=>licensed(b,i))||[1,2,3,4].some(i=>licensed(b,i)))return;
    const m=maze(b.rows);
    if(m)return calendar(m);
  }
  decide(m,b){
    if(m.lost)return;
    const plan=route(m,b.left);
    if(!plan?.length){
      if(m.time)return {command:act(7),law:'phase',strength:.987,cost:1,
        evidence:{reason:'trapped interval',at:m.time},forecast:{return:m.start}};
      return;
    }
    const a=plan[0],path=roads(m,m.pos).get(a.target)??[];
    // Risk one wait interval of novel time. Preserve the exact prefix
    // of the click's own deterministic route when inserting a waypoint.
    const span=Math.max(1,Math.floor((m.until-m.time+m.wait)/m.pitch));
    const prefix=path.length>span;
    const c=a.hold?act(5):click(location(m,prefix?path[span-1]:a.target)),z=project(m,c);
    return {command:c,law:a.hold?'phase':plan.length>1?'passage':'budget',strength:.987,cost:plan.length+Number(prefix),
      evidence:{from:m.pos,goal:m.goal,started:m.time,timeline:m.until,cycle:m.cycle,
        tracks:m.extension.tracks.map(t=>[t.p,t.d,t.stride,t.reach]),prefix,
        observed:z.observed,uncertain:z.points.length-z.observed,alternative:roads(m,m.pos).get(m.goal),
        actions:plan,avoided:[...m.forbidden].map(([t,p])=>[t,[...p]])},
      forecast:{cells:z.path,elapsed:z.points.length,credit:z.credit}};
  }
  foresee(m,b,c){
    const z=m.projection=project(m,c);
    const a=z.hit?z.points.slice(0,z.hit):z.points;
    const prior=this.experience.get(z.hold?'wait':'travel');
    const passage=['passage','phase','budget'],support=['C05','C11','C12','C13','C21','C23','C27'];
    const tests=[
      {relation:'imposed-traversal',onCredit:true,expect:a,
        read:v=>v&&v.samples.map(t=>t.pos),prior,laws:passage,coherences:support,
        rival:'a click curves around a lamp, converges to the endpoint instantaneously or stops early'},
      {relation:'clock-advance',onCredit:true,expect:a.length,read:v=>v?.length,
        laws:['phase','budget'],coherences:['C05','C11','C12','C21','C27'],
        rival:'a wait is a single tick, or the flash and holds also consume physical time'},
      {relation:'interval-interception',onCredit:true,expect:!!z.hit,read:v=>v?.lost,
        laws:passage,coherences:support,
        rival:'a new patrol or occlusion changes the first contact before the final pose'},
      {relation:'exit-after-interval',onCredit:true,expect:z.credit,read:(_,n,credit)=>credit,
        laws:passage,coherences:support,
        rival:'a dangerous arrival credits anyway, or the other striped support is not the destination'}
    ];
    const known=a.flatMap((_,i)=>{
      const o=atTime(m,m.time+i+1);
      return o?.poses.length===m.first.poses.length?[[i,o.poses]]:[];
    });
    if(known.length)tests.push({relation:'independent-patrol',onCredit:true,expect:known,
      read:v=>v&&known.map(([i])=>[i,v.samples[i]?.poses]),laws:['phase','budget'],
      coherences:['C05','C11','C12','C21','C27'],
      rival:'the patrol pursues the carrier rather than retaining its poses at equal elapsed time'});
    const future=a.flatMap((_,i)=>{
      const time=m.time+i+1;
      const o=m.extension.predicted.get(time);
      return time<=m.until+m.pitch*2&&o&&o.poses.length===m.first.poses.length?[[i,o.poses]]:[];
    });
    if(future.length)tests.push({relation:'oriented-continuation',onCredit:true,expect:future,
      read:v=>v&&future.every(([i])=>v.samples[i]?.poses.length===m.first.poses.length)?
        future.map(([i])=>[i,v.samples[i].poses]):undefined,
      laws:['phase','passage','budget'],coherences:support,
      rival:'a reversal, pause or slower phase invalidates linear projection at the edge of observation'});
    return tests;
  }
  perceive(m,b,c,next,credit){
    if(m.projection.reset)return {lost:false,samples:[],length:0};
    if(next.film?.length)return recordFilm(m,next.film,credit);
  }
  revise(m,b,c,next,credit,own,v,checks){
    const z=m.projection;
    m.history.push({pos:m.pos,time:m.time,hash:b.o.frame_hash});
    if(checks[0].matched&&v?.samples.length)this.experience.set(z.hold?'wait':'travel',checks[0].proof);
    if(z.reset){m.time=0;m.pos=m.start;return {learned:true,restart:true}}
    if(credit)return {objective:'credited',ticks:v?.length};
    if(!v){m.lost=true;return {learned:false,reason:'missing motion evidence'}}
    const {time,pos}=m;
    register(m,v);
    if(v.lost){
      const restore=time>0&&own&&route(m,next.left-1,pos,time);
      return {learned:true,intercepted:time+v.length,blocked:!!restore,back:1,reason:'investigated exposure'};
    }
    if(v.samples.length&&v.samples.at(-1).pos!==pixel(m,m.pos))m.lost=true;
    return {learned:true,elapsed:v.length,observed:m.until,cycle:m.cycle};
  }
  restore(m,b,c){
    const i=c.host==='reset'?0:m.history.length-1;
    const h=m.history[i];
    if(h?.hash!==b.o.frame_hash)return false;
    m.pos=h.pos;m.time=h.time;m.history.length=i;m.lost=false;
    return true;
  }
}
