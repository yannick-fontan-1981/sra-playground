// The picture underdetermines the construction. Try a reversed block
// order, a different attribution and both recoverable and irrecoverable
// errors. No reference coloring is read from the host.
import assert from 'node:assert/strict';
import {baseline,digest,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {click,act,numberOf} from '../../src/gsa/law-program.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
import {CrossedSources} from '../../src/gsa/crossed-sources.mjs';
import {crossings} from '../../src/gsa/crossing-layout.mjs';
import {bands,readBands} from '../../src/gsa/band-surfaces.mjs';
import {seed,reserve,binding,compile,full,agrees} from '../../src/gsa/layer-reservations.mjs';

const code=process.argv[2],file=process.argv[3],g=baseline.find(t=>t.code===code);
const host=dispatcher(g.seed),collection=[];
function impossible(m){
  for(const [i,list] of m.controls.entries()){
    const select=click(m.point(list.at(-1)));
    const s=reserve(m,seed(m),select).s;
    const end=i<m.h?m.w:m.h;
    for(let mask=0;mask<2**end;mask++){
      const actions=[select];
      let v=s;
      for(let j=0;j<end;j++){
        const c=act((i<m.h?1:3)+(mask>>j&1));
        v=reserve(m,v,c).s;
        actions.push(c);
        if(!binding(m,v))return actions;
      }
    }
  }
}
try{
  for(let level=1;level<=g.levels;level++){
    const load=()=>host.send({type:'load',code,level});
    const opening=await load(),m=crossings(opening.frame);
    const s=seed(m),sol=binding(m,s),alt=binding(m,s,false),trials=[];
    const normal=compile(m,s,sol);
    async function test(name,actions,repair=false){
      let b=await load(),v=seed(m),won=false;
      const lab=new CrossedSources(new Knowledge());
      const history=[];
      for(let i=0;i<actions.length+2*m.h*m.w+m.h+m.w+3;i++){
        let c=actions[i],correct;
        if(!c&&repair){
          correct=lab.decide({...m,s:v},{left:200,o:{available_action_refs:b.availableActionIds.map(d=>'ACTION'+d)}});
          assert(correct);
          c=correct.command;
        }
        if(!c)break;
        const a=reserve(m,v,c),id=numberOf(c);
        const t=await host.send({type:'action',actionId:id,...(id===6?{data:c.data}:{})});
        won=t.levelsCompleted>b.levelsCompleted;
        const event={c,expected:a.event,credit:won,repaired:!!correct,frames:t.frames?.length,
          selected:a.s.selected,forecast:digest(bands(m,a.s)),old:digest(b.frame),new:digest(t.frame)};
        history.push(event);
        assert.equal(won,agrees(m,a.s));
        if(won)break;
        const observed=readBands(m,t.frame);
        event.observed=digest(observed);
        if(event.observed!==event.forecast){
          event.read=observed;event.proposed=bands(m,a.s);
        }
        assert.equal(event.observed,event.forecast,name+' step '+i+' '+a.event);
        v=a.s;b=t;
      }
      if(repair)assert(won);
      trials.push({name,won,history});
      return {won,history,v};
    }
    const order=m.controls.map((_,i)=>i).reverse();
    const reverse=compile(m,s,alt,order);
    assert((await test('reverse-blocks',reverse.actions)).won);
    const same=click(m.point(m.controls[0].at(-2)));
    const frame=click(m.point([m.x[0],m.y[0]]));
    const touches=await test('support-and-axis',[same,same,frame,act(3)]);
    assert.notEqual(touches.history[0].new,touches.history[1].new);
    const top=click(m.point(m.controls[0].at(-1)));
    const partner=click(m.point(m.controls[m.h].at(-1)));
    const cross=await test('conflict',[top,act(1),partner,act(4),act(3)]);
    assert.equal(cross.history[3].expected,'conflict');
    assert.equal(cross.history[3].old,cross.history[3].new);
    assert.equal(cross.history[4].expected,'complement');
    const bad=impossible(m);
    if(bad){
      const cleared=await test('committed-error',bad,true);
      assert.equal(numberOf(cleared.history[bad.length].c),7);
    }
    const stale={...sol,best:sol.best.slice()};
    const visible=sol.paths.findIndex(v=>v.includes(1));
    stale.best[visible]=m.palettes[visible].find(ink=>ink!==sol.best[visible]);
    const wrong=compile(m,s,stale);
    assert(full(m,wrong.actions.reduce((v,c)=>reserve(m,v,c).s,s)));
    const fixed=await test('color-only',wrong.actions,true);
    const patch=fixed.history.slice(wrong.actions.length);
    assert.equal(patch.length,1);
    assert.equal(numberOf(patch[0].c),6);
    const sameVisible=sol.paths.flatMap((p,i)=>i<m.h?p.map((t,j)=>t!==alt.paths[i][j]?1:0):[]).reduce((a,b)=>a+b,0);
    const commands=trials.flatMap(t=>t.history).length;
    console.log(level,trials.length,commands,sameVisible,!!bad);
    collection.push({level,commands,sameVisible,normal:normal.actions.length,trials});
    if(file)save(file,{code,autonomous:false,collection});
  }
}finally{host.close()}
