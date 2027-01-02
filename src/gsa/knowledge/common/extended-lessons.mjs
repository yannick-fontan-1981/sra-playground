// Second edition. Keep the first vocabulary and its exact validator
// available for the original courses and their historical byte counts.
import {clauses as initial} from './lesson-contract.mjs';
const supplementary={
  transcription:{
    need:'recover-a-possible-input',roles:['inscription','support','slots','feedback'],
    indices:{clues:['aligned-scales','shared-boundary'],against:'inconsistent-addresses'},
    choices:['submit'],
    prediction:{predict:'local-mark-then-collective-effect',rival:'independent-edit'},
    exceptions:['premature-change','no-addressed-change'],parent:'structural-analogy'
  },
  transformation:{
    need:'recompute-reachability',roles:['measured-relation','changed-attribute','other-operators'],
    indices:{clues:['observed-change','unreached-condition'],against:'inconsistent-return'},
    choices:['recompose'],
    prediction:{predict:'continuation-in-revised-state',rival:'fixed-successors'},
    exceptions:['unmeasured-response','changed-rule'],parent:'functional-composition'
  },
  progression:{
    need:'infer-unfinished-regularity',roles:['examples','common-part','increment','success'],
    indices:{clues:['repeated-groups','comparable-extents'],against:'no-shared-difference'},
    choices:['extend'],
    prediction:{predict:'release-on-strict-extension',rival:'pattern-already-sufficient'},
    exceptions:['unresponsive-example','changed-completion'],parent:'completeness'
  },
  support:{
    need:'infer-available-successors',roles:['place','support','occupied','exposed'],
    indices:{clues:['ordered-support','no-holes'],against:'inconsistent-orientation'},
    choices:['prefix'],
    prediction:{predict:'next-place-exposed',rival:'unrestricted-placement'},
    exceptions:['missing-support','interrupted-series'],parent:'conditional-effect'
  },
  inventory:{
    need:'infer-the-required-population',roles:['collection','register','specification'],
    indices:{clues:['two-representations','separate-readout'],against:'unmatched-multiplicity'},
    choices:['conform'],
    prediction:{predict:'agreement-after-a-removal',rival:'independent-series'},
    exceptions:['unexpected-member','disagreeing-count'],parent:'completeness'
  },
  passage:{
    need:'predict-a-mediated-change',roles:['carrier','alignment','intermediate','requested-site','release'],
    indices:{clues:['translated-subsets','aligned-sites'],against:'nonlocal-option'},
    choices:['through'],
    prediction:{predict:'contact-then-resettlement',rival:'movement-without-contact'},
    exceptions:['interrupted-route','unconfirmed-effect'],parent:'conditional-effect'
  },
  impression:{
    need:'attribute-a-new-property',roles:['receiver','encounter','visible-attribute'],
    indices:{clues:['common-vocabulary','separate-readout'],against:'irrelevant-label'},
    choices:['receive'],
    prediction:{predict:'property-kept-on-departure',rival:'temporary-overlay'},
    exceptions:['absent-property','tied-to-site'],parent:'conditional-permanence'
  },
  reciprocity:{
    need:'predict-a-shared-procedure',roles:['inscription','bearer','peer','activation'],
    indices:{clues:['other-series','common-vocabulary'],against:'disjoint-alphabets'},
    choices:['common','passive'],
    prediction:{predict:'persistent-repetition-with-replies',rival:'change-of-initiator-alone'},
    exceptions:['unexplained-response','inconsistent-order'],parent:'functional-composition'
  },
  contact:{
    need:'account-for-neighbour-effects',roles:['sender','range','receiver','resource','site'],
    indices:{clues:['signed-changes','separate-repetitions'],against:'unbounded-range'},
    choices:['erode','displace'],
    prediction:{predict:'loss-of-capacity-or-shift',rival:'preserved-content-and-position'},
    exceptions:['inconsistent-contact','blocked-recipient'],parent:'conditional-effect'
  },
  faceting:{
    need:'identify-effective-subsets',roles:['intervention','part','reading','recipient'],
    indices:{clues:['parallel-scopes','shared-vocabulary'],against:'incomparable-alphabets'},
    choices:['parallel'],
    prediction:{predict:'one-shared-part',rival:'all-parts-at-once'},
    exceptions:['mixed-response','unexpected-destination'],parent:'conditional-effect'
  },
  persistence:{
    need:'complete-obligations-before-exhaustion',roles:['recipient','stock','witness','loss'],
    indices:{clues:['open-receivers','consumable-offers'],against:'unmeasured-stock'},
    choices:['guarded'],
    prediction:{predict:'retain-or-invert-on-repetition',rival:'unrelated-coverage'},
    exceptions:['unexplained-change','renewable-offer'],parent:'completeness'
  },
  succession:{
    need:'bind-action-to-an-ordered-correspondence',roles:['position','sign','command','progress'],
    indices:{clues:['ordered-sites','active-border'],against:'changed-alphabet'},
    choices:['ordered'],
    prediction:{predict:'moving-boundary',rival:'no-progress'},
    exceptions:['conflicting-binding','missing-indicator'],parent:'conditional-effect'
  },
  synchrony:{
    need:'meet-several-ordered-demands',roles:['position','source','completion','overlap'],
    indices:{clues:['finite-alphabet','discrete-control'],against:'independent-interfaces'},
    choices:['common'],
    prediction:{predict:'joint-progress-or-interruption',rival:'independent-progress'},
    exceptions:['unexplained-rollback','lost-completion'],parent:'synchronization'
  },
  projection:{
    need:'satisfy-shared-totals',roles:['site','quantity','alternative','contribution'],
    indices:{clues:['crossed-tallies','shared-contribution'],against:'inconsistent-totals'},
    choices:['joint'],
    prediction:{predict:'conserved-totals',rival:'independent-measures'},
    exceptions:['contradiction','ambiguous-count'],parent:'completeness'
  },
  extent:{
    need:'test-propagation-along-a-series',roles:['origin','intervention','domain','extent'],
    indices:{clues:['ordered-sites','one-origin'],against:'multiple-origins'},
    choices:['rooted'],
    prediction:{predict:'contiguous-change',rival:'point-only'},
    exceptions:['lost-membership','unexpected-influence'],parent:'conditional-influence'
  },
  allocation:{
    need:'account-for-partial-conformity',roles:['claim','position','resource','witness'],
    indices:{clues:['separate-readout','common-slots'],against:'unlocalized-result'},
    choices:['localized'],
    prediction:{predict:'position-or-quantity-bound',rival:'global-evaluation'},
    exceptions:['ambiguous-pairing','changed-reference'],parent:'controlled-comparison'
  },
  availability:{
    need:'realize-a-repeated-choice',roles:['supply','consumption','address'],
    indices:{clues:['parallel-fields','replaceable-contents'],against:'disconnected-change'},
    choices:['reanchor'],
    prediction:{predict:'value-at-new-site',rival:'invariant-address'},
    exceptions:['ambiguous-ownership','unexpected-consumption'],parent:'conditional-permanence'
  },
  applicability:{
    need:'distinguish-scopes-of-an-edit',roles:['support','intended-change','common-obligation'],
    indices:{clues:['new-contact','same-observed-state'],against:'different-effect'},
    choices:['conditional'],
    prediction:{predict:'shared-compatible-change',rival:'undifferentiated-effect'},
    exceptions:['uncontrolled-scope','carrier-lost'],parent:'conditional-influence'
  },
  scope:{
    need:'relate-parts-and-wholes',roles:['support','examples','constituents'],
    indices:{clues:['enclosure-pattern','comparable-query'],against:'unstable-parts'},
    choices:['parts'],
    prediction:{predict:'shared-organization',rival:'absolute-size'},
    exceptions:['unobserved-part','same-tone-boundary'],parent:'containment'
  },
  binding:{
    need:'locate-the-effect-of-a-choice',roles:['control','setting','recipient'],
    indices:{clues:['selected-control','unused-correspondence'],against:'immediate-resolution'},
    choices:['retained'],
    prediction:{predict:'persistent-influence',rival:'immediate-response'},
    exceptions:['implicit-expiry','coalescence'],parent:'mediated-change'
  },
  distinction:{
    need:'separate-labelled-collections',roles:['examples','properties','partition'],
    indices:{clues:['contrasting-labels','comparable-collections'],against:'indistinguishable-evidence'},
    choices:['derive','nearest','literal'],
    prediction:{predict:'label-on-omitted-sample',rival:'memorized-appearance'},
    exceptions:['competing-partitions','unmeasured-attribute'],parent:'inductive-distinction'
  },
  designation:{
    need:'apply-an-observed-class',roles:['sample','mark','response'],
    indices:{clues:['shared-appearance','independent-question'],against:'display-only'},
    choices:['correspond','invert'],
    prediction:{predict:'another-query',rival:'edit-current-query'},
    exceptions:['unchanged-question','contrary-response'],parent:'role-correspondence'
  },
  coupling:{
    need:'find-remote-influence',roles:['address','intermediate','receiver'],
    indices:{clues:['separate-banks','compatible-endpoints'],against:'separated-readings'},
    choices:['realign','fixed'],
    prediction:{predict:'linked-changes',rival:'direct-response'},
    exceptions:['interrupted-link','independent-indicator'],parent:'functional-composition'
  },
  dependence:{
    need:'revise-contribution',roles:['other-causes','input','measured-output'],
    indices:{clues:['changing-context','comparable-readouts'],against:'order-dependence'},
    choices:['exchangeable','ordered'],
    prediction:{predict:'same-at-equal-count',rival:'tuple-specific'},
    exceptions:['different-symbol','same-causes-different-effect'],parent:'controlled-comparison'
  },
  visibility:{
    need:'recover-under-missing-evidence',roles:['frame','visible-part','unseen-part'],
    indices:{clues:['changed-visibility','stable-overlap'],against:'dislocated-pattern'},
    choices:['accumulate','immediate','erase'],
    prediction:{predict:'reappearance-in-context',rival:'changed-situation'},
    exceptions:['incompatible-overlap','obsolete-cue'],parent:'conditional-permanence'
  },
  encounter:{
    need:'arrange-coincidence',roles:['participants','relative-clock','position'],
    indices:{clues:['recurring-state','accessible-intersection'],against:'unstable-order'},
    choices:['project','stationary','lag'],
    prediction:{predict:'shared-place-and-time',rival:'visit-without-effect'},
    exceptions:['unmatched-position','incompatible-effect'],parent:'synchronization'
  },
  collection:{
    need:'account-for-open-conditions',roles:['reference','completion','witness'],
    indices:{clues:['peer-references','remaining-difference'],against:'simultaneous-dismissal'},
    choices:['separate','unique'],
    prediction:{predict:'observable-release',rival:'unresolved-contact'},
    exceptions:['unchanged-on-departure','shared-revision'],parent:'completeness'
  },
  continuation:{
    need:'explain-extra-displacement',roles:['entry','oriented-boundary','extent'],
    indices:{clues:['transverse-residual','free-run'],against:'opposed-landing'},
    choices:['free-space','constant','none'],
    prediction:{predict:'displaced-endpoint',rival:'single-increment'},
    exceptions:['boundary-without-extension','different-direction'],parent:'conditional-effect'
  }
};
const key=d=>d.proposition.kind+'/'+d.proposition.proposal;
function make([kind,proposal]){
  if(!Object.hasOwn(supplementary,kind))return initial([[kind,proposal]])[0];
  const {need,roles,indices,choices,prediction,exceptions,parent}=supplementary[kind];
  if(!choices.includes(proposal))throw Error('Unknown projection');
  return structuredClone({need,roles,indices,proposition:{kind,proposal},
    temporal:{from:'local-binding',through:'consistent-return',expire:'boundary-or-contradiction'},
    prediction,cost:{charge:'before-simulation',risk:'refusal',reserve:'verification',
      stop:'unaffordable-or-ambiguous'},exceptions,parent,origin:'explicit',status:'hypothesis'});
}
export function clauses(pairs){
  const out=pairs.map(make).sort((a,b)=>key(a)<key(b)?-1:key(a)>key(b)?1:0);
  if(new Set(out.map(key)).size!==out.length)throw Error('Repeated claim');
  return out;
}
export function validateLessons(payload){
  if(!Array.isArray(payload))throw Error('Invalid course');
  const data=clauses(payload.map(t=>[t?.proposition?.kind,t?.proposition?.proposal]));
  if(JSON.stringify(payload)!==JSON.stringify(data))throw Error('Noncanonical or extraneous lesson data');
  return data;
}
export function permits(payload){
  const s=new Set(validateLessons(payload).map(key));
  return (kind,value)=>s.has(kind+'/'+value);
}
