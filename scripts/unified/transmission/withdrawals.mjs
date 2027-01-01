// Six development cases. Reproduce the joint withdrawal, isolate
// each use of order, then remove one proposition at a time.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course,focus} from './incidence.mjs';
import {classes} from './classes.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const omissions=Object.fromEntries(classes.map(({proposition:{kind,proposal}},i)=>
  [('omit'+kind+proposal).replaceAll('-',''),course({},validateLessons(classes.filter((_,j)=>j!==i)))]));
assert.equal(Object.keys(omissions).length,17);
export const arms={active:course({},classes),sequence:course({noSequence:true},classes),
  facets:course({noFacetOrder:true},classes),joint:course({noOrder:true},classes),...omissions};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await run(import.meta.url,arms,focus);
