// Keep two readings of a framed surface when the projecting condition
// predicts a change. A doorway can uncover ordinary floor. A retractable
// support can extend a different material around the same control sign.
import {closed,visibleCondition} from '../../factors/processes.mjs';

const plain=(s,i)=>!['agents','crates','mirrors','threats','bridges','covered'].some(k=>s[k]?.includes(i));
export function alternatives(g,view,cost){
  const choices=[];
  if(!g.gates.some(t=>!t.dir&&!t.submerged&&t.condition))return;
  if(!cost.assess(0,g.gates.length*(view.ways.length+2)))return;
  for(const t of g.gates){
    if(t.dir||t.submerged||t.layered||!t.condition||!plain(view.from,t.i)||!closed(view.from,t))continue;
    const a=g.cells[t.i];
    if(a.center!==t.key||t.key===g.signal||a.center===g.floor||
      !a.ends?.length||a.ends[0]===g.signal||!a.ends.every(k=>k===a.ends[0]))continue;
    if(!view.ways.some(w=>plain(w.state,t.i)&&!closed(w.state,t)))continue;
    choices.push({site:t.i,condition:t.condition.plates.slice(),prior:a.ends[0],mark:a.center,
      uncovered:g.floor,extended:g.signal});
  }
  if(choices.length)view.material=choices;
}
export function distinguish(g,reading,view,cost,options={}){
  const rows=view.material;
  if(!rows||!reading.map||!cost.assess(0,6*rows.length))return;
  const changes=[];
  for(const c of rows){
    const i=c.site,t=g.barrier[i],a=reading.map.cells[i];
    if(!a||a.flat||!plain(reading.state,i)||closed(reading.state,t))continue;
    const floor=visibleCondition(g,reading.state,reading.map,t);
    const support=a.center===c.mark&&a.ends?.length&&a.ends.every(k=>k===c.extended);
    const observed=support?'surface':floor?'floor':'neither';
    const adopted=!!support&&!options.refuseReading;
    if(adopted)t.submerged=true;
    changes.push({site:i,observed,adopted});
  }
  return changes.length?changes:undefined;
}