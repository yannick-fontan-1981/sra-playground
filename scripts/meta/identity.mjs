import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {examine} from '../../src/gsa/grid-inquiry.mjs';
import {book,diagnoseIdentity} from '../../src/gsa/identity-inquiry.mjs';
const archive=JSON.parse(gunzipSync(readFileSync('docs/unified/evidence/U205c-first.json.gz')));
const actions=[1,2,3,4].map(i=>'ACTION'+i);
const rows=[];
for(const {code,before,branches} of archive){
  if(branches.length!==4)continue;
  const plan=examine(before.frame,actions);
  if(!plan.anchor)continue;
  const trials=branches.map(({action,observation:o})=>({command:'ACTION'+action,after:o.frame,
    credit:o.levelsCompleted>before.levelsCompleted}));
  const result=diagnoseIdentity(before.frame,plan,trials,book);
  rows.push({code,anchor:plan.anchor,...result});
}
console.log(rows.length,rows.filter(r=>r.actor).length,rows.filter(r=>r.conflict).length,
  rows.flatMap(r=>r.blocked).length,rows.filter(r=>r.supported.includes('misbound')).map(r=>r.code));
writeFileSync('docs/meta/M03.json',JSON.stringify(rows,null,2)+'\n');
