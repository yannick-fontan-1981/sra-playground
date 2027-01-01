// Extension of the common autonomous emitter, fed only the public screen,
// menu and remaining gestures. No contact or goal is nominated by a host.
import {record} from '../atlas/catalogue.mjs';
import {combine} from './constraint-inquiry.mjs';
import {surfaceMeasures} from './reachable.mjs';
import {key} from './surface-facts.mjs';
import {inspectWindow} from './evidence-window.mjs';
import {realize} from './surface-program.mjs';

function mark(x){
  const {pool,state}=x.report;
  x.encountered??=new Set();
  for(const p of pool.conditions.flatMap(c=>c.plates))
    if(state.agents.includes(p)||state.crates.includes(p)||state.mirrors.includes(p)||
      state.threats.includes(p)||state.covered?.includes(p))x.encountered.add(p);
  pool.encountered=[...x.encountered].sort((a,b)=>a-b);
}

export function createInquiry({surface={},...settings}={}){
  record(surface,[],['disabled','passive','noSampling','pooled','depleted','unbound',
    'withoutForecast','noExchange','noContinuation','noSupport','single','noRight',
    'watch','lateOnly','noReturn','continuous','parallel','noJoint','withhold']);
  if(Object.values(surface).some(v=>typeof v!=='boolean')||surface.pooled&&surface.depleted)
    throw Error('Unknown mobility control');
  if(surface.disabled)return combine(settings);
  const controls=Object.freeze({...surface,direct:!!settings.direct});
  return combine(settings,{
    measure(v,...args){
      surfaceMeasures.measure(v,...args);
      const x=v.available.get('mobility');
      if(x?.report?.pool)mark(x);
    },
    forecast(...args){
      const prediction=surfaceMeasures.forecast(...args);
      if(prediction?.view.ways.length>1)prediction.test=true;
      return prediction;
    },
    inspect(x,before,after,ticket,cost){
      const t=surfaceMeasures.inspect(x,before,after,ticket,cost,
        controls.watch?((v,r,c)=>inspectWindow(v,r,c,controls)):undefined);
      if(!t.stop&&x.report)mark(x);
      if(t.actual)t.outcome=key(t.actual);
      return t;
    },
    project(items,context){
      if(controls.passive)return {offers:[],lack:'measurement-only'};
      const r=realize(items,context,controls);
      if(controls.noRight)for(const p of r.offers)p.measureOnly=true;
      return r;
    }
  });
}
