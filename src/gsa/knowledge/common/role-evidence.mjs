// Only a within-session association. A credit is not an observation of
// the final physical position. The token may be an incidental landmark.
import {scan} from '../../factors/scene.mjs';
import {layouts} from '../../factors/lattice.mjs';
import {canonical,immutable} from './knowledge.mjs';
import {acceptToken} from './role-token.mjs';

const same=(x,y)=>canonical(x)===canonical(y);
const nonneg=t=>Number.isSafeInteger(t)&&t>=0;
const copy=x=>structuredClone(x);
const token=t=>acceptToken({pattern:t.pattern,base:t.base,inks:t.inks});
export function resolveMarks(cells){
  const values=cells.filter(t=>t?.pattern).map(token);
  if(!values.length)return {status:'no-figure'};
  if(values.some(t=>!same(t,values[0])))return {status:'competing-figures'};
  return {status:'associated',value:values[0]};
}
// Spend only the residual capacity of a completed step. The charge is
// made before fitting a frame, never on the next episode's allowance.
export function creditEvidence(frame,trace){
  const {proof,applied,review}=trace;
  if(!review?.credit||!applied?.aligned||!applied.actual.p||proof.project?.steps.length!==1)
    return {status:'no-completed-relation'};
  const arrival=applied.forecasts.filter(t=>t.change==='arrival'&&same(t.to,applied.actual.p));
  if(!arrival.length)return {status:'no-predicted-arrival'};
  const {left,branches}=review.cost;
  const area=frame.length*frame[0].length;
  if(branches>=32||left.tests<1||left.edges<area)
    return {status:'capacity'};
  const regions=layouts(scan(frame));
  const bill={branches:1,tests:1,edges:area};
  const result=resolveMarks(regions.map(r=>r.hit(applied.actual.p)));
  return immutable({bill,...result,condition:'arrival-anticipated-credit-observed'});
}

// A memory groups independent episodes, not repeated calls in one turn.
// Conflicting presentations of a single pattern suspend colour-dependent
// use. Keep their evidence for later revision. Never export a command.
export function createAssociations(){
  const seen=new Map();
  function learn(observation,episode){
    if(!nonneg(episode))throw Error('Invalid episode');
    if(observation.status!=='associated')return;
    if(observation.condition!=='arrival-anticipated-credit-observed')throw Error('Missing credit evidence');
    const value=acceptToken(observation.value),key=value.pattern;
    if(!seen.has(key))seen.set(key,new Map());
    const examples=seen.get(key);
    if(examples.has(episode)&&!same(examples.get(episode),value))throw Error('Ambiguous episode');
    examples.set(episode,value);
  }
  function claims(){
    return [...seen].map(([pattern,records])=>{
      const samples=[...records.values()];
      const rival=samples.some(x=>!same(samples[0],x));
      return immutable({pattern,samples,relation:'interacted-before-credit',
        roles:['possible-receiver','incidental-mark'],episodes:[...records.keys()],
        expires:'new-world',counterexample:'inconsistent-visible-signature',
        status:rival?'suspended':'assumed'});
    });
  }
  function exportFacts(minimum=2){
    if(!nonneg(minimum)||minimum<1)throw Error('Empty support');
    return claims().filter(t=>t.status==='assumed'&&t.episodes.length>=minimum)
      .map(t=>copy(t.samples[0])).sort((a,b)=>a.pattern<b.pattern?-1:1);
  }
  return {learn,claims,exportFacts};
}
