// Consume the experimental removal mask before loading the original
// historical policy. The policy receives no identifier, capture or hint.
import {localWrapper} from './private-host.mjs';
import {families} from './family-removal.mjs';
import assert from 'node:assert/strict';
const mask=process.argv.pop();
assert(/^[a-z,]+$/.test(mask)&&process.argv.length===2);
const names=mask==='keep'?[]:mask.split(',');
assert(names.every(k=>families.includes(k))&&names.length===new Set(names).size);
const stop=localWrapper('history',[
  ["const measured=process.env.GSA_ACCOUNT==='residual';",
   "import {gate} from './family-removal.mjs';const pc=gate("+JSON.stringify(names)+");const measured=process.env.GSA_ACCOUNT==='residual';assert(!measured);"],
  ["a.boundary();reading=await observe(m.board);","pc.enter(a);a.boundary();reading=await observe(m.board);"],
  ["if(credit)fresh=!measured;","pc.observe(credit);if(credit)fresh=!measured;"],
  ["stats:a.modelAdvisor.stats","stats:a.modelAdvisor.stats,withdrawal:pc.report()"]
]);
await import('./history.mjs');
stop();
