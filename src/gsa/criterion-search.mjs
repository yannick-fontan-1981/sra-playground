import {original} from './principle-lab.mjs';

export const applies=(rule,facts)=>!!rule.when?.every(([k,v])=>facts[k]===v);
export const initialCriteria={veto:[],composition:'shortest'};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const proof=new Set(['local-response-supported','method-supported','cross-supported']);

// Compare the cost only after both routes have established public support.
// The two probes start at the fork, so sunk actions cannot favour either one.
export function contrast({direct,probe}){
  if(!proof.has(direct.at(-1).status))return 'unresolved';
  if(!proof.has(probe.at(-1).status))return 'loss';
  return probe.length>direct.length?'waste':probe.length<direct.length?'gain':'neutral';
}

// Criteria operate on sets of proposals, independently of the names, polarity
// and order of the literals that produced the proposals.
export function select(catalogue,criteria,rows){
  const {incumbent,candidates}=catalogue;
  const shortest=candidates.filter(c=>c.when.length===incumbent.when.length);
  const pool=candidates.filter(c=>{
    if(criteria.composition==='shortest')return shortest.includes(c);
    if(criteria.composition==='agreement')
      return shortest.every(other=>other.when.every(a=>c.when.some(b=>same(a,b))));
    return shortest.some(other=>other.when.every(a=>c.when.some(b=>same(a,b))));
  });
  const rankings=pool.map(rule=>{
    const hits=rows.filter(e=>applies(rule,e.facts));
    const rejected=hits.filter(e=>criteria.veto.includes(contrast(e))).map(e=>e.source);
    const saved=hits.filter(e=>contrast(e)==='gain').map(e=>e.source);
    return {when:rule.when,rejected,saved,rule};
  });
  const winner=rankings.find(r=>!r.rejected.length)?.rule;
  const rule=winner?{...incumbent,when:winner.when,derivedFrom:winner.support}:original;
  return {rule,rankings:rankings.map(({rule,...r})=>r)};
}

export function catalogue(lab){
  const {rule:incumbent,phase}=lab.state();
  if(phase!=='adopted')throw Error('expected an adopted principle');
  // Preserve every demonstrated repair and use only admissible refinements.
  const repairs=lab.checkpoint().events.filter(e=>(e.repair.length||e.outcome==='verified')&&applies(incumbent,e.facts));
  const candidates=lab.candidates().filter(r=>!r.reason&&r.when.length>=incumbent.when.length&&
    repairs.every(e=>applies(r,e.facts)));
  const index=candidates.findIndex(c=>same(c.when,incumbent.when));
  if(index<0)throw Error('incumbent no longer admissible');
  candidates.unshift(...candidates.splice(index,1));
  return {incumbent,candidates};
}

// Generate the powerset of observed objections. Require a separate witness
// for each objection even if two selectors happen to pick the same rule.
export function revise(catalogue,rows){
  const deficits=[...new Set(rows.map(contrast).filter(k=>k==='loss'||k==='waste'))].sort();
  const gains=rows.filter(e=>contrast(e)==='gain');
  const witnesses=Object.fromEntries([...deficits,'gain'].map(k=>[k,rows.filter(e=>contrast(e)===k).map(e=>e.source)]));
  const options=[];
  if(deficits.length&&gains.length){
    const subsets=deficits.reduce((sets,k)=>sets.concat(sets.map(set=>[...set,k])),[[]]);
    for(const composition of ['shortest','agreement','refine'])for(const veto of subsets){
      const criteria={veto,composition};
      const {rule,rankings}=select(catalogue,criteria,rows);
      // Counterfactual tie-breaking. A selector may appear safe merely
      // because the first surviving rule happened to avoid a bad activation.
      const exposed=rankings.filter(r=>!r.rejected.length).flatMap(r=>
        rows.filter(e=>applies(r,e.facts)&&deficits.includes(contrast(e)))
          .map(e=>({when:r.when,source:e.source,deficit:contrast(e)})));
      const missed=[...new Set(exposed.map(e=>e.deficit))];
      const lost=gains.filter(e=>!applies(rule,e.facts)).map(e=>e.source);
      const collateral=rows.filter(e=>applies(rule,e.facts)&&deficits.includes(contrast(e))).map(e=>e.source);
      options.push({criteria,rule,missed,exposed,lost,collateral,considered:rankings.length,
        admissible:!missed.length&&!lost.length&&!collateral.length});
    }
  }
  // Keep the least expansive grammar sufficient for all the supported contrasts.
  const winner=options.find(o=>o.admissible);
  return {witnesses,options,winner};
}
