// The reference cohort must be available without loading teacher
// demonstrations or importing earlier experimental panels.
import {read,evidence} from './harness.mjs';
const frozen=read(evidence+'U209n-milestones.json');
export const successes=frozen.rows.filter(t=>t.won===t.levels).map(t=>t.code).sort();
