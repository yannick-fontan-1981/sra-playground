import {localWrapper} from './private-host.mjs';
// Inspection data are sent only once the experiment has ended. They
// are not readable by the historical policy or a second actor.
const stop=localWrapper('history',[
  ["const measured=process.env.GSA_ACCOUNT==='residual';",
   "import {monitor} from './boundary-observer.mjs';const pc=monitor();const measured=process.env.GSA_ACCOUNT==='residual';assert(!measured);"],
  ["a.boundary();reading=await observe(m.board);","a.boundary();pc.entered(a);reading=await observe(m.board);"],
  ["const choice=await decide(m.left);","pc.before(a);const choice=await decide(m.left);"],
  ["if(credit)fresh=!measured;","pc.received(a,credit);if(credit)fresh=!measured;"],
  ["stats:a.modelAdvisor.stats","stats:a.modelAdvisor.stats,inspection:pc.summary()"]
]);
await import('./history.mjs');
stop();
