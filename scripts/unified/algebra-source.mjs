// The only nested factor modules are executable hypotheses and the
// operations used to relate them to a public observation. No catalogue,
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
