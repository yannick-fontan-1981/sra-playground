// A closed language of optional, falsifiable relations. Untrusted lessons
// can neither introduce programs nor bind a role to a local value. Positive
// and rival conventions have exactly the same expressive capacity.
const vocabulary={
  correspondence:{
    need:'identify-related-occurrences',roles:['source-pair','receiving-pair'],
    clues:['repeated-vocabulary','two-part-incidence'],against:'ambiguous-partner',
    choices:['same-endpoints','same-order','same-place'],
    predict:'shared-effect',rival:'independent-effects',
    exceptions:['changed-pairing','unexplained-disagreement'],parent:'relational-analogy'
  },
  expression:{
    need:'bind-relative-effect',roles:['source-basis','receiver-basis','signed-value'],
    clues:['opposed-positions','incident-endpoints'],against:'absent-orientation',
    choices:['relative-axis','absolute-axis','parallel-signs'],
    predict:'axis-of-change',rival:'unrelated-displacement',
    exceptions:['orientation-conflict','axis-unmeasured'],parent:'change-of-frame'
  },
  aggregation:{
    need:'combine-shared-causes',roles:['receiver','contributions'],
    clues:['multiple-incidences','reference-offset'],against:'independent-degrees',
    choices:['sum','direction','strongest'],
    predict:'combined-reading',rival:'separate-readings',
    exceptions:['saturated-readout','unexplained-residual'],parent:'composition'
  },
  intervention:{
    need:'find-editable-relation',roles:['contrast','local-pair','access'],
    clues:['opposition','distinct-interface'],against:'unreachable-control',
    choices:['reverse','neutralize'],
    predict:'local-and-mediated-change',rival:'local-change-only',
    exceptions:['refusal','unchanged-pair'],parent:'reversibility'
  },
  equivalence:{
    need:'identify-target-discrepancy',roles:['example','reading','extent'],
    clues:['bounded-figure','shared-structure'],against:'unrelated-scale',
    choices:['quotient','literal'],
    predict:'alignment',rival:'decorative-similarity',
    exceptions:['unrelated-edit','identity-ambiguous'],parent:'structural-analogy'
  },
  action:{
    need:'infer-change-of-attribute',roles:['service','carrier','display'],
    clues:['encounter','remote-edit'],against:'parallel-cause',
    choices:['symmetry','replacement','repetition'],
    predict:'related-attribute',rival:'passive-display',
    exceptions:['silent-repetition','different-attribute'],parent:'causation'
  },
  recurrence:{
    need:'reopen-unsatisfied-requirement',roles:['condition','operation','obligation'],
    clues:['lasting-discrepancy','recoverable-access'],against:'irreplaceable-loss',
    choices:['reenter','single-use'],
    predict:'new-realization',rival:'consumed-opportunity',
    exceptions:['exhausted-access','violated-invariant'],parent:'repeatability'
  }
};
const declaration=(kind,proposal)=>{
  if(!Object.hasOwn(vocabulary,kind))throw Error('Unknown proposition');
  const {need,roles,clues,against,choices,predict,rival,exceptions,parent}=vocabulary[kind];
  if(!choices.includes(proposal))throw Error('Unknown semantics');
  return {need,roles:[...roles],indices:{clues:[...clues],against},proposition:{kind,proposal},
    temporal:{from:'local-binding',through:'consistent-return',expire:'boundary-or-contradiction'},
    prediction:{predict,rival},cost:{charge:'before-simulation',risk:'refusal',reserve:'verification',
      stop:'unaffordable-or-ambiguous'},exceptions:[...exceptions],parent,origin:'explicit',status:'hypothesis'};
};
const key=t=>t.proposition.kind+'/'+t.proposition.proposal;
const order=(a,b)=>key(a)<key(b)?-1:key(a)>key(b)?1:0;

// Canonical order, exact keys and literals. Allow neither parameter bags
// nor free text. A second convention is a rival, never an ordered fallback.
export function clauses(pairs){
  if(!Array.isArray(pairs))throw Error('Clause list required');
  const lessons=pairs.map(([kind,v])=>declaration(kind,v)).sort(order);
  if(new Set(lessons.map(key)).size!==lessons.length)throw Error('Repeated claim');
  return lessons;
}
export function validateLessons(payload){
  if(!Array.isArray(payload)||payload.length>Object.values(vocabulary).reduce((n,x)=>n+x.choices.length,0))
    throw Error('Invalid lesson list');
  const clean=clauses(payload.map(t=>[t?.proposition?.kind,t?.proposition?.proposal]));
  if(JSON.stringify(payload)!==JSON.stringify(clean))throw Error('Noncanonical or extraneous lesson data');
  // Construct a fresh object. Even an in-process caller cannot retain
  // a closure or change a role after validation.
  return clean;
}
export function permits(lessons){
  const known=new Set(validateLessons(lessons).map(key));
  return (kind,value)=>known.has(kind+'/'+value);
}
