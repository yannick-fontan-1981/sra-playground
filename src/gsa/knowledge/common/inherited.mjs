// Link at construction. Callers of the ordinary K control do not load
// protection code. Settings are plain, never an external nomination.
import {assembleInquiry} from './inquiry.mjs';
import {makeCoverage} from './common-coverage.mjs';

export function createInquiry({lineage,...settings}={}){
  return assembleInquiry(settings,makeCoverage(lineage));
}
