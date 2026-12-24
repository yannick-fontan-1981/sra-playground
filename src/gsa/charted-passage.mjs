import {act,Investigation,licensed,numberOf} from './law-program.mjs';
import {add,hall,link,readRoom,ways} from './room-atlas.mjs';
import {atlas,journey,keys,reconcile,role,traverse} from './room-journey.mjs';

const exitIndices=(m,s)=>ways.filter(d=>m.places.has(add(s.pos,d))||
  m.borders.has(link(s.pos,add(s.pos,d))));
function aperture(m,s,d){
  const key=link(s.pos,add(s.pos,d));
  if(m.borders.get(key)==='wall')return 'wall';
  const door=m.doors.get(key);
  if(door&&!s.opened.has(key)&&(!door.side||door.side===s.pos))return door.ink;
  return 'passage';
}
const visible=(v,d)=>v.exits[d-1]==='free'?'passage':v.exits[d-1];
export const unexplainedOpenings=m=>[...m.borders].filter(([key,t])=>t==='passage'&&
  key.split('/').some(q=>!m.places.has(q))).map(t=>t[0]);
export class ChartedPassage extends Investigation {
  constructor(k){super(k,'charted-passage')}
  recognize(b){
    if(licensed(b,6)||!ways.every(d=>licensed(b,d)))return;
    const visual=hall(b.rows);
    if(!visual)return;
    const m=atlas(visual);
    if(m)m.history=[];
    return m;
  }
  decide(m,b){
    if(m.lost)return;
    const plan=journey(m,m.s,b.left);
    if(!plan)return;
    let s=m.s;
    const route=[];
    for(const d of plan.steps){
      const a=traverse(m,s,d);
      route.push([a.s.pos,a.event,a.ink]);s=a.s;
    }
    const command=act(m.axes[plan.steps[0]-1]);
    return {command,cost:plan.steps.length,strength:0.985,
      law:route.some(t=>t[1]==='exchange')?'conditional':plan.probe?'occlusion':'passage',
      evidence:{origin:m.latest,here:m.s.pos,aim:plan.aim,expanded:plan.expanded,
        probe:!!plan.probe,unreported:unexplainedOpenings(m),held:keys(m.s),places:m.places.size,route,
        cuts:[...m.doors.values()],taken:[...m.s.taken],opened:[...m.s.opened],
        excluded:[...m.places.keys()].filter(k=>['danger','unbound'].includes(role(m,k)))},
      forecast:{next:route[0],left:m.s.left-1,stopAtLandmark:true}};
  }
  foresee(m,b,c){
    const d=numberOf(c)===7?7:m.axes.indexOf(numberOf(c))+1;
    if(!d)return;
    const t=m.expected=traverse(m,m.s,d),s=t.s;
    const dirs=exitIndices(m,s),event=t.event;
    // An observed passage absent from the survey supports the competing
    // hypothesis of a partial atlas. Reuse it only after a real expansion.
    t.partial=event==='landmark'&&unexplainedOpenings(m).length>0;
    const prior=t.partial?this.experience.get('map-extended'):undefined;
    const terminal=event==='landmark'&&!prior;
    const tests=[
      {relation:'direction-cost',expect:s.left,read:v=>v?.left,
        laws:['passage','credit'],coherences:['C05','C09','C10','C13','C17'],
        prior:this.experience.get('direction-cost'),
        rival:'only a traversal consumes reserve or an animation consumes several credits'},
      {relation:'projected-exits',expect:dirs.map(d=>aperture(m,s,d)),
        read:v=>v&&dirs.map(d=>visible(v,d)),laws:['passage','conditional','occlusion'],
        coherences:['C05','C09','C11','C13','C24','C26','C28'],
        rival:'a movement shifts a local cursor, or a former lock is reinstated by a drawing'},
      {relation:'possession',expect:keys(s),read:v=>v?.bag,prior:this.experience.get(event),
        laws:['conditional','occlusion'],coherences:['C09','C11','C13','C21','C23','C24','C26','C28'],
        rival:'taking permanently unlocks the door, crossing consumes the key, or visiting gives a second copy'},
      {relation:'landmark-credit',expect:terminal,prior,onCredit:true,read:(_,n,credit)=>credit,
        laws:['credit','passage','occlusion'],coherences:['C05','C09','C10','C13','C17','C24','C28'],
        rival:'a landmark can be an intermediate information source'}
    ];
    if(m.surveys.has(s.pos))tests.push({relation:'relocated-origin',expect:s.pos,
      read:v=>v?v.map?.pos??'absent':undefined,laws:['occlusion','passage'],
      coherences:['C05','C09','C13','C24','C28'],
      rival:'the map expands by moving old rooms, or a restoration only returns the camera'});
    return tests;
  }
  perceive(m,b,c,next,credit){if(!credit)return readRoom(m,next.rows)}
  revise(m,b,c,next,credit,own,v,checks){
    if(credit)return {objective:'credited'};
    const {expected:t}=m;
    if(!t)return;
    const old=m.s,signs=m.places.size;
    m.history.push({s:old,hash:b.o.frame_hash});
    if(!reconcile(m,t,v)){
      m.lost=true;
      if(own)return {blocked:true,back:1,reason:'inconsistent localization, stock or cost'};
      return;
    }
    if(t.partial&&v.map&&m.places.size>signs)this.experience.set('map-extended',checks[3].proof);
    if(checks[0].matched)this.experience.set('direction-cost',checks[0].proof);
    if(checks[2].matched&&['exchange','obtain'].includes(t.event))
      this.experience.set(t.event,checks[2].proof);
    return {learned:true,event:t.event,from:old.pos,to:m.s.pos,stock:keys(m.s),
      mapped:m.places.size-signs,anchor:v.map?m.latest:undefined,opened:[...m.s.opened]};
  }
  restore(m,b,control){
    const i=control.host==='reset'?0:m.history.length-1;
    const v=readRoom(m,b.rows);
    const saved=m.history[i];
    if(!saved||saved.hash!==b.o.frame_hash||saved.s.left!==v.left)return false;
    m.s=saved.s;m.history.length=i;m.lost=false;
    return true;
  }
}
