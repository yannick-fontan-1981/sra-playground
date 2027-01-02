// Two independent questions. A contact that accounts for extra marks
// does not prove that the same contact can serve a route, or conversely.
import {port,publish,derive} from './conditional-effort.mjs';

const enumeration=port('comparison of simultaneous memberships','cohort','before contact');
const seats=port('admissible recipients','site','at observation');
const residue=port('disposition of surplus','mark','at observation');
const direction=port('provisional origin','participant','before displacement');
const roleDefinitions=[
  ['compare',enumeration,[seats,residue,direction],['alternate-reading','common-outline'],1,
    'rank eligible role assignments by independent support','a single reference frame',
    'mistaking a by-product for a participant','swap an image and its source without moving the outline'],
  ['whole',seats,[],['hollow-and-solid','same-role-count'],1,
    'try the same recipient under two fillings','the observed vacancy',
    'separate meanings sharing a border','make a solid field with no matching active mark'],
  ['consequence',residue,[],['simultaneous-explanation'],1,
    'account for every remaining mark from admitted sources','distinct source positions',
    'multiple incompatible images','break only the last correspondence'],
  ['connection',direction,[],['joint-access','strict-preference'],1,
    'prefer a source sharing a movement component with a known actor','independent approach',
    'a real actor starts in isolation','connect the alternative actor to the same component'],
  ['support',direction,[],['differential-control','strict-preference'],2,
    'prefer the only account with more observed dependent elements','role coverage',
    'a decorative repetition','remove the dependent elements while keeping the frame'],
  ['later',port('provisional origin','participant','after displacement'),[],['simultaneous-explanation'],1,
    'test after a visible displacement','an observed change',
    'no measurement before choice','require a choice prior to displacement']
];

function choose(f){
  if(!f['alternate-reading']||!f['common-outline']||!f['hollow-and-solid']||
    !f['same-role-count']||!f['simultaneous-explanation']||!f['strict-preference'])return [];
  const id=f['joint-access']?'connection':f['differential-control']?'support':null;
  return id?['whole','consequence',id,'compare']:[];
}
const roles={definitions:roleDefinitions,request:enumeration,direct:choose,tag:'latent-membership',
  subject:'ambiguous source of an observed effect',
  roles:['participant','apparent participant','receiver','mediator'],
  parent:['explain all marks at once','keep mobility revisable','verify before continuing'],
  orderOfProof:'establish recipient capacity, account for the surplus and separate orientations',
  invalidate:['unexplained mark','equal explanatory support','actor mismatch'],
  conversion:'map contacts in observed cells to competing membership accounts',
  horizon:'from the first view to a conflicting response or a change of frame',
  riskOfUse:'assuming shared accessibility when real agents start apart'};

const access=port('priority of outstanding access','effort','prior to departure');
const vacancy=port('unserved region','region','under relaxation');
const joint=port('plausible indirect admission','site','at crossing');
const path=port('linked endpoints','pair','at crossing');
const means=port('potential bearer','mediator','at crossing');
const relation=port('admission requirements','condition','before crossing');

const definitions=[
  ['stage',access,[vacancy,joint,relation],['no-omitted-demand'],1,
    'rank joint projections by unserved regions and unfinished preparations','a complete check of the route',
    'focusing on a dispensable aid','add another means that reaches all regions'],
  ['partition',vacancy,[],['separated-after-opening'],1,
    'remove control constraints and compare movement components','the endpoints of a relaxed walk',
    'the walking medium can change','add support across a gap'],
  ['align',joint,[path,means],['conditions-retained'],1,
    'match potential entry and exit with a support they have in common','the same projection frame',
    'two positions needed simultaneously','require the first position to remain occupied'],
  ['invert',path,[],['corresponding-distances','reachable-source'],1,
    'trace the two ends back to a common operation','relative displacement',
    'an obstacle outside the assumed model','obstruct only the receiver side'],
  ['stationary',means,[],['existing-position'],1,
    'use a compatible support without displacing it','prior service of the same support',
    'another simultaneous operation interferes','introduce a second, obstructed interaction'],
  ['reconfigure',means,[],['potential-relocation','suitable-region'],2,
    'seek a new configuration of a reusable support','completed obligations',
    'the support cannot actually move','fix the support to its origin'],
  ['prior',relation,[],['dependent-crossing'],1,
    'recover dependencies including other destinations','the outstanding prerequisites',
    'a control releases instead of enabling','change the sign of the obligation'],
  ['maintain',relation,[],['fulfilled-control'],2,
    'account for the support already provided by another receipt','the continuing occupation',
    'replacement of an engaged participant','release the occupied condition before crossing'],
  ['independent',relation,[],['unconditional-crossing'],3,
    'allow a crossing without waiting for a different receipt','current access',
    'an invisible gate','activate only a remote obstruction'],
  ['late',port('linked endpoints','pair','after crossing'),[],['reachable-source'],1,
    'inspect two points left behind','past displacement',
    'no guarantee for a future pairing','move the instrument between readings']
];

function direct(f){
  if(!f['no-omitted-demand']||!f['separated-after-opening']||!f['conditions-retained']||
    !f['corresponding-distances']||!f['reachable-source'])return [];
  const mode=f['existing-position']?'stationary':
    f['potential-relocation']&&f['suitable-region']?'reconfigure':null;
  const linkage=f['dependent-crossing']?'prior':f['fulfilled-control']?'maintain':f['unconditional-crossing']?'independent':null;
  return mode&&linkage?['partition','invert',mode,'align',linkage,'stage']:[];
}
const passage={definitions,request:access,direct,tag:'indirect-admission',
  subject:'obligations in separate mobility regions',
  roles:['actor','recipient','mediator','controller'],
  parent:['do not invent actions','test the whole route','revise on conflict'],
  orderOfProof:'distinguish disconnection, establish plausible correspondence, recover prerequisites',
  invalidate:['no matching endpoints','unserved recipient','loss of linkage'],
  conversion:'express unfulfilled obligations and remaining preparation distances in local effort units',
  horizon:'while seeking a route from one observation, ending at refutation',
  riskOfUse:'an early contact precludes a later obligation'};

// A mark can simultaneously indicate an obligation and a condition.
// This provider is available only with the corresponding instruction.
const under=['beneath',seats,[],['same-boundary','residual-obligation','separate-mechanism'],2,
  'recover a demand obscured by an independent condition',
  'both the role of the covering mechanism and the original obligation',
  'mistaking a mechanism for a destination','remove only the matching boundary'];

const augmented={...roles,definitions:[...roleDefinitions,under],
  direct(f){
    if(f['hollow-and-solid'])return choose(f);
    if(!f['same-boundary']||!f['residual-obligation']||!f['separate-mechanism'])return [];
    const v=choose({...f,'hollow-and-solid':true});
    return v.length?['beneath',...v.slice(1)]:[];
  }};
export const overlayProfiles=options=>publish(augmented,options);

export const profiles=options=>[...publish(roles,options),...publish(passage,options)];
const consult=(spec,facts,cost,o)=>derive(spec,facts,cost,{
  inquiry:o.inquiry,direct:o.directJoins,reverse:o.reverseJoins,inherited:o.inheritedJoins,withhold:o.withholdJoins
});
export const membership=(f,c,o={})=>consult(o.overlayRole?augmented:roles,f,c,o);
export const crossing=(f,c,o={})=>consult(passage,f,c,o);
