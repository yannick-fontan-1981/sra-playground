// U707. The examiner alone knows the development sets and which
// historical nominations are being withheld. No caller-supplied code.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {qualified} from './field-pilot.mjs';

const profiles={
  reference:'provisionrecorded',fields:'field',passive:'addresswatch',joint:'address',
  relay:'addressalone',simple:'addresssimple',private:'addressprivate',
  renew:'addressrenew',guard:'addressguard',strict:'addressstrict',own:'addressown',wait:'addresswait',pixel:'addresspixel',
  paid:'addresspaid',paidlocal:'addresspaiddirect',paidwatch:'addresspaidwatch',
  paidguard:'addresspaidguard',paidown:'addresspaidown',paidstrict:'addresspaidstrict',
  borrow:'addressborrow',borrowlocal:'addressborrowdirect',borrowwatch:'addressborrowwatch',
  borrowlate:'addressborrowlate',borrowalways:'addressborrowalways',borrowblocked:'addressborrowblocked',
  watch:'addresspass',local:'addresslocal',freshproject:'addressfreshproject',
  nearproject:'addressnearproject',bareproject:'addressbareproject',
  direct:'addressdirect',near:'addressnear',single:'addresssingle',fresh:'addressfresh'
};
const controls={intact:'',contact:'withoutnominationcontact',itinerary:'withoutnominationitinerary'};
export function edition(arm,history){
  assert(Object.hasOwn(profiles,arm)&&Object.hasOwn(controls,history));
  return 'counted-factoredmodel'+profiles[arm]+controls[history];
}
export async function compare(root,set,arm,history,n=3){
  assert(['routes','A','B','development'].includes(set));
  return qualified(root,set,edition(arm,history),n);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [root,set,arm,history,n='3']=process.argv.slice(2);
  await compare(root,set,arm,history,Number(n));
}
