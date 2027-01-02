// Estimate the liability of engaging in a new experiment. Only the
// resulting order of exploration is at stake, never the goal test.
import {port,publish,derive} from './conditional-effort.mjs';

export const request=port('exposure to diversion','effort','before experiment');
const duty=port('pending indispensable service','recipient','on use');
const make=port('service from inventory','support','after conversion');
const position=port('holder available','participant','until discharge');
const lease=port('independent participant','participant','during inquiry');
const transfer=port('accessible material','object','at contact');

const definitions=[
  ['opportunity',request,[duty,make,position],['distinct-needs','probe-still-open'],1,
    'value unfinished work that competes with another use','an admissible experiment',
    'premature commitment','make the probe itself supply the outstanding effect'],
  ['required',duty,[],['walking-cut','unfilled','material-at-risk'],1,
    'remove the site and test relaxed reachability from every participant','a necessary connection in this representation',
    'a bypass by a different mechanism','add a lateral route with the same shortest path'],
  ['provide',make,[transfer],['local-consequence','not-already-promised'],1,
    'project a lasting service from a disposable object','the connecting site',
    'prior claim on the same object','require the object to hold another access'],
  ['supply',transfer,[],['approach-available','coherent-motion'],1,
    'find an approach and a consistent local displacement','a realizable contact',
    'an opposing occupation','occupy the last approach'],
  ['settle',position,[lease],['receipt-still-due'],1,
    'value completing the receipt while access is available','the participant needed at the destination',
    'stranding the only investigator','give all remaining participants simultaneous obligations'],
  ['independent',lease,[],['residual-capacity','distinct-recipients'],1,
    'compare independent participants with simultaneous demands','enough people to perform the experiment',
    'unseen concurrent demand','change a choice of supports to a conjunction'],
  ['release',position,[],['object-can-remain','investigator-still-needed'],2,
    'leave the provision in place and release its maker','availability for another duty',
    'the service follows its maker','make support dependent on proximity'],
  ['momentary',port('holder available','participant','at contact'),[],['approach-available'],1,
    'recognize an immediate opportunity','local availability',
    'duration unknown','extend the requested holding interval']
];

function direct(f){
  if(!f['distinct-needs']||!f['probe-still-open']||!f['walking-cut']||!f.unfilled||
    !f['material-at-risk']||!f['local-consequence']||!f['not-already-promised']||
    !f['approach-available']||!f['coherent-motion'])return [];
  const path=['required','supply','provide'];
  if(f['receipt-still-due']&&f['residual-capacity']&&f['distinct-recipients'])
    path.push('independent','settle');
  else if(f['object-can-remain']&&f['investigator-still-needed'])path.push('release');
  else return [];
  return [...path,'opportunity'];
}
const spec={definitions,request,direct,tag:'unprotected-use',
  subject:'an outstanding service competing with an inquiry',
  roles:['recipient','supply','maker','investigator'],
  parent:['preserve alternative explanations','check the full route','revise on observation'],
  orderOfProof:'obtain a necessary site, a credible provision and the duration of the remaining duty',
  invalidate:['independent access','competing commitment','loss of continuity'],
  conversion:'count outstanding services and remaining approach steps in the local spatial frame',
  horizon:'until the next inquiry, an independent receipt or a refutation',
  riskOfUse:'committing a participant needed by an unobserved alternative'};
export const profiles=opts=>publish(spec,opts);
export function consult(facts,cost,o={}){
  return derive(spec,facts,cost,{direct:o.directOpportunity,reverse:o.reverseOpportunity,
    inherited:o.inheritedOpportunity,withhold:o.suppressOpportunity});
}
