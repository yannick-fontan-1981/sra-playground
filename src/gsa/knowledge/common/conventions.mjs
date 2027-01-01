// A convention is tied to the scope of the observed evidence. A change of
// surface can make one explanation inapplicable without disproving it.
import {bind,formGroups} from './witnesses.mjs';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const defects=(targets,values)=>targets.flatMap((t,i)=>t&&!t.includes(values[i])?[i]:[]);
const width=x=>x.alignments.reduce((s,a)=>s+a.rows.length,0);

export function retrieve(x,saved,cost,options={}){
  if(!saved||options.cold)return {reason:'empty-history'};
  if(!same(saved.identity,x.identity))return {reason:'different-geometry'};
  const fits=[];
  for(const law of saved.rules){
    const links=x.alignments.find(t=>t.relation===law.relation);
    if(!links)continue;
    if(!cost.assess(1,links.rows.length*(1+x.domain.length)))return {reason:'retrieval-limit'};
    const targets=bind(links.rows,law,x.domain,x.values.length);
    if(targets)fits.push({law,targets});
  }
  if(!fits.length)return {reason:'inapplicable-history'};
  const [first]=fits;
  if(fits.some(t=>!same(t.targets,first.targets)))return {reason:'ambiguous-history'};
  return {targets:first.targets,rules:fits.map(t=>t.law),applied:true};
}
export function interpretation(x,saved,cost,options={}){
  if(!cost.budget.investigations)return {reason:'no-further-measurement'};
  cost.budget.investigations--;
  const memory=retrieve(x,saved,cost,options);
  if(memory.reason==='retrieval-limit')return memory;
  // A new independent agreement takes precedence over past association.
  // Never turn a failed lookup or contradictory readings into a law.
  const local=formGroups(x.alignments,x.values,x.domain,cost,options);
  const log={...local.log,readings:width(x),memory:memory.reason??'applicable',
    local:local.reason??'supported',retrieved:memory.rules?.length??0};
  const fresh=!!local.targets;
  if(!fresh&&(!memory.targets||!['no-transportable-relation'].includes(local.reason)))
    return {log,reason:local.reason};
  if(!fresh&&options.unlinked)return {log,reason:'inheritance-withheld'};
  const {targets,rules}=fresh?local:memory;
  const pending=defects(targets,x.values);
  const revised=!!(fresh&&memory.targets&&!same(memory.targets,targets));
  if(!pending.length)return {log,reason:'no-unmet-condition'};
  return {log,pending,targets,rules,fresh,revised};
}

// An inherited law is provisionally useful, not a label for future shots.
// Retain only the hypotheses that had a coherent interpretation here.
// Never retain positions, actor names, input sequences or absolute time.
export function retain(x,model,checks,options={}){
  if(!model?.targets||!checks?.credit||!checks.verified||!checks.closed||options.cold)return;
  const rules=model.rules.map(law=>{
    const {relation,attribute,relative,pieces}=law;
    const terms=pieces.map(({value,answer})=>({value,
      answer:options.reverseMeaning&&model.fresh&&relative?1-answer:answer}));
    return {relation,attribute,relative,pieces:terms};
  });
  return {identity:x.identity.slice(),rules,
    evidence:{observations:checks.verified,misread:checks.misread,origin:model.fresh?'induced':'applied'}};
}
