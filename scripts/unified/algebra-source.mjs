// The only nested factor modules are executable hypotheses and the
// operations used to relate them to a public observation. No game catalogue,
// fixture, teacher, identity, answer key or evaluation script enters.
const common=/^(?:gsa\/factors\/[a-z-]+\.mjs|gsa\/(?:knowledge|revisable-world|observable-properties|learn-motion|world-schema|ontology|skill-planning|protected-intervals|quantized-reserve)\.mjs|gsa\/world-ontology\.json|logos-engine\/(?:v6-native-observer|canonical|bounded-weak-cache|sharded-weak-set)\.ts)$/;
const experiments=new Set([
  'core','index','collection','pulse','analogy','situations','settlement',
  'compound','conditioned','input-study',
  'abstraction','substitution','quantification','reciprocity','inversion',
  'composition','decomposition','conditionality','temporality','variability',
  'controllability','scale','transposition','recursion'
].map(name=>'gsa/factors/variations/'+name+'.mjs'));
// Pure finite relations only. Neither a transport world nor a game
// reader may enter the isolated pilot via these TypeScript modules.
const finite=new Set(['gsa/verified-continuation.ts','gsa/exclusive-resources.ts','gsa/incidence-capacity.ts']);
export const algebraSource=path=>typeof path==='string'&&(common.test(path)||experiments.has(path)||finite.has(path));

// The opt-in model can use only the transitive closure of the pure
// atlas operators and the public reader. No learned fixtures, stored
// episode, sources of problems, external programs or evaluation files.
const atlasDependencies=new Set([
  'gsa/knowledge/premises.mjs','gsa/knowledge/scope.mjs',
  ...`
coherent-field field-reader
address-reader address-effort address-space address-intent address-conditions address-recovery address-restoration address-cooperation address-discharge address-analogy role-history history-selection history-revision conditional-argument episode-conditions effect-locations
access-premises access-relations access-window assembly catalogue causal-order commitments
conditional-claims conditional-motion conditional-projects consult contact-observation contracts
direct episode function-duration function-holders function-projects function-relations graph
habitat inquiry insignia investigation isometry lattice layered-plans learner learning leases
library logic mobilization/attention mobilization/continuity mobilization/deadlines
mobilization/economy mobilization/inquiry mobilization/oversight mobilization/protection
mobilization/relevance mobilization/surprise mobilization/transfer opportunities parents pledges
predictions project-evidence projects reasoning/abduction reasoning/analogy
reasoning/constraints reasoning/deduction reasoning/evidence reasoning/experiment
reasoning/factor reasoning/induction reasoning/learning reasoning/navigation reasoning/optimize
reasoning/planning reasoning/projection reasoning/reflection reasoning/revision resolve
rival-support role-experiment effect-access project-premises project-relevance joint-effects backward-supply motion-supply supply-access reach-witness bank-need surface-revision projected-signs reflected-agents project-revision route-alternatives score-aliases pair-signatures pair-composition shared-span landing-region mobile-support experiment-cost order-recovery role-reception earlier-test instrument-roles receiver-review effect-carriers observed-actions effect-domain replenishment contact-extent scenarios supports surfaces turnstile vocabulary world/chance world/concurrency
world/contact world/containers world/control world/coupling world/flow world/geometry world/goal
world/histories world/light world/motion world/network world/pattern world/rewrite world/shapes
world/stock world/symmetry world/terrain world/time
`.trim().split(/\s+/).map(x=>'gsa/knowledge/atlas/'+x+'.mjs')
]);
export const modelSource=(path,policy)=>typeof policy==='string'&&
  /^factoredmodel[a-z]+$/.test(policy)&&atlasDependencies.has(path);
