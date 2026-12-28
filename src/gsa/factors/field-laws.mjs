// Each run is immutable. Store phase, exhausted surface and duration
// only for the hypotheses which need them, as part of state identity.
import {distinct} from './collections.mjs';

export function remembered(state,objects,retention,placed){
  const {unit,span}=retention;
  const standing=new Map();
  for(const [id,left] of state.claims??[]){
    if(left<0||left>1)standing.set(id,left<0?left:left-1);
  }
  for(const [i,t] of objects.entries())if(placed(t))
    standing.set(unit==='site'?t.i:i,span);
  return [...standing].sort(([a],[b])=>a-b);
}
export function nextClocks(g,state,law,drift){
  const next=[];
  const hazards=state.hazards.map((q,i)=>{
    const {period=1,phase=0,steps=1}=law.clocks[i]??{};
    const at=state.phases?.[i]??phase;
    next[i]=(at+1)%period;
    if(next[i]!==0)return q;
    for(let k=0;k<steps;k++)q=drift(g,q,1)??drift(g,q,-1)??q;
    return q;
  });
  return {hazards,phases:next};
}

export function transferAt(g,o,law,result){
  if(!g.paint.has(o.i))return;
  const pigment=result.material?.[o.i]??g.paint.get(o.i);
  if(pigment===g.ground||law.transfer==='first'&&o.acquired)return;
  const old=o.type;
  o.type=pigment;
  if(law.transfer==='first')o.acquired=true;
  if(law.transfer==='trade'||law.transfer==='spend')
    result.material[o.i]=law.transfer==='trade'?old:g.ground;
}
export function retentionKeys(s){
  return JSON.stringify([s.phases,s.claims,s.material,s.objects.map(t=>!!t.acquired)]);
}

// Compile candidate dimensions from the structure of the inferred
// universe. Boundary asymmetry, interaction duration, the contact law
// and a clock are independent choices. No visible trace is required
// to construct the alternatives themselves.
export function fieldDimensions(g,menu,cut={}){
  const axes=[];
  const add=(key,values)=>{if(values.length)axes.push({key,values})};
  if(!cut.noWrap)add('wrap',[[1,2],[3,4],[1],[2],[3],[4]]);
  if(g.start.hazards.length&&!cut.noClock){
    const clocks=[];
    for(const period of [2,3])for(let phase=0;phase<period;phase++){
      for(let i=0;i<g.start.hazards.length;i++)
        clocks.push(g.start.hazards.map((_,j)=>i===j?{period,phase}:{}));
      if(g.start.hazards.length>1)clocks.push(g.start.hazards.map(()=>({period,phase})));
    }
    add('clocks',clocks);
    if(menu.includes(5))add('wait',[true]);
  }
  if(g.start.objects.length>1){
    add('vacancy',['initial','joint']);
    add('together',[true]);
    add('retention',['actor','site'].flatMap(unit=>[-1,2,3].map(span=>({unit,span}))));
    if(!cut.noRetain)add('adhesion',distinct(g.start.objects.map(t=>t.type)));
  }
  if(g.paint.size&&!cut.noTransmission)add('transfer',['first','trade','spend']);
  return axes;
}
export function applicableField(law){
  return (!law.clocks||law.autonomous)&&(!law.wait||law.autonomous&&!law.release)&&
    (law.adhesion==null||law.retain)&&(!law.transfer||law.transmit);
}
