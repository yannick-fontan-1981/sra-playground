// A consumer can require a yes/no decision without requiring a witness
// for every possible approach. Preserve the latter inquiry on request.
import {port,publish,derive} from './conditional-effort.mjs';

const answer=port('compare applicable substitutes','inquiry','before enumeration');
const complete=port('scope of the requested decision','guarantee','before enumeration');
const impossible=port('upper bound excludes a rival pair','guarantee','before enumeration');
const definitions=[
  ['short-proof',answer,[complete,impossible],['bounded-domain'],1,
    'answer a decision with a necessary condition','all possible disagreements',
    'using a necessary condition as sufficient','remove the only obstacle to an alternative'],
  ['sufficiency',complete,[],['decision-only','same-projection'],1,
    'match the consumer to the conclusion of the bound','full demand and horizon',
    'losing requested witnesses','request the actual set of approaches'],
  ['no-receiver',impossible,[],['no-possible-contact'],1,
    'test whether any transfer can end in the requested region','all carriers',
    'discarding a contact hidden by a closed gate','place a load behind a gate'],
  ['no-assured-source',impossible,[],['no-complete-provider'],2,
    'upper bound the providers that might agree across their laws','conditional reach',
    'omitting a distant change of position','give a provider two laws with a common effect'],
  ['no-competitor',impossible,[],['no-distinct-rival'],3,
    'test availability of two distinct roles for the very same effect','witness identity',
    'borrowing an actor from an unrelated task','introduce a second compatible producer'],
  ['survey',answer,[],['projection-available'],4,
    'construct all conditional forecasts','complete membership of the answer',
    'exhausting computation before use','request a decision already determined by impossibility'],
  ['late-evidence',port('upper bound excludes a rival pair','guarantee','after enumeration'),[],
    ['result-available'],1,'compare the outcomes after enumeration','the actual measured result',
    'circular justification','withhold the result until the procedure is chosen']
];
function direct(f){
  if(f['bounded-domain']&&f['decision-only']&&f['same-projection']){
    const x=f['no-possible-contact']?'no-receiver':
      f['no-complete-provider']?'no-assured-source':f['no-distinct-rival']?'no-competitor':null;
    if(x)return ['sufficiency',x,'short-proof'];
  }
  return f['projection-available']?['survey']:[];
}
const request={request:answer,definitions,direct,tag:'proof-substitution',
  subject:'a contested and costly comparison',
  roles:['question','answer','refutation','complete calculation'],
  parent:['same question','same horizon','preserve unsupported alternatives'],
  invalidate:['scope widened','premise revised','unmodelled transition'],
  conversion:'a proved impossibility supplies the negative decision alone',
  orderOfProof:'establish the needed strength of the answer and bound all admissible suppliers',
  horizon:'one observation and the actual alternatives of one request',
  riskOfUse:'an overlooked effect invalidates the reduction'};

export const profiles=options=>publish(request,options);
export const decide=(facts,cost,o={})=>derive(request,facts,cost,{
  direct:o.directBounds,reverse:o.reverseBounds,
  inherited:o.inheritedBounds,withhold:o.withholdBounds
});
