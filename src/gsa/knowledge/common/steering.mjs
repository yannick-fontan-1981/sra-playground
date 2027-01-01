// A projected secondary effect need not have a second decision-maker.
// This one-time description contains neither commands nor coordinates.
import {conditions} from './initiative.mjs';

export function steering(project){
  const evidence=conditions(project);
  const {agents}=project?.ending??{};
  const solo=Array.isArray(agents)?agents.length===1:null;
  return {...evidence,solo};
}

export function accept(e,rule){
  if(!['single','near','independent','joint','guarded','immediate','either','late'].includes(rule))
    throw new TypeError('Unknown steering rule');
  const allow=rule==='late'||rule==='single'&&e.solo===true||
    rule==='near'&&e.solo===true&&e.immediate||
    rule==='immediate'&&e.immediate||
    rule==='either'&&(e.solo===true||e.immediate)||
    rule==='independent'&&e.independent===true||
    rule==='joint'&&e.independent===true&&e.immediate;
  return {...e,defer:e.contingent&&!allow};
}