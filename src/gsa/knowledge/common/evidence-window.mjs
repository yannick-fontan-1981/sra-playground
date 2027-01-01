// Decide which counterfactual can be checked on this image. A preview
// can temporarily replace the pixels that attest a gate's actual state.
// This valuation is local to a single live representation.
import {images,closed,configure,visibleCondition} from '../../factors/processes.mjs';

function obscures(tile,g){
  return !!tile&&!tile.flat&&tile.center!==g.floor&&tile.center!==g.signal&&
    tile.center!==tile.corner&&tile.ends.length>0&&tile.ends.every(k=>k===tile.center);
}

export function inspectWindow(x,reading,cost,settings){
  const {m}=x,{g}=m,{map,state:s}=reading;
  if(!g.gates.length||!map||!s.mirrors.length&&!x.revisit?.size)return;
  const surface=reading.faces?{...g,reflectors:reading.faces}:g;
  if(surface.reflectors.length!==s.mirrors.length)return;
  if(!cost.assess(0,5*g.gates.length+2*s.mirrors.length*Math.max(g.w,g.h)))return;
  const checkAll=settings.continuous;
  const overlay=new Set(images(surface,s,true).filter(t=>s.agents.includes(t.from)&&
    obscures(map.cells[t.to],g)).map(t=>t.to));
  const revisit=x.revisit??=new Map();
  const mask=[],follow=[],evidence=[];
  for(const t of g.gates){
    if(!t.condition||t.submerged)continue;
    const i=t.i;
    const open=visibleCondition(g,s,map,t);
    if(open==null)continue;
    const expected=!closed(s,t);
    if(overlay.has(i)&&!checkAll){
      if(!revisit.has(i))revisit.set(i,{prediction:expected,age:0});
      revisit.get(i).age++;
      if(!settings.lateOnly)mask.push({i,expected});
      evidence.push({i,sense:'occluded',expected});
    }else if(checkAll||revisit.has(i)){
      const prior=revisit.get(i);
      evidence.push({i,sense:'measured',open,expected,...prior});
      if(!settings.noReturn)follow.push({i,open});
      revisit.delete(i);
    }
  }
  if(!evidence.length)return;
  // Suppress only the unreadable pixels for fitting the common condition.
  // Pass through all other readouts, even if they refute the project.
  if(mask.length){
    const cells=map.cells.slice();
    for(const {i} of mask)cells[i]={...cells[i],flat:true};
    reading.map={...map,cells};
  }
  return ()=>{
    for(const {i,expected}of mask)g.barrier[i].open=expected;
    for(const {i,open}of follow)g.barrier[i].open=open;
    if(mask.length||follow.length)configure(g,s,g.relation);
    return evidence;
  };
}
