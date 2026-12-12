import test from 'node:test';
import assert from 'node:assert/strict';
import { measureSelector, selectorChoice, witnessedSelector } from '../src/sic/selector-evidence.ts';
import { readSlottedCatalogue } from '../src/sic/catalogue-slots.ts';
import { choiceRationale } from '../src/sic/choice-rationale.ts';
import { action, noun, renderSentence } from '../src/sic/reasoning-english.ts';

function board(index:number, inks:number[], dx:number, rim:number) {
  const rows=Array.from({length:48},()=>Array(54).fill(1));
  function fill(l:number,t:number,r:number,b:number,c:number) {
    for(let y=t;y<=b;y++)rows[y]!.fill(c,l,r+1);
  }
  fill(2,10,51,31,3); fill(3,11,50,30,2);
  inks.forEach((ink,i)=>{
    const x=dx+11*i;
    if(i===index)fill(x-3,1,x+3,7,rim);
    fill(x-2,2,x+2,6,ink);
    fill(7+10*i,15+i,11+10*i,21+i,ink);
  });
  for(let i=0;i<4;i++){
    fill(4+i*12,35,11+i*12,44,2);
    fill(6+i*12,38,7+i*12,39+i,inks[index]!);
  }
  return rows;
}
for(const [inks,dx,rim] of [[[6,7,8],10,12],[[9,4,5,13],6,11]] as const) {
  test('The selector follows the addressed control, subject to independent card and field measurements '+dx,()=>{
    const a=board(0,[...inks],dx,rim), b=board(1,[...inks],dx,rim);
    const key='ACTION6:'+(dx+11)+',4';
    assert.equal(readSlottedCatalogue(a)?.palette,inks[0]);
    assert.equal(measureSelector(a,b,key)?.cards,4);
    assert.equal(measureSelector(a,b,'ACTION6:'+dx+',4'),undefined);
    const fixed=b.slice(0,35).concat(a.slice(35));
    assert.equal(measureSelector(a,fixed,key),undefined);
    const changed=structuredClone(b); changed[12]![13]=inks[0];
    assert.equal(measureSelector(a,changed,key),undefined);
    const ambiguous=structuredClone(b);
    for(let y=1;y<=7;y++)for(let x=dx-3;x<=dx+3;x++)ambiguous[y]![x]=a[y]![x];
    assert.equal(measureSelector(a,ambiguous,key),undefined);
    const w={from:[dx*2,8],indicated:[(dx+11)*2,8],arrived:[(dx+11)*2,8],command:key,peers:[],before:'old',after:'return'};
    const selector=witnessedSelector(w as any,a,b);
    const at=dx+1, current=board(0,[...inks],at,rim);
    const input=(refs:string[])=>choiceRationale('prepared.recheck_witnessed_preview',action('compare',{object:noun('view')}),
      {preview:{basis:'observed_in_previous_level',from:[2*at,8],indicated:[2*(at+11),8],peers:[],
        command:'ACTION6:'+(at+11)+',4',witness:{...w,selector}}},refs);
    const choice=input(['old','return','now']);
    const out=selectorChoice(choice,current,'now')!;
    assert.match(renderSentence(out.clause),/outline/);
    assert.equal(selectorChoice(input(['return','now']),current,'now')?.facts.selector,undefined);
    assert.equal(selectorChoice(choice,board(0,[inks[1],inks[0],inks[2]],at,rim),'now'),choice);
  });
}
test('a blue control and a cyan control remain distinct regardless of palette order',()=>{
  const c=(i:number)=>action('move',{subject:noun('button',{ink:i,contrast:true})});
  const p=['#63d5d6','#679deb'];
  assert.match(renderSentence(c(1),p),/blue/);
  assert.match(renderSentence(c(0),p),/cyan/);
  assert.match(renderSentence(c(0),p.reverse()),/blue/);
});
