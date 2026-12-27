import assert from 'node:assert/strict';
import test from 'node:test';
import {decompose} from '../../src/gsa/factors/glyph-parts.mjs';
import {readPhrase,interpretPhrase} from '../../src/gsa/factors/glyph-phrase.mjs';
import {PhraseReading} from '../../src/gsa/factors/compound-signs.mjs';
import {partitionMark,separation} from '../../src/gsa/factors/emergent-units.mjs';
import {Rates,quantityModel} from '../../src/gsa/factors/rates.mjs';

const cells=lines=>lines.flatMap((row,y)=>[...row].flatMap((c,x)=>c==='.'?[]:[[x,y,c]]));
const letter=rows=>decompose(cells(rows));
const learn=patterns=>patterns.map(letter);
const read=(rows,patterns,options)=>readPhrase({board:rows.map(row=>[...row]),
  inks:new Set(['a','b','c']),ground:'.'},learn(patterns),options);
const sample=['xy','x.'],turn=['.z','zz'];
test('unpack touching signs without their positions, palette, or original sizes',()=>{
  const shapes=[sample,turn];
  for(const k of [1,2,3]){
    const picture=['ca.b','c.bb'].flatMap(s=>Array(k).fill([...s].map(q=>q.repeat(k)).join('')));
    const a=read(picture,shapes,{scales:[k]});
    assert.equal(a.status,'read');
    assert.equal(a.readings.length,1);
    assert.deepEqual(a.readings[0].marks.map(m=>[m.l,m.u,m.roles]),[[0,0,['c','a']],[k*2,0,['b']]]);
  }
  assert.equal(read(['aa.b','a.bb'],shapes).status,'unknown');
  assert.equal(read(['ca.b','c.bb'],shapes,{budget:1}).status,'limit');
  assert.equal(read(['ca.b','c.bb'],shapes,{limit:0}).status,'limit');
  assert.throws(()=>read(['a','aa'],shapes),/surface/);
});
test('a missing argument can change the consequence but an immaterial gap cannot',()=>{
  const a=read(['a?','a.'],[sample]);
  assert.equal(a.readings.length,2);
  const varying=interpretPhrase(a,([t])=>t.roles[1]);
  assert.equal(varying.status,'ambiguous');
  assert.deepEqual(varying.question,{x:1,y:0,support:1,pairs:1});
  assert.deepEqual(interpretPhrase(a,([t])=>t.roles[0]),{status:'determined',value:'a'});
  assert.equal(interpretPhrase(a,([t])=>t.roles[1]==='c'?3:undefined).status,'unmeasured');
});
test('a whole letter may be hidden, including a hidden repetition of a visible one',()=>{
  const parts=[['xx']];
  const noClue=read(['??'],parts);
  assert.equal(noClue.status,'concealed');
  assert.equal(read(['..'],parts).status,'empty');
  const a=read(['aa.??'],parts);
  assert.equal(a.status,'concealed');
  const naive=read(['aa.??'],parts,{assumeVisible:true});
  assert.equal(interpretPhrase(naive,ts=>ts.length).value,1);
  assert.equal(interpretPhrase(a,ts=>ts.length).value,undefined);
  assert.equal(a.question.x,3);
  const again=read(['aa.b?'],parts);
  assert.equal(interpretPhrase(again,ts=>ts.length).value,2);
  const gap=read(['aa..?'],parts);
  assert.equal(interpretPhrase(gap,ts=>ts.length).value,1);
});
test('two segmentations of a fully visible mark can remain causally distinct',()=>{
  const a=read(['aaaaaa'],[['xx'],['xxx']]);
  assert.equal(a.readings.length,2);
  assert.equal(interpretPhrase(a,ts=>ts.length).status,'ambiguous');
  assert.equal(interpretPhrase(a,ts=>ts.length).question,undefined);
  assert.equal(interpretPhrase(a,ts=>ts.reduce((n,t)=>n+t.points.length,0)).value,6);
  assert.equal(read(['aaaaaa'],[['xx'],['xxx']],{limit:1}).readings.length,0);
});
const mark=lines=>{
  const points=cells(lines).map(([x,y,c])=>[x,y,Number(c)]);
  const u=decompose(points);
  return {l:0,u:0,r:lines[0].length-1,b:lines.length-1,
    form:u.shape,roles:u.slots.map(t=>t.address),points};
};
test('only plan with licensed components and suspend a failed composite independently',()=>{
  const book=new Rates({enabled:true});
  const add=mark(['00','0.']),drain=mark(['.0','00']);
  for(const [t,kept,v]of [[add,true,2],[drain,false,-5]]){
    book.study.effects.teach([t],[[0,v]],t.form);
    book.study.install(t,kept,t.form);
  }
  const t=mark(['11.0','1.00']);
  const surface={stock:[],choices:[[[t]]],meters:[{},{}],values:[9,0],limits:[[1,10],[0,5]]};
  const reader=new PhraseReading();
  const f=reader.present(surface,book);
  assert.equal(surface.choices[0][0].length,1);
  assert.equal(f.choices[0][0].length,2);
  assert.deepEqual(quantityModel(f,book).sequence,[[{i:0,impulse:[-5,0],rate:[0,2]}]]);
  const used=f.choices[0][0].map(v=>({...v,retained:book.law(v).kept}));
  const trial={projection:[4,2],proof:{used}};
  assert.equal(reader.check(trial,[4,2],[used[0]]).retained,true);
  reader.check(trial,undefined,undefined);
  assert.equal(reader.disputed.size,0);
  assert.equal(reader.check(trial,[4,2],[]).retained,false);
  assert.equal(reader.present(surface,book).choices[0][0].length,1);
  assert.equal(book.study.examples.size,2);
  assert.equal(book.law(add).effect[0],2);
});

const transpose=rows=>[...rows[0]].map((_,x)=>rows.map(row=>row[x]).join(''));
test('a newly isolated part suggests its writing unit in either axis, not a fixed spacing',()=>{
  let cases=0;
  for(const axis of [0,1])for(let pitch=2;pitch<=9;pitch++)for(let count=2;count<=6;count++)
    for(const place of [0,Math.floor(count/2),count-1]){
      const blocks=Array.from({length:count},(_,j)=>{
        const c=String((place+j)%7);
        return [c+'.'.repeat(pitch-1),c.repeat(pitch),'.'.repeat(pitch-1)+c];
      });
      const word=blocks[0].map((_,i)=>blocks.map(v=>v[i]).join(''));
      const read=lines=>mark(axis?transpose(lines):lines);
      const t=read(word),u=read(blocks[place]),prior=read(['9']);
      const rule=separation([t],[prior],[u,prior]);
      assert.equal(rule.axis,axis);
      assert.equal(rule.pitch,pitch);
      assert.equal(rule.example.offset[axis],place*pitch);
      const terms=partitionMark(t,rule);
      assert.equal(terms.length,count);
      assert.deepEqual(terms.flatMap(v=>v.points).sort(),t.points.sort());
      assert.deepEqual(terms.map(v=>v.roles),blocks.map(v=>read(v).roles));
      assert.equal(separation([t],[prior],[u]),undefined);
      assert.equal(separation([t],[u],[u]),undefined);
      assert.equal(separation([t],[],[u,u]),undefined);
      assert.equal(separation([t],[],[read(blocks[place].map(row=>row.replace(/[0-9]/g,'9')))]),undefined);
      cases++;
    }
  assert.equal(cases,240);
});
test('decline a competing axis or a signal that was already one independent term',()=>{
  const x=mark(['0']),a=mark(['00']),b=mark(['0','0']);
  assert.equal(separation([a,b],[],[x]),undefined);
  assert.equal(separation([x,b],[],[x]),undefined);
  assert.equal(partitionMark(a,{axis:0,pitch:0}),undefined);
  assert.equal(partitionMark(a,{axis:0,pitch:2}),undefined);
});
