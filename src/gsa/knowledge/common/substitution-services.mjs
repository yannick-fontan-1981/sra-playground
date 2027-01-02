// Functional contracts for substituting a resource or lending a
// participant temporarily. Offer an estimate, never a physical law.
import {port,publish,derive} from './conditional-effort.mjs';

export const request=port('competing occupation','effort','projected');
const demand=port('alternative obligations','recipient','projected');
const service=port('uncommitted support','bearer','during use');
const evidence=port('preserved access','service','without participants');
const contact=port('candidate displacement','support','before use');
const units=[
  ['relief',request,[demand,service],['service-is-conditional','supports-separate'],1,
    'estimate the effort of freeing a bearer','all outstanding duties',
    'shared control','bind two conditions to the same actuator'],
  ['deficit',demand,[],['distinct-regions','all-members-due','different-receipts'],1,
    'compare beneficiaries with empty obligations','unfulfilled receipts',
    'simply interchangeable roles','make another member available'],
  ['loan',service,[evidence],['alternative-already-present','different-roles','temporary-use'],1,
    'reserve the independent service and lend a member elsewhere','a future exit',
    'the same member must stay and leave','require one bearer for the two simultaneous duties'],
  ['replace',service,[contact],['material-available','possible-contact'],2,
    'bring a mobile resource into service','the last participant',
    'untested contact law','reject an apparent displacement on reception'],
  ['survival',evidence,[],['survives-removal','other-receipt-open'],1,
    're-evaluate every support without the participants','independence of the released bearer',
    'condition is still due','substitute only a participant for that material'],
  ['push',contact,[],['rear-and-front','motion-plausible'],1,
    'identify a possible direction of contact','an approach side',
    'occupied or impermeable approach','obstruct every approach side'],
  ['visible',port('preserved access','service','before use'),[],['satisfied'],1,
    'read the current effect','current evidence','unchecked release','withdraw the acting member']
];
function direct(f){
  if(!f['service-is-conditional']||!f['supports-separate']||!f['distinct-regions']||
     !f['all-members-due']||!f['different-receipts'])return [];
  if(f['alternative-already-present']&&f['different-roles']&&f['temporary-use']&&
     f['survives-removal']&&f['other-receipt-open'])return ['deficit','survival','loan','relief'];
  if(f['material-available']&&f['possible-contact']&&f['rear-and-front']&&f['motion-plausible'])
    return ['deficit','push','replace','relief'];
  return [];
}
const spec={definitions:units,request,direct,tag:'alternative-support',
  subject:'transfer of a concurrent charge',roles:['bearer','instrument','recipient','service'],
  parent:['simulate before acting','retain alternative laws','review after observation'],
  orderOfProof:'compare unfinished duties, then find a bearer free during the relevant use',
  invalidate:['a shared actuator','lost service','new evidence against mobility'],
  conversion:'combine distances in sites and unresolved receipts weighted by spatial extent',
  horizon:'until a receipt changes, the bearer is released or the forecast is contradicted',
  riskOfUse:'early commitment of the only free bearer'};
export const profiles=opts=>publish(spec,opts);
export function consult(facts,cost,opts={}){
  return derive(spec,facts,cost,{direct:opts.directResource,reverse:opts.reverseResource,
    inherited:opts.inheritedResource,withhold:opts.suppressResource});
}
