import {Investigation,act,licensed} from './law-program.mjs';
import {crossings} from './crossing-layout.mjs';
import {reserve,seed,agrees,full,front,binding,compile} from './layer-reservations.mjs';
import {readBands,bands} from './band-surfaces.mjs';

export class CrossedSources extends Investigation {
  constructor(k){super(k,'crossed-sources')}
  recognize(b){
    if(![1,2,3,4,6].every(i=>licensed(b,i)))return;
    const m=crossings(b.rows);
    if(!m)return;
    m.s=seed(m);m.history=[];
    if(JSON.stringify(bands(m,m.s))!==JSON.stringify(readBands(m,b.rows)))return;
    return m;
  }
  decide(m,b){
    if(m.lost)return;
    const s=m.s,solution=binding(m,s);
    if(solution?.truncated)return;
    let reset=false,proposal=solution;
    if(!proposal){
      if(!licensed(b,7)||!s.paths.some(p=>p.length))return;
      proposal=binding(m,seed(m));
      if(!proposal||proposal.truncated)return;
      reset=true;
    }
    const {actions,blocks}=compile(m,reset?seed(m):s,proposal);
    if(reset)actions.unshift(act(7));
    if(!actions.length||actions.length>b.left)return;
    const a=reserve(m,s,actions[0]);
    const closing=full(m,s);
    return {command:actions[0],cost:actions.length,strength:0.986,
      law:reset?'reservation':closing?'correspondence':a.ink!=null?'preparation':'alternative',
      evidence:{binding:proposal.best,layers:proposal.paths,alternatives:proposal.ambiguous,
        blocks,states:proposal.states,prefix:s.paths,repair:closing,irreversible:reset,
        front:front(m,s,s.selected),colorBefore:s.palette[s.selected]},
      forecast:{operation:a.event,credit:agrees(m,a.s),pair:[a.r,a.col],layer:a.layer}};
  }
  foresee(m,b,c){
    const a=m.expected=reserve(m,m.s,c),picture=bands(m,a.s);
    return [
      {relation:'control-order',expect:[picture.selected,picture.palette],
        read:v=>v&&[v.selected,v.palette],prior:this.experience.get('rebind'),
        laws:['preparation','alternative'],coherences:['C11','C13','C15','C21','C24'],
        rival:'colors stay at fixed screen coordinates, or all palettes reorder together'},
      {relation:'visible-bands',expect:picture.cells,read:v=>v?.cells,
        prior:this.experience.get(a.event),
        laws:['correspondence','reservation','alternative'],coherences:['C04','C06','C07','C13','C14','C15','C21','C23','C27'],
        rival:'the new segment overwrites prior material or the crossing is an independent pixel'},
      {relation:'prefix-completion',expect:picture.lamps,read:v=>v?.lamps,
        laws:['reservation','preparation'],coherences:['C06','C07','C11','C13','C14','C23','C24'],
        rival:'a lamp indicates visible color agreement instead of insertion length'},
      {relation:'complete-projection',expect:agrees(m,a.s),onCredit:true,read:(_,n,credit)=>credit,
        laws:['correspondence','alternative','reservation'],coherences:['C04','C06','C07','C13','C14','C15','C21','C23','C27'],
        rival:'the shown motif suffices early, or the precise hidden construction is required'}
    ];
  }
  perceive(m,b,c,next,credit){
    if(!credit)return readBands(m,next.rows);
  }
  revise(m,b,c,next,credit,own,v,checks){
    if(credit)return {objective:'credited'};
    const {expected:a,s}=m;
    m.history.push({hash:b.o.frame_hash,s});
    if(checks.every(t=>t.matched)){
      m.s=a.s;
      if(a.event==='rebind')this.experience.set(a.event,checks[0].proof);
      if(['reserve','complement'].includes(a.event))this.experience.set(a.event,checks[1].proof);
      return {learned:true,effect:a.event,complete:full(m,m.s)};
    }
    if(JSON.stringify(v)===JSON.stringify(bands(m,s))){
      if(own)m.lost=true;
      return {learned:true,reason:'refused reservation or projection'};
    }
    m.lost=true;
    if(own)return {blocked:true,back:1,reason:'ambiguous crossing order'};
  }
  restore(m,b,action){
    const j=action.host==='reset'?0:m.history.length-1;
    const saved=m.history[j];
    if(!saved||saved.hash!==b.o.frame_hash)return false;
    m.s=saved.s;m.history.length=j;m.lost=false;
    return true;
  }
}
