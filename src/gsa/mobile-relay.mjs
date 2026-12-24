import {Investigation,act,click,numberOf,licensed} from './law-program.mjs';
import {lattice,register,shift,dirs,point,tileAt,inside,reverse} from './relay-grid.mjs';
import {applyJump,jumps,ride,stateKey,solveRelay,population,edgeKey} from './relay-search.mjs';

const ordered=a=>[...a].sort((a,b)=>a-b);
const project=(s,v)=>ordered(s).filter(p=>v.visible.has(p));
const equals=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
function update(m,v,predicted){
  let learned=false;
  for(const p of v.fixed)if(!m.fixed.has(p)){m.fixed.add(p);learned=true}
  for(const [p,links] of v.tracks){
    if(m.fixed.delete(p))learned=true;
    if(!m.tracks.has(p)){m.tracks.set(p,[]);learned=true}
    const track=m.tracks.get(p);
    for(const d of dirs)if(links[d]!=null&&track[d]!==links[d]){
      track[d]=links[d];learned=true;
    }
  }
  for(const p of v.visible)m.exposed.add(p);
  for(const [p,d] of v.frontier)m.edges.set(p,d);
  for(const [p,d] of m.edges)if(m.exposed.has(p+shift[d]))m.edges.delete(p);
  m.boundary=new Set(m.edges.keys());
  for(const [p,d] of v.exits)m.cuts.set(p,d);
  for(const [p,d] of m.cuts)if(m.fixed.has(p+shift[d])||m.tracks.has(p+shift[d])||
      m.exposed.has(p+shift[d]))m.cuts.delete(p);
  const mobile=new Set(predicted?.mobile),items=new Map(predicted?.items);
  for(const p of v.visible){mobile.delete(p);items.delete(p)}
  for(const p of v.mobile)mobile.add(p);
  for(const [p,ink] of v.items)items.set(p,ink);
  m.state={items,mobile};
  m.view=v;
  m.visited.add(stateKey(m.state));
  return learned;
}

// A new carrier entering at the very position just vacated, in a
// stationary viewport, witnesses at least one more cell behind it. Keep
// that lower bound distinct from surveyed terrain. It licenses transport
// outside the picture, never an unseen click.
function incoming(m,v,d){
  if(v.offset.some(Boolean)||!m.expected?.changed)return [];
  const found=[];
  for(const {p} of m.expected.changed){
    const back=reverse[d],next=p+shift[back];
    if(!v.mobile.has(p)||m.expected.mobile.has(p)||m.exposed.has(next))continue;
    let edge=p;
    while(m.hidden.get(edge)?.[back]!=null)edge=m.hidden.get(edge)[back];
    const beyond=edge+shift[back];
    if(m.exposed.has(beyond))continue;
    const links=m.hidden.get(edge)??[];
    links[back]=beyond;
    m.hidden.set(edge,links);
    const from=[];
    from[d]=edge;
    m.hidden.set(beyond,from);
    found.push({arrival:p,implies:beyond});
  }
  return found;
}

export class MobileRelay extends Investigation {
  constructor(k){
    super(k,'mobile-relay');
    this.pairs=new Map();
  }
  recognize(b){
    if(!licensed(b,6))return;
    const m=lattice(b.rows,this.prior);
    if(!m)return;
    const v=register(m,b.rows);
    if(!v.items.size||v.fixed.size<3)return;
    Object.assign(m,{pairs:this.pairs,fixed:new Set(),tracks:new Map(),edges:new Map(),cuts:new Map(),exposed:new Set(),
      camera:new Map(),hidden:new Map(),rejected:new Set(),blocked:new Set(),visited:new Set(),history:[],loading:false});
    update(m,v);
    // A single coincidental circle on an unrelated tiled background
    // cannot launch a transport experiment.
    if(!jumps(m,m.state).length&&!v.mobile.size)return;
    if(!this.prior&&population(m,m.state).length<2)return;
    return m;
  }
  decide(m,b){
    if(m.stopped)return;
    if(!m.plan?.steps.length){
      m.plan=solveRelay(m,m.state,b.left);
      if(!m.plan)return;
    }
    let t=m.plan.steps[0];
    const s=m.state;
    if(!t.d&&!m.loading&&(!m.view.visible.has(t.to)||!m.view.visible.has(t.p))){
      // A known landing need not be clickable in this viewport. A
      // transport that was observed scrolling the scene can bring it back.
      const q=m.view.visible.has(t.to)?t.p:t.to;
      const [x,y]=point(m,q),edge=Math.floor(m.n/2);
      const aim=x<edge?3:y<edge?1:x+edge>=m.size[0]?4:2;
      const shift=m.camera.get(aim)??m.camera.get(reverse[aim]);
      if(!shift||!ride(m,s,aim)||m.blocked.has(edgeKey(s,{d:aim})))return;
      t={d:aim,pan:true};
      m.plan={steps:[t,...m.plan.steps.slice(0,1)],expanded:0,purpose:'reframe'};
    }
    let command,law,forecast;
    if(t.d){
      if(!licensed(b,t.d))return;
      const projected=ride(m,s,t.d);
      command=act(t.d);
      law='transport';
      forecast={carriers:projected?.changed??[],boundary:!!t.probe};
    }else{
      if(!m.loading&&!jumps(m,s).some(a=>a.p===t.p&&a.to===t.to)){
        m.plan=undefined;
        return;
      }
      const target=m.loading?t.to:t.p;
      if(!inside(m,target))return;
      command=click(point(m,target));
      law=t.take?'alternative':'substitution';
      forecast={selected:m.loading?undefined:t.p,source:t.p,partner:t.via,landing:t.to,
        consume:t.take,prior:t.prior,occupied:population(m,s).length};
    }
    const cost=m.plan.steps.reduce((sum,a)=>sum+(a.d?1:2),0)-Number(m.loading);
    return {command,cost,law,forecast,strength:m.plan.purpose==='reduce'?0.99:0.83,
      evidence:{purpose:m.plan.purpose,expanded:m.plan.expanded,passengers:s.items.size,
        movable:s.mobile.size,unseen:m.edges.size,selection:m.loading,remaining:cost}};
  }
  foresee(m,b,action,own){
    const id=numberOf(action),s=m.state;
    const p=id===6?tileAt(m,action.data):undefined;
    m.command={id,p};
    // The selection overlay changes the raster but not the physical
    // position. Keep world coordinates and hidden passengers as well.
    m.history.push({hash:b.o.frame_hash,state:s,origin:m.origin,view:m.view,
      selected:m.loading?m.plan?.steps[0]?.p:undefined});
    const questions=[];
    if(id===6){
      const landing=m.loading&&m.plan?.steps[0];
      if(landing?.to===p){
        const {p:from,via,to,a,b:partner,take,prior}=landing;
        m.expected=applyJump(s,landing);
        questions.push({relation:'landing',expect:[null,a],read:v=>v?.visible.has(from)&&v.visible.has(to)?
          [v.items.get(from)??null,v.items.get(to)??null]:undefined,laws:['transport','reservation'],
          coherences:['C05','C06'],rival:'uncommitted or obstructed destination'});
        questions.push({relation:'intermediate',expect:take?'consumed':'retained',
          read:v=>v?.visible.has(via)?v.items.get(via)===partner?'retained':v.items.has(via)?'replaced':'consumed':undefined,
          laws:['substitution','alternative'],coherences:['C11','C19','C21'],prior,
          rival:'consumption independent of the ordered pair'});
        // An uncharted cut through a seat is weak evidence. A usable
        // rail into unsurveyed terrain is stronger. An observed feeder
        // already accounts for the queue behind its visible end.
        const onward=[...m.edges.keys()].some(p=>!m.hidden.has(p))||
          m.cuts.size>0&&[...s.items.values()].some(x=>x!==m.goal&&x!=='post');
        const end=take&&population(m,m.expected).length===1&&!onward;
        questions.push({relation:'survivor',expect:end,onCredit:true,read:(_,next,credit)=>credit,
          laws:['alternative'],coherences:['C14'],rival:'additional population or condition out of view'});
      }else{
        m.expected=s;
        const choices=ordered(jumps(m,s).filter(a=>a.p===p).map(a=>a.to));
        questions.push({relation:'offered-landings',expect:choices,read:v=>v&&ordered(v.hint),
          laws:['alternative','reservation'],coherences:['C06','C13','C21'],
          rival:'different admissible partner or landing support'});
      }
    }else if(dirs.includes(id)){
      m.expected=ride(m,s,id)??s;
      const wait=ordered(m.expected.mobile);
      questions.push({relation:'coupled-displacement',expect:wait,read:v=>v&&ordered(v.mobile),
        compare:(actual,expected)=>equals(actual.filter(p=>m.view.visible.has(p)),
          project(expected,m.pendingView).filter(p=>m.view.visible.has(p))),
        laws:['transport','reservation'],coherences:['C04','C07','C21'],rival:'independent motion or congestion'});
      for(const {p,to,load} of m.expected.changed??[]){
        if(load==null)continue;
        questions.push({relation:'carried-passenger',subject:p,expect:load,
          read:v=>v?.visible.has(to)?v.items.get(to)??'empty':undefined,laws:['transport','substitution'],
          coherences:['C04','C06','C21'],rival:'a neighboring support moved without this item'});
      }
    }
    return questions;
  }
  perceive(m,b,action,next,credit){
    if(!credit)m.pendingView=register(m,next.rows);
    return credit?undefined:m.pendingView;
  }
  revise(m,b,action,next,credit,own,v,results){
    const ref=next.o.observation_ref;
    if(credit){
      const {base,goal,deck,rail,rim}=m;
      this.prior={base,goal,deck,rail,rim};
      return {objective:'credited'};
    }
    if(!own){update(m,v,m.expected);m.plan=undefined;m.loading=false;return}
    const t=m.plan.steps[0],s=m.state,notes=[];
    if(!t.d&&!m.loading){
      if(!v.hint.has(t.to)){
        const key=t.p+'/'+t.via+'/'+t.to+'/'+stateKey(s);
        m.rejected.add(key);
        m.plan=undefined;m.stopped=true;
        return {learned:true,blocked:true,back:1,reason:'destination withheld',exclusion:key};
      }
      m.loading=true;
      return {choices:v.hint.size};
    }
    const before=stateKey(s);
    if(t.d)notes.push(...incoming(m,v,t.d));
    m.loading=false;
    m.plan.steps.shift();
    const discovered=update(m,v,m.expected);
    const state=stateKey(m.state);
    if(!t.d&&v.items.get(t.to)===t.a&&v.visible.has(t.via)){
      const pair=t.a+'/'+t.b,consumes=!v.items.has(t.via);
      const claim=this.k.expect({scope:this.name,subject:pair,relation:'consumes-partner',
        object:true,alternative:'persistent partner'});
      const proof=this.k.justify(claim,consumes,{ref,kind:'jump-pair',before:b.o.observation_ref});
      m.pairs.set(pair,{proof,consumes});
      notes.push({pair,consumes,proof});
    }
    const failed=results.some(t=>t.matched===false);
    const shifted=v.offset.some(Boolean);
    if(shifted){
      notes.push({translation:v.offset});
      if(t.d)m.camera.set(t.d,v.offset);
    }
    if(before===state&&!shifted){
      m.blocked.add(edgeKey(s,t));
      if(!t.d){m.stopped=true;return {learned:true,blocked:true,reason:'refused jump',back:1}}
    }
    const route=m.plan.steps[0];
    const onTrack=route?.d&&['board','extend'].includes(m.plan.purpose)&&
      m.expected?.changed?.some(t=>t.load===m.goal&&m.state.items.get(t.to)===m.goal)&&
      !!ride(m,m.state,route.d);
    // A translation alone cannot invalidate a plan in world space.
    // Re-optimizing on every camera motion can alternate equal-cost
    // orderings forever. New terrain or a failed prediction does matter.
    if((failed||discovered)&&!onTrack||before===state)m.plan=undefined;
    // A global change of appearance without a successor in the
    // predicted population can advertise an impasse. Require evidence
    // from several retained locations, not mere loss through scrolling.
    const changedRole=!t.d&&population(m,m.expected).filter(p=>v.visible.has(p)&&
      v.items.has(p)&&v.items.get(p)!==m.goal);
    if(!t.d&&!shifted&&population(m,m.state).length===0&&changedRole.length>=2&&
       !jumps(m,m.expected).length){
      m.rejected.add(t.p+'/'+t.via+'/'+t.to+'/'+stateKey(s));
      m.stopped=true;
      return {learned:true,blocked:true,reason:'no successor after collective change of role',back:1,notes};
    }
    return {notes,learned:discovered||failed};
  }
  restore(m,b,control){
    const index=control.host==='reset'?0:m.history.length-1;
    const saved=m.history[index];
    if(!saved||saved.hash!==b.o.frame_hash)return false;
    m.history.length=index;
    m.last=b.rows;m.origin=saved.origin;
    m.view=saved.view;m.state=saved.state;
    m.stopped=false;m.loading=false;m.plan=undefined;
    m.expected=undefined;
    if(saved.selected!=null){
      // Undo of a landing can restore the active source. A different
      // source can be selected directly. Avoid replaying the rejected pair.
      const next=solveRelay(m,m.state,b.left+1);
      if(next){
        m.plan=next;
        m.loading=next.steps[0].p===saved.selected;
      }
    }
    return true;
  }
}
