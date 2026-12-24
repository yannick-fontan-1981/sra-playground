// Estimate a depleting quantity from public pixels. A pair of consecutive
// contractions defines a tentative unit. A conflicting observation invalidates
// the extrapolation. Only a past increase at an inset can justify a detour.
const stamp=({x,y,w,h})=>[x,y,w,h].join('/');
function rectangles(rows,token){
  const width=rows[0].length,seen=new Set(),found=[];
  for(let y=0;y<rows.length;y++)for(let x=0;x<width;x++){
    if(rows[y][x]!==token||seen.has(x+y*width))continue;
    const points=[x+y*width];
    seen.add(points[0]);
    let low=x,high=x,end=y;
    for(const p of points){
      const i=p%width,j=Math.floor(p/width);
      low=Math.min(low,i);high=Math.max(high,i);end=Math.max(end,j);
      for(const [u,v]of [[i-1,j],[i+1,j],[i,j-1],[i,j+1]]){
        const q=u+v*width;
        if(rows[v]?.[u]===token&&!seen.has(q)){seen.add(q);points.push(q)}
      }
    }
    const w=high-low+1,h=end-y+1;
    if(w*h===points.length)found.push({x:low,y,w,h});
  }
  return found;
}

function change(a,b){
  for(const [i,j,w,h]of [['x','y','w','h'],['y','x','h','w']]){
    if(a[j]!==b[j]||a[h]!==b[h]||a[w]===b[w])continue;
    if(a[i]!==b[i]&&a[i]+a[w]!==b[i]+b[w])continue;
    return {axis:i,side:a[i]===b[i]?'start':'end',delta:b[w]-a[w],span:b[w]};
  }
}
export const tokenOf=t=>t?.inset?[...t.counts.keys()].find(k=>k!==t.ink):undefined;
export class Gauge {
  constructor(world){
    this.world=world;
    this.series=new Map();
  }
  prior(token,axis,side,unit){
    if(!this.world.options?.access?.retainGauge)return;
    const k=this.world.knowledge;
    const effects=k.find('increase-after-contact','universe').filter(id=>{
      const {subject,when}=k.meaning(id);
      return subject.token===token&&when.axis===axis&&when.side===side&&
        when.unit===unit&&k.status(id).state==='supported';
    });
    if(effects.length!==1)return;
    const [id]=effects;
    const {source}=k.explain(id).supporting.proofs.find(t=>t.valid);
    return {id,ref:source.ref,gain:k.meaning(id).object,transferred:true};
  }
  update(before,after,state,next){
    const ref=after.o.observation_ref,source=before.o.observation_ref;
    const signals=new Set([...state.cells.values()].map(tokenOf).filter(x=>x!==undefined));
    for(const k of this.series.keys())signals.add(k);
    const entered=state.current===next.current?undefined:tokenOf(state.cells.get(next.current));
    const changes=[];
    for(const token of signals){
      const a=rectangles(before.rows,token),b=rectangles(after.rows,token);
      const prev=this.series.get(token);
      this.series.delete(token);
      const possible=[];
      for(const from of a){
        if(prev&&prev.end!==stamp(from))continue;
        for(const to of b){
          const d=change(from,to);
          if(!d||prev&&(prev.axis!==d.axis||prev.side!==d.side))continue;
          if(!prev&&(d.delta>=0||d.span<Math.abs(d.delta)))continue;
          possible.push({...d,end:stamp(to)});
        }
      }
      if(possible.length!==1)continue;
      const {end,axis,side,delta,span}=possible[0];
      const unit=prev?.unit??-delta;
      if(span%unit!==0||delta%unit!==0)continue;
      const now=span/unit;
      const reading={end,axis,side,unit,now,ticks:prev?.ticks??0,token};
      const {knowledge:k}=this.world;
      const prior=prev?.effect;
      if(prior&&entered===token&&delta/unit+1!==prior.gain)
        k.justify(prior.id,false,{kind:'gauge-after-inset',source,ref});
      if(delta===-unit){
        reading.ticks++;
        if(entered!==token){
          const supported=prior??(reading.ticks>=2&&this.prior(token,axis,side,unit));
          if(supported)reading.effect=supported;
        }
      }else if(prev?.ticks>=2&&entered===token&&delta>0){
        const gain=delta/unit+1;
        const scope=this.world.options?.access?.retainGauge?'universe':this.world.scope;
        const id=k.expect({scope,subject:{token},relation:'increase-after-contact',object:gain,
          when:{axis,side,unit},alternative:'spontaneous change or unrelated event'});
        k.justify(id,true,{kind:'gauge-after-inset',source,ref});
        reading.effect={gain,id,ref};
      }else continue;
      this.series.set(token,reading);
      changes.push({token,now,ticks:reading.ticks,effect:reading.effect});
    }
    return changes;
  }
  read(token){
    const reading=this.series.get(token);
    if(!reading?.effect)return;
    if(this.world.knowledge.status(reading.effect.id).state!=='supported')return;
    return {token,now:reading.now,...reading.effect};
  }
}
