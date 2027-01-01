// An observation may support several predictions. Count completed
// actions, returns and readings in separate populations.
import assert from 'node:assert/strict';
export function reviews(events){
  const make=()=>({returns:0,empty:0,multiple:0,allConfirmed:0,
    conflict:0,incomplete:0,measured:0,total:0,confirmed:0,contradicted:0,unmeasured:0});
  const image=make(),terminal=make();
  let noAction=0;
  for(const {review:r,proof}of events){
    assert.equal(!!r,!!proof.command);
    if(!r){noAction++;continue}
    const bin=r.credit?terminal:image;
    bin.returns++;
    if(!r.reads.length)bin.empty++;
    if(r.reads.length>1)bin.multiple++;
    if(r.reads.some(t=>t.status==='contradicted'))bin.conflict++;
    else if(!r.reads.length||r.reads.some(t=>t.status==='unmeasured'))bin.incomplete++;
    else bin.allConfirmed++;
    for(const t of r.reads){
      assert.equal(!!t.terminal,!!r.credit);
      assert(['confirmed','contradicted','unmeasured'].includes(t.status));
      bin[t.status]++;
      bin.total++;
      bin.measured+=Number(t.status!=='unmeasured');
    }
  }
  const actions=image.returns+terminal.returns;
  assert.equal(noAction+actions,events.length);
  for(const b of [image,terminal]){
    assert.equal(b.returns,b.allConfirmed+b.conflict+b.incomplete);
    assert.equal(b.total,b.confirmed+b.contradicted+b.unmeasured);
    assert.equal(b.measured,b.confirmed+b.contradicted);
  }
  return {actions,noAction,image,terminal};
}