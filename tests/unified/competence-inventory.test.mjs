import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {existsSync} from 'node:fs';
import {checkReport,identify,render,classify} from '../../scripts/unified/competence-inventory.mjs';
import {operations} from '../../scripts/unified/competence-labels.mjs';
import {focus} from '../../scripts/unified/competence-focus.mjs';
import {read,digest,evidence} from '../../scripts/unified/harness.mjs';

function fixture(){
  const steps=[{level:1,action:2},{level:1,action:'undo'},{level:1,action:6},{level:2,action:5},{level:2,action:'reset'}];
  const row={code:'DEMO',won:1,levels:3,gestures:5,teacher:true,hash:digest(steps),physical:'demo',undo:1,reset:1};
  const decisions=['response',null,'responseTo','activation',null].map(relation=>relation?{modeling:{question:{relation}}}:{});
  const receipt={code:row.code,steps,unified:{decisions,knowledge:{factored:{operations:{response:1,responseTo:1,activation:1}}}}};
  const proof={...row,count:5,reached:[3]};
  return {row,receipt,proof};
}
test('static descriptions cover the original action relations and only the admitted teaching group',()=>{
  const meta=read(evidence+'U209n-milestones.json');
  assert.deepEqual(Object.keys(focus).sort(),meta.rows.filter(r=>r.won===r.levels).map(r=>r.code).sort());
  // U259b added a public relation after the U209n inventory was frozen.
  // Keep the historical list exact and enumerate the later additions.
  assert.deepEqual(Object.keys(operations).sort(),[...Object.keys(meta.operations),'undo','reset','participantPlan'].sort());
  for(const [,name,path]of Object.values(operations)){
    assert(name.length);
    assert(existsSync('src/gsa/factors/'+path+'.mjs'));
  }
});
test('the participant plan is attributable without absorbing undo, reset or unknown decisions',()=>{
  const decision={modeling:{question:{relation:'participantPlan'}}};
  assert.equal(classify({action:6},decision),'participantPlan');
  for(const action of ['undo','reset'])assert.equal(classify({action},decision),action);
  assert.throws(()=>classify({action:6},{modeling:{question:{relation:'unregistered'}}}));
});
test('separate actions on completed levels from attempts, checking every checkpoint',()=>{
  const {row,receipt,proof}=fixture();
  const item=identify(row,receipt,proof);
  assert.equal(item.by.undo.passed,1);
  assert.equal(item.by.reset.attempted,1);
  assert.equal(item.by.activation.passed,0);
  assert.deepEqual(item.series.map(t=>t.passed),[true,false]);
  assert.throws(()=>identify(row,receipt,{...proof,reached:[4]}));
  assert.throws(()=>identify(row,receipt,{...proof,physical:'other'}));
  assert.throws(()=>classify({action:5},{modeling:{question:{relation:'absent'}}}));
});
test('the standalone filter selects the correct panel and supports accent-free searches',()=>{
  const {row,receipt,proof}=fixture();
  const item={...identify(row,receipt,proof),prior:[{text:'<img src="outside">',files:['fixture']}]};
  const page=render({stats:{games:1,levels:3,gestures:5,won:1,any:1},mode:'private',manifest:{source:'abc',policy:'x'},items:[item]});
  checkReport(page,[item]);
  assert(page.includes('&lt;img'));
  const controls=Object.fromEntries(['state','q','skill','clear','nb'].map(k=>[k,{value:'',addEventListener(key,fn){this.filter=fn}}]));
  const items=[{dataset:{status:'partial',keys:' response ',old:'yes'},textContent:'Sélection'}];
  runInNewContext(page.split('<script>')[1].split('</script>')[0],{document:{
    getElementById:id=>controls[id],querySelectorAll:()=>items
  }});
  controls.q.value='selection';controls.q.filter();
  assert.equal(items[0].hidden,false);
  controls.skill.value='responseTo';controls.skill.filter();
  assert.equal(items[0].hidden,true);
  controls.clear.onclick();
  assert.equal(items[0].hidden,false);
  controls.state.value='open';controls.state.filter();
  assert.equal(items[0].hidden,true);
  controls.state.value='yes';controls.state.filter();
  assert.equal(controls.nb.textContent,'1 / 1');
});
