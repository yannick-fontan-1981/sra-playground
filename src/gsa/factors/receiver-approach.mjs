// A pending visit is a hypothesis about a specific receiver and
// stance. Check whether the same experiment is still expressible.
import {key,at,unit} from './scene.mjs';
import {endpoint} from './contact-functions.mjs';

export const nearFields='due missing protected unavailable recoded far attempted refused absent unsupported risk short retained released';
export const nearCounts=()=>Object.fromEntries(nearFields.split(' ').map(k=>[k,0]));

export function inspectNext(held,view,permit,allowed,plans,tracker,seen,refused,evidence,answer){
  if(held?.steps!==2)return;
  if(!view)return 'missing';
  if(!permit)return 'protected';
  const name=held.description.split('|')[0];
  const d=unit.findIndex((v,i)=>i>0&&key(at(view.actor.p,v))===name);
  if(d<=0)return 'far';
  const cell=view.m.at(at(view.actor.p,unit[d]));
  if(!cell||name+'|'+cell.code!==held.description)return 'recoded';
  if(!allowed?.has(d))return 'unavailable';
  if(seen.has(held.description))return 'attempted';
  if(refused.has(key(view.actor.p)+'>'+held.description))return 'refused';
  const plan=plans?.find(t=>t.description===held.description&&t.steps===1);
  if(!plan)return 'absent';
  if(answer?.continued)return 'retained';
  const candidate=endpoint(view,tracker,plan,evidence);
  if(!candidate)return 'short';
  const scores=Object.values(candidate.predictions);
  if(scores.includes('loss'))return 'risk';
  if(!scores.includes('remote')&&!scores.includes('credit'))return 'unsupported';
  return 'released';
}
