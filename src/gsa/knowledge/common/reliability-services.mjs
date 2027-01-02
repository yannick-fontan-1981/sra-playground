// Price an obligation under competing accounts of its possible bearers.
// All four inputs are projections available before choosing any action.
import {port,publish,derive} from './conditional-effort.mjs';

const priority=port('exposure to a contested capability','effort','during search');
const gap=port('destination lacking local capacity','component','before contact');
const ability=port('contact supplied across a gap','component','before contact');
const rivalry=port('contrast between suppliers','participant','before contact');
const scope=port('validity of the comparison','horizon','during search');
const definitions=[
  ['reserve',priority,[rivalry,scope],['control-choice'],1,
    'defer reliance on a less certain supplier','every route option',
    'delaying an informative intervention','remove the available substitute'],
  ['contrast',rivalry,[ability],['alternate-source','mixed-forecasts'],1,
    'find providers for the same destination with different agreement',
    'different possible skills for each participant','assuming interchangeable positions',
    'let only the uncertain carrier serve the recipient'],
  ['absence',gap,[],['walking-deficit'],1,
    'compare simultaneous demands to occupants after opening all barriers',
    'every presently occupied destination','temporary isolation',
    'add one existing occupant in the demand region'],
  ['replacement',ability,[gap],['common-contact','unanimous-witness'],1,
    'test a possible handover in the same approach conditions',
    'uncertain capability as an option','assuming the approach can be realized',
    'block the modelled line of contact'],
  ['alternatives',ability,[gap],['separate-contact','unanimous-witness'],2,
    'compare alternative means of entering the same region',
    'the outstanding deficit','dissimilar preparations',
    'send the trusted effect to another region'],
  ['lifetime',scope,[],['unresolved'],1,
    'keep the estimate provisional until the next observation',
    'revision after feedback','assuming the world stayed fixed',
    'supply the missing observation before planning'],
  ['confirmed',port('validity of the comparison','horizon','after contact'),[],
    ['outcome-known'],1,'read the return of an actual trial',
    'separation of observation and forecast','using later evidence at choice time',
    'withhold the return']
];
function direct(f){
  if(!f['control-choice']||!f['alternate-source']||!f['mixed-forecasts']||
     !f['walking-deficit']||!f['unanimous-witness']||!f.unresolved)return [];
  const method=f['common-contact']?'replacement':f['separate-contact']?'alternatives':null;
  return method?['absence',method,'contrast','lifetime','reserve']:[];
}
const model={request:priority,definitions,direct,tag:'reliability',
  subject:'substitutable means under unequal evidence',
  roles:['demand','potential bearer','established bearer','contact'],
  parent:['preserve full alternatives','validate the route','revise on feedback'],
  invalidate:['no active substitute','new observation','changed demand'],
  conversion:'express forecast disagreement in local effort units',
  orderOfProof:'explain missing capacity, exhibit a possible substitute, compare live explanations',
  horizon:'one search using the same live alternatives',
  riskOfUse:'an unknown effect could be preferable to the established one'};

export const profiles=options=>publish(model,options);
export const reliability=(facts,cost,o={})=>derive(model,facts,cost,{
  direct:o.directReliability,reverse:o.reverseReliability,
  inherited:o.inheritedReliability,withhold:o.withholdReliability
});
