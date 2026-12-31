// Same interface and emission point as the autonomous controller.
// Changes are opt-in, applied to measured relations regardless of origin.
import {record} from '../atlas/catalogue.mjs';
import {decisionCycle} from './decision-cycle.mjs';
import {construct} from './alternatives.mjs';
import {relations,expect,revise} from './binding-evidence.mjs';
import {enterprises} from './enterprises.mjs';

export function createInquiry({variation={},...settings}={}){
  const options={obligations:false,independent:true,question:true,visible:true,permitRisk:true,...variation};
  record(variation,[],['obligations','independent','question','visible','permitRisk']);
  if(Object.values(options).some(v=>typeof v!=='boolean'))throw Error('Unsupported intervention');
  const effects={fill:(r,c,ordinary)=>enterprises(r,c,ordinary,options)};
  const extensions={extend:relations,measurements:{exchange:[expect,revise]}};
  return decisionCycle(settings,(r,c)=>construct(r,c,effects),undefined,extensions);
}
