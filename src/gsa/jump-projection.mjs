import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {orientations} from './visual-axes.mjs';
import {observeLanding} from './landing-policy.mjs';
import {forecastBar} from './landing-search.mjs';
import {numberOf} from './law-program.mjs';

const passage={laws:['passage'],coherences:['C05','C09','C11','C13'],onCredit:true};
const latch={laws:['latch'],coherences:['C01','C07','C10','C14'],onCredit:true};
const gate={laws:['conditional'],coherences:['C11','C17','C26'],onCredit:true};
const fold={laws:['transport'],coherences:['C05','C09','C22'],onCredit:true};
const scarce={laws:['reservation'],coherences:['C06','C10','C21','C28'],onCredit:true};
const list=points=>points.map(String).sort();
const eq=(a,b)=>String(a)===String(b);
const local=(m,r)=>orientations(r,m.basis).next().value.local;

export function findMeter(world){
  const {scene,opening}=world,parts=geometricComponents(opening);
  const top=Math.min(...scene.sites.map(p=>p[1]))-Math.floor(scene.width/2);
  const gauges=parts.filter(({bbox:[x,y,u,v],rectangular})=>rectangular&&
    v<top&&u-x>=2*scene.offset[0]&&u-x>v-y&&
    parts.some(({bbox:[a,b,c,d]})=>a===x-1&&b===y-1&&c===u+1&&d===v+1));
  if(gauges.length===1){
    const {bbox:[x,y,u],color}=gauges[0];
    return {x,y,width:u-x+1,color};
  }
}
export function measure(m,r){
  const {x,y,width,color}=m.meter;
  return r[y].slice(x,x+width).filter(v=>v===color).length;
}
export function target(m,c){
  if(numberOf(c)!==6)return;
  const pitch=m.world.scene.offset[0],h=Math.floor(pitch/2);
  return m.world.scene.sites.find(p=>{
    const [x,y]=m.point(p.map(u=>u-h)),[a,b]=m.point(p.map(u=>u-h+pitch-1));
    return c.data.x>=Math.min(x,a)&&c.data.x<=Math.max(x,a)&&
      c.data.y>=Math.min(y,b)&&c.data.y<=Math.max(y,b);
  });
}
export function predict(m,t,c){
  const restart=numberOf(c)===7,d=target(m,c),model=t.model;
  const landing=d?model.step(t.state,d):undefined;
  const s=landing??(restart?model.initial:t.state);
  const won=model.won(s),offers=model.highlights(s);
  const width=m.meter.width,spent=restart?0:m.elapsed+Number(!!landing);
  const range=restart?[width,width]:!landing?[m.shown,m.shown]:forecastBar(m.bounds,width,spent);
  const kinds=restart?['restart']:!landing?['idle']:won?['credit']:
    !offers.length||!range[1]?['restored']:!range[0]?['move','restored']:['move'];
  return {d,s,won,offers,spent,range,kinds,accepted:!!landing};
}
export function visibleReturn(m,c,next,credit){
  const rows=local(m,next.rows),film=next.film??[],width=m.meter.width;
  const current=measure(m,rows);
  const anchor=m.world.scene.locate(rows);
  const still=m.live.some(t=>eq(t.state.at,anchor));
  const raw=numberOf(c)===7?'restart':credit?'credit':
    current===width&&m.shown!==width?'restored':current===m.shown&&still?'idle':'move';
  const end=['credit','restored'].includes(raw)&&film.length>1?local(m,film.at(-2)):rows;
  const v=observeLanding(m.world,end);
  if(!v)return;
  const chosen=target(m,c);
  const accepted=raw!=='restart'&&raw!=='idle';
  // Locate the last visible landing before the first meter change.
  // An entry ring and its actual exit then have separate witnesses.
  let arrived;
  if(accepted)for(const frame of film){
    const r=local(m,frame);
    if(measure(m,r)!==m.shown)break;
    const found=m.world.scene.locate(r);
    if(found)arrived=found;
  }
  return {v,end,raw,shown:measure(m,end),current,accepted,arrived,chosen};
}

export function tests(m,z){
  const {scene,opening}=m.world,{s,accepted,kinds,offers,range}=z;
  const q=[
    {...passage,relation:'accepted-cell',expect:accepted,read:o=>o?.accepted,
      rival:'the glyph alone is clickable or a non-invited destination also works'},
    {...passage,relation:'actual-anchor',expect:s.at,read:o=>o?.v.at,
      rival:'the other distinctive object moves, or a barrier on the drawn path blocks travel'},
    {...passage,relation:'complete-invitations',expect:list(offers),read:o=>o&&list(o.v.offers),
      rival:'illumination is permanent, fixed relative to the goal, or determined by origin alone'},
    {...scarce,relation:'disposition',expect:kinds,read:o=>o?.raw,compare:(a,v)=>v.includes(a),
      rival:'an invitation certifies a future route or exhaustion precedes victory'},
    {...latch,relation:'occupied-after-completion',expect:z.won,read:(_,n,w)=>w,
      rival:'unlocking completes the scene without a final arrival'}
  ];
  if(accepted)q.push({...fold,relation:'first-landing',expect:z.d,read:o=>o?.arrived,
    rival:'a jump to a paired symbol bypasses the clicked cell'});
  if(range[1]-range[0]<=1)q.push({...scarce,relation:'remaining-meter',expect:range,read:o=>o?.shown,
    compare:(a,[lo,hi])=>lo<=a&&a<=hi,rival:'a refused action or a longer animation takes another unit'});
  else if(accepted)q.push({...scarce,relation:'meter-direction',expect:true,read:o=>o&&o.shown<m.shown,
    rival:'the strip tracks accumulated achievements rather than accepted jumps'});
  if(scene.marks.length){
    q.push({...latch,relation:'remaining-marks',expect:s.left,read:o=>o&&list(o.v.marks),
      rival:'a token reappears on departure'},
      {...latch,relation:'cumulative-slots',expect:scene.marks.length-s.left.length,
        read:o=>o?.v.panel&&!o.v.panel.slots.includes('unknown')?
          o.v.panel.slots.filter(t=>t==='filled').length:undefined,
        rival:'revisiting an old mark also increases the total'});
    const [x,y]=scene.goal;
    if(!eq(scene.goal,s.at))q.push({...latch,relation:'released-goal',expect:s.left.length===0,
      read:o=>o?.v.panel&&o.v.panel.goalCenter!==opening[y][x],
      rival:'the first collected token opens the goal'});
  }
  if(scene.gates.length)q.push({...gate,relation:'gate-families',
    expect:scene.gates.filter(g=>!eq(g.point,s.at)).map(g=>[g.point,g.ink,g.open!==s.flipped]),
    read:o=>o&&o.v.gates.map(({gate,now})=>[gate.point,now?.ink??null,now?.open??null]),
    rival:'switches act once, affect only one gate or trigger in overflight'});
  if(scene.special.length)q.push({...scarce,relation:'departed-supports',expect:s.spent,
    read:o=>o&&list(o.v.spent),rival:'an unusual surface is harmless or disappears immediately on approach'});
  return q;
}
