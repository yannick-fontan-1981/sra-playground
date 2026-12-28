// Dispatch by the measuring instrument authored in the offline course.
// Never call this catalogue from the online policy.
import assert from 'node:assert/strict';
import {readdirSync} from 'node:fs';
import {reference,course} from './teaching-sources.mjs';
import {loadBook,certify} from './teaching-cycle.mjs';
import {landing,passages} from './teaching-claims.mjs';
import {distant} from './teaching-displays.mjs';
import {profile} from './teaching-profile.mjs';
import {counters} from './teaching-counters.mjs';
import {formation} from './teaching-formation.mjs';
import {motion} from './teaching-motion.mjs';

import {flow} from './teaching-flow.mjs';
import {mending} from './teaching-mending.mjs';

import {circuits,turns,relations} from './teaching-agreements.mjs';
import {samples,prefixes,submissions} from './teaching-discrimination.mjs';
import {materials,queues,scopes} from './teaching-finances.mjs';
import {screens} from './teaching-surveys.mjs';
import {distribution} from './teaching-transmission.mjs';
import {alphabets} from './teaching-alphabets.mjs';
import {piles} from './teaching-piles.mjs';
import {launches} from './teaching-launches.mjs';
import {collections} from './teaching-collective.mjs';
import {recipes} from './teaching-supplies.mjs';
import {performers} from './teaching-reassignments.mjs';
import {inscriptions} from './teaching-inscriptions.mjs';
import {recallStudies} from './teaching-recall.mjs';
import {endurance} from './teaching-endurance.mjs';
import {restoredRoutes} from './teaching-restores.mjs';
import {connectors} from './teaching-connectors.mjs';
import {designations} from './teaching-designations.mjs';
const instruments={
  designations,
  connectors,
  restoredRoutes,
  endurance,
  recallStudies,
  inscriptions,
  performers,
  recipes,
  collections,
  launches,
  piles,
  alphabets,distribution,
  screens,
  materials,queues,scopes,
  samples,prefixes,submissions,
  circuits,turns,relations,
  flow,mending,
  'deliberate-jumps':()=>landing,
  'mutable-passages':()=>passages,
  'remote-display':distant,
  profile,motion,formation,counters
};
export const courses=()=>readdirSync(course).filter(t=>t.endsWith('.json')).map(t=>t.slice(0,-5)).sort();
export function reader(c){
  const method=loadBook(c).instrument??reference(c).decisions.find(t=>t?.strategy)?.strategy;
  assert(Object.hasOwn(instruments,method),c+' '+method);
  return instruments[method](c);
}
if(import.meta.main){
  const [mode,which='all',root]=process.argv.slice(2);
  assert(['--write','--check'].includes(mode));
  const names=which==='all'?courses():which.split(',');
  let levels=0,decisions=0,consultations=0,forks=0;
  for(const c of names){
    assert(courses().includes(c),c);
    const t=certify(c,reader(c),mode,root);
    console.log(JSON.stringify(t));
    levels+=t.levels;decisions+=t.decisions;consultations+=t.consultations;forks+=t.forks;
  }
  console.log(JSON.stringify({games:names.length,levels,decisions,consultations,forks}));
}
