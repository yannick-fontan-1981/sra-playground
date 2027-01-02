// A carrier may owe something only until the recipients have used it.
// Use this comparison on possible successors. Nothing here releases a
// real commitment on the strength of a prediction alone.
import {port,publish,derive} from './conditional-effort.mjs';

export const request=port('conditional remainder','effort','projected');
const burden=port('outstanding use','recipient','projected');
const validity=port('required condition','service','projected');
const current=port('available service','service','projected');
const residual=port('available service','service','after release');
const definitions=[
  ['live',request,[burden,validity],['conditional-service','release-permitted'],1,
    'revalue the still-dependent obligations','reopening a previous debt',
    'continuous condition','require the service until joint completion'],
  ['population',burden,[],['distinct-receivers','interchangeable'],1,
    'count all receivers still outside','anonymous satisfaction',
    'specific identity owed','replace a recipient by another with the same role'],
  ['identity',burden,[],['distinct-receivers','named','identities-established'],2,
    'count unsatisfied named receipts','identity of recipients',
    'unproven correspondence','exchange the names of two recipients'],
  ['exposure',validity,[current,residual],['bearer-needed-elsewhere'],1,
    'test the service both before and after a release','a possible substitute',
    'unmodeled participant','retain a different bearer during the release'],
  ['immediate',validity,[current],['instantaneous'],2,
    'check only the instant of use','local availability',
    'release during passage','make simultaneous consumption compulsory'],
  ['present',current,[],['polarity-known','joint-projection'],1,
    'evaluate the condition in the predicted state','direction of the condition',
    'uncertain effect','reverse the direction of one requirement'],
  ['withdraw',residual,[],['polarity-known','isolatable-bearers'],1,
    'remove the temporary bearers counterfactually','other supports',
    'unknown substitution','retain only a fixed support'],
  ['trace',port('available service','service','before'),[],['earlier-use'],1,
    'observe prior satisfaction','past evidence',
    'stale observation','change the condition before use']
];
function direct(f){
  if(!f['conditional-service']||!f['release-permitted']||!f['distinct-receivers']||
    !f['polarity-known']||!f['joint-projection'])return [];
  const identity=f.interchangeable?'population':
    f.named&&f['identities-established']?'identity':null;
  if(!identity)return [];
  if(f['bearer-needed-elsewhere']&&f['isolatable-bearers'])
    return [identity,'present','withdraw','exposure','live'];
  if(f.instantaneous)return [identity,'present','immediate','live'];
  return [];
}
const contract={definitions,request,direct,tag:'outstanding-uses',
  parent:['only compare alternatives','reassess after every receipt','never conclude success from a price'],
  subject:'conditional service',roles:['service','recipient','bearer','substitute'],
  invalidate:['lost recipient','changed service'],
  orderOfProof:'identify outstanding beneficiaries, then compare expected availability',
  conversion:'aggregate in equivalent partial obligations before scaling by effort',
  horizon:'until the projected receipt is contradicted or a recipient loses its result',
  riskOfUse:'retiring a required service too early'};
export const profiles=opts=>publish(contract,opts);
export function consult(facts,cost,opts={}){
  return derive(contract,facts,cost,{direct:opts.directValidity,reverse:opts.reverseValidity,
    inherited:opts.inheritedValidity,withhold:opts.withholdValidity});
}

// A duty names no solver. A consumer supplies only a receipt count,
// transient progress and service availability under two hypotheses.
export function assessDuty(due,started,ready,survives,policy){
  if(due<=0&&!policy.keepExpired)return 0;
  let price=0;
  if(due>0&&!policy.noRemaining)
    price=(due-(started&&!policy.noPosition ? 0.5 : 0))/2;
  if(!policy.ignoreClosed&&!ready)price++;
  if(!policy.ignoreAbsent&&!survives)price++;
  return price;
}
