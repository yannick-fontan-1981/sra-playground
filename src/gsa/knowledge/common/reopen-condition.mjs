// Revision of a local implication, independently of its application.
// Disproving sufficiency does not disprove necessity. No mutation of the
// source card, other uses, or long-lived memory is permitted here.
import {testTerms,unique} from './contrast-terms.mjs';

export function implication(terms,measurements){
  let sufficient=true,necessary=true,forCause=0,forEffect=0,unknown=0;
  for(const {facts,observed}of measurements){
    const match=testTerms(terms,facts);
    if(match===null||typeof observed!=='boolean'){unknown++;continue}
    if(match){
      forCause++;
      if(!observed)sufficient=false;
    }
    if(observed){
      forEffect++;
      if(!match)necessary=false;
    }
  }
  const label=(holds,n)=>!holds?'refuted':n?'compatible':'open';
  return {sufficient:label(sufficient,forCause),necessary:label(necessary,forEffect),unknown};
}

export function reopen(terms,measurements,{siblings=[],vary=[],limit=32,compare=false}={}){
  if(!Number.isInteger(limit)||limit<1||limit>32)throw RangeError('Invalid hypothesis budget');
  const before=implication(terms,measurements);
  const work={terms:terms.length*measurements.length,examined:0};
  const active=before.sufficient!=='refuted';
  if(active&&!compare)return {before,active,work};
  // First try a different binding hypothesis: would a neighbouring
  // restriction explain the negative results? Then consider minimal
  // previously untested distinctions. Do not infer a positive example.
  const out={before,active,work,siblings:[],novel:[],cut:false};
  const candidates=unique(siblings.map(unique));
  const keys=new Set(candidates.map(t=>JSON.stringify(t)));
  function consider(rule,where){
    if(work.examined>=limit){out.cut=true;return false}
    work.examined++;
    work.terms+=rule.length*measurements.length;
    const status=implication(rule,measurements);
    if(!status.unknown&&status.sufficient!=='refuted'&&status.necessary!=='refuted')
      where.push(rule);
    return true;
  }
  for(const rule of candidates)if(!consider(rule,out.siblings))return out;
  for(const name of unique(vary))for(const value of [false,true]){
    const rule=[[name,value]];
    if(!keys.has(JSON.stringify(rule))&&!consider(rule,out.novel))return out;
  }
  return out;
}

export function support(revision,facts){
  const count=rules=>rules.filter(t=>testTerms(t,facts)===true).length;
  const previous=count(revision.siblings),fresh=count(revision.novel);
  // When a prior alternative suffices it has precedence over newly
  // generated conjectures. Ties are settled by the original search.
  const priority=previous*(revision.novel.length+1)+fresh;
  return {previous,fresh,priority};
}
