import {Investigation,licensed} from './law-program.mjs';
import {patchBoard,patchTargets,readLayers} from './metric-cells.mjs';
import {layers,surface,moveLayer,identifyLayer,geometry} from './layer-transfers.mjs';
import {inventory,nextTransfer} from './layer-schedule.mjs';

const complete=(m,v)=>m.targets.some(t=>t.demand.every((ink,j)=>ink===v[j]));
const omit=(a,q)=>q==null?a:a.map((t,i)=>q===i?'?':t);
export class StackedMosaic extends Investigation {
  constructor(k){super(k,'stacked-mosaic')}
  recognize(b){
    if(![1,2,3,4,6].every(i=>licensed(b,i)))return;
    const m=patchBoard(b.rows);
    if(!m)return;
    m.s=layers(m);
    m.targets=patchTargets(m);
    if(!m.targets.length)return;
    const score=t=>{
      const o=inventory(m,m.s,t.demand);
      return o.need.length*m.w*m.h+o.required+o.excess.length;
    };
    m.targets.sort((a,b)=>score(a)-score(b));
    m.target=m.targets[0];
    m.history=[];m.discoveries=[];
    return m;
  }
  decide(m,b){
    if(m.lost)return;
    if(!m.plan?.commands.length)m.plan=nextTransfer(m,m.s,m.target);
    const leg=m.plan;
    if(!leg||leg.commands.length>b.left)return;
    const command=leg.commands[0],t=moveLayer(m,m.s,command);
    const {p,q,purpose,assigned,missing,surplus,identity,minimum}=leg;
    const {scale,at}=m.target;
    return {command,law:purpose==='install'?'correspondence':'occlusion',
      strength:0.987,cost:leg.commands.length,evidence:{scale,at,p,q,purpose,identity,
        width:m.w,height:m.h,equivalentPlacements:m.targets.length,
        assigned,missing,surplus,minimum,discoveries:m.discoveries,
        dimensions:[geometry(m,p),geometry(m,q)]},
      forecast:{effect:t.effect,top:t.s.selected,unseen:t.uncertain?t.from:undefined}};
  }
  foresee(m,b,c){
    const t=m.prediction=moveLayer(m,m.s,c);
    const raster=surface(t.s.piles),unknown=t.uncertain?t.from:undefined;
    const result=[
      {relation:'controlled-top',expect:t.s.selected,read:v=>v?.selected,
        laws:['correspondence','joint'],coherences:['C01','C04','C07','C20'],
        rival:'selection moves independently of the selected load'},
      {relation:'metric-material',expect:omit(raster,unknown),read:v=>v&&omit(v.visible,unknown),
        prior:this.experience.get('material'),
        laws:['correspondence','joint','occlusion'],coherences:['C01','C02','C04','C06','C07','C13','C20','C28'],
        rival:'an occupied neighbor blocks entry, rigid area or a connected patch is transported'},
      {relation:'template-credit',expect:complete(m,raster),onCredit:true,read:(_,n,credit)=>credit,
        laws:['correspondence','joint'],coherences:['C02','C04','C06','C07','C13','C20'],
        rival:'black background is unconstrained, or every hidden copy counts'}
    ];
    if(t.from!=null)result.push({
      relation:t.uncertain?'unseen-bed':'restored-support',expect:raster[t.from]??'vacant',
      read:v=>v?v.visible[t.from]??'vacant':undefined,
      prior:t.uncertain?undefined:this.experience.get('restore'),
      laws:['occlusion','retrigger'],coherences:['C04','C10','C11','C17','C24','C28'],
      rival:'a further copy is exposed, the previous top was consumed or the last occupant left paint'});
    result.push({relation:'metric-extent',expect:[],read:v=>v?.irregular,
      laws:['correspondence','joint'],coherences:['C01','C02','C06','C13','C20'],
      rival:'the old size persists, or a former occupant still shows through a border'});
    return result;
  }
  perceive(m,b,c,next,credit){
    if(!credit)return readLayers(m,next.rows);
  }
  revise(m,b,c,next,credit,own,v,checks){
    if(credit)return {objective:'credited'};
    m.history.push({s:m.s,hash:b.o.frame_hash});
    const a=m.prediction,r=identifyLayer(a,v);
    if(!r){
      m.lost=true;m.plan=undefined;
      if(own)return {blocked:true,back:1,reason:'unpredicted motion beyond the exposed layer'};
      return;
    }
    m.s=r.s;
    if(own)m.plan.commands.shift();else m.plan=undefined;
    if(a.from!=null&&checks[1].matched)this.experience.set('material',checks[1].proof);
    if(r.exposed){
      const discovery={at:a.from,under:a.cover,exposed:r.exposed,proof:checks[3].proof};
      m.discoveries=m.discoveries.concat(discovery);
      return {learned:true,discovery};
    }
    const restoration=checks.find(t=>t.relation==='restored-support');
    if(restoration?.matched&&m.s.piles[a.from].length)
      this.experience.set('restore',restoration.proof);
    return {learned:true,covered:a.below,empty:r.empty};
  }
  restore(m,b,action){
    const j=action.host==='reset'?0:m.history.length-1;
    if(m.history[j]?.hash!==b.o.frame_hash)return false;
    m.s=m.history[j].s;m.history.length=j;m.plan=undefined;m.lost=false;
    return true;
  }
}
