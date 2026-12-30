// The only executable operators. No module path or code is accepted from a query.
import chance from './world/chance.mjs';
import concurrency from './world/concurrency.mjs';
import contact from './world/contact.mjs';
import containers from './world/containers.mjs';
import control from './world/control.mjs';
import coupling from './world/coupling.mjs';
import flow from './world/flow.mjs';
import geometry from './world/geometry.mjs';
import goal from './world/goal.mjs';
import histories from './world/histories.mjs';
import light from './world/light.mjs';
import motion from './world/motion.mjs';
import network from './world/network.mjs';
import pattern from './world/pattern.mjs';
import rewrite from './world/rewrite.mjs';
import shapes from './world/shapes.mjs';
import stock from './world/stock.mjs';
import symmetry from './world/symmetry.mjs';
import terrain from './world/terrain.mjs';
import time from './world/time.mjs';
import abduction from './reasoning/abduction.mjs';
import analogy from './reasoning/analogy.mjs';
import constraints from './reasoning/constraints.mjs';
import deduction from './reasoning/deduction.mjs';
import evidence from './reasoning/evidence.mjs';
import experiment from './reasoning/experiment.mjs';
import factor from './reasoning/factor.mjs';
import induction from './reasoning/induction.mjs';
import learning from './reasoning/learning.mjs';
import navigation from './reasoning/navigation.mjs';
import optimize from './reasoning/optimize.mjs';
import planning from './reasoning/planning.mjs';
import projection from './reasoning/projection.mjs';
import reflection from './reasoning/reflection.mjs';
import revision from './reasoning/revision.mjs';
import attention from './mobilization/attention.mjs';
import continuity from './mobilization/continuity.mjs';
import deadlines from './mobilization/deadlines.mjs';
import economy from './mobilization/economy.mjs';
import inquiry from './mobilization/inquiry.mjs';
import oversight from './mobilization/oversight.mjs';
import protection from './mobilization/protection.mjs';
import relevance from './mobilization/relevance.mjs';
import surprise from './mobilization/surprise.mjs';
import transfer from './mobilization/transfer.mjs';

export const library=Object.freeze([
  // world
  ...chance,
  ...concurrency,
  ...contact,
  ...containers,
  ...control,
  ...coupling,
  ...flow,
  ...geometry,
  ...goal,
  ...histories,
  ...light,
  ...motion,
  ...network,
  ...pattern,
  ...rewrite,
  ...shapes,
  ...stock,
  ...symmetry,
  ...terrain,
  ...time,
  // reasoning
  ...abduction,
  ...analogy,
  ...constraints,
  ...deduction,
  ...evidence,
  ...experiment,
  ...factor,
  ...induction,
  ...learning,
  ...navigation,
  ...optimize,
  ...planning,
  ...projection,
  ...reflection,
  ...revision,
  // mobilization
  ...attention,
  ...continuity,
  ...deadlines,
  ...economy,
  ...inquiry,
  ...oversight,
  ...protection,
  ...relevance,
  ...surprise,
  ...transfer,
]);
