// Examiner only. Never import the logical examples into a decision.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

const anchors=[
  [
    "GSA-circonstances-deliberation.md",
    39113,
    "2cbdabc720989ca34d20a8b501b88f6d554e0acba71049563a61f47b1947cf9b",
    "1f498a4dbcbabf725e77645cb66b8407c979091b"
  ],
  [
    "GSA-circonstances-controles.mjs",
    3718,
    "0f4fc29c81dddfc5ceb0f3a706db4be0c2c97e7008d34e6662d5f3e9902f29ea",
    "5b4281d5dd43961f4499725362acb493ac0fd5d7"
  ]
];
for(const [file,size,sha,blob]of anchors){
  const bytes=readFileSync(new URL('../../../docs/unified/'+file,import.meta.url));
  assert.equal(bytes.length,size);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),sha);
  assert.equal(createHash('sha1').update('blob '+size+'\0').update(bytes).digest('hex'),blob);
  console.log(file,size,sha,blob);
}
