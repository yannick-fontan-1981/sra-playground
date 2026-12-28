import {save} from './principles.mjs';
import {challenge,pack} from './observer-challenge.mjs';
import {controlled,check} from './observer-check.mjs';
import M60 from '../../docs/meta/M60.json' with {type:'json'};
import M69 from '../../docs/meta/M69-checkpoint.json' with {type:'json'};
import M70 from '../../docs/meta/M70.json' with {type:'json'};
import pool from '../../docs/meta/M71-pool.json' with {type:'json'};
import assert from 'node:assert/strict';

const {seed,events}=M69.observer;
const training=[...seed,...events,...M70.additional];
assert.ok(pool.cases.every(t=>!training.some(e=>e.source===t.source)));
const {observer,proposal,...details}=await challenge(pool.cases,training);
assert.deepEqual(proposal,M70.result);
save('M71',details);

// An inconclusive revision cannot invalidate a previously confirmed observer.
const replace=details.review.phase==='adopted';
const selected=replace?pack(observer):M69;
const result=await controlled(pool.cases,selected);
const checks=await check(result.rows,selected);
save('M72',{replace,...result,checks});
save('M72-checkpoint',selected);
const returns=await controlled(M60.rows.filter(t=>t.arms.probe.score.open),selected);
save('M73',{...returns,checks:await check(returns.rows,selected)});
