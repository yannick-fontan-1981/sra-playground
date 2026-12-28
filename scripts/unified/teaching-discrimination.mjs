// Induction, interruption and acquisition. Measure outcomes from the
// public transition. Counterexamples within the displayed training set
// and actual changes under a different action have distinct provenance.
import assert from 'node:assert/strict';
import {scan,contains} from '../../src/gsa/factors/scene.mjs';
import {sameEncoding as equal} from '../../src/gsa/factors/collections.mjs';
import {answers} from '../../src/gsa/factors/examples.mjs';
import {infer,induceCases,isolateCase} from '../../src/gsa/factors/cases.mjs';
import {phrases,completed,advance} from '../../src/gsa/factors/prefixes.mjs';
import {futures,inverse} from '../../src/gsa/factors/joint-tasks.mjs';
import {assignments,match} from '../../src/gsa/factors/bindings.mjs';
import {Sequences,supplies} from '../../src/gsa/factors/sequences.mjs';
import {signed,checkSigned} from './teaching-claims.mjs';

export function samples(){
  return {
    propose({before,local,law}){
      const {evidence:v,forecast:f}=before.message.plan;
      const s=scan(before.frame);
      const options=answers(s,{componentTests:true});
      const {rule:t,data:{cases,axis},query:{fields},t:receiver}=options[0];
      assert.deepEqual(fields.items,v.query);
      const out=isolateCase(t.program,cases,fields);
      const tests=[];
      if(!local.length)for(const [i,sample]of cases.entries()){
        const model=induceCases(cases.filter((_,j)=>j!==i),{products:true});
        const decision=infer(model,sample.fields);
        tests.push(!decision||decision.dissent?'open':decision.label===sample.label?'correct':'wrong');
      }
      const proposals=[...signed(before,law),{id:'target',expected:t.label}];
      const boxes=[];
      for(const alt of before.alternatives){
        if(alt.command[0]!==6)continue;
        const on=contains(receiver.bbox,alt.command.slice(1));
        if(on)proposals.push({id:alt.kind,expected:true});
        boxes.push({kind:alt.kind,on});
      }
      const facts={query:fields,axis,program:t.program,observations:cases.length,frontier:tests,
        dissents:[v.dissent,t.other],counter:v.contrast,explanation:v.best,measured:v.measured};
      return {facts,out,boxes,issued:f.classification,proposals};
    },
    observe({after,predictions,initial}){
      const returns=[...checkSigned(predictions,after)];
      // The episode records which category was assigned. Only the
      // independently checked advancement or credit can validate it.
      const ok=returns.find(t=>t.id==='assignment-progress')?.matched;
      if(ok||after.credit)returns.push({id:'target',actual:initial.issued});
      for(const t of after.alternatives)if(predictions.some(v=>v.id===t.kind))
        returns.push({id:t.kind,actual:t.same});
      return {returns};
    }
  };
}
export function prefixes(){
  let lines,words,letters,graph;
  const bindings=new Map();
  const positions=frame=>{
    const image=scan(frame);
    return lines.map(l=>completed(image,l));
  };
  return {
    propose({before,local,law}){
      const q=before.message.plan.course;
      if(!local.length){
        lines=phrases(scan(before.frame));
        letters=[...new Set(lines.flatMap(g=>g.word))];
        words=lines.map(g=>g.word.map(x=>letters.indexOf(x)));
        graph=futures(words,true);
      }
      const at=positions(before.frame);
      assert.deepEqual(at,q.from);
      const letter=q.joint[0],t=graph.inspect(at);
      const hardened=advance(words,at,letter,true),retained=advance(words,at,letter,false);
      const end=words.map(v=>v.length),complete=equal(hardened,end);
      const proposals=[...signed(before,law),{id:'credit',expected:complete}];
      if(!complete)proposals.push({id:'prefix',expected:hardened});
      const controls=[];
      for(const {command:[d],kind}of before.alternatives){
        const symbol=bindings.get(d);if(symbol==null)continue;
        const j=letters.indexOf(symbol);if(j<0)continue;
        const target=advance(words,at,j,true);
        controls.push({kind,j,target});
        if(!equal(target,end))proposals.push({id:'fork/'+kind,expected:target});
      }
      return {facts:{at,words,letter,choices:q.choices,planned:q.joint,
        informed:!!q.binding,prospects:t.effects,distance:t.cost,preserving:t.retained},
        hardened,retained,controls,proposals};
    },
    observe({before,after,predictions,initial}){
      const returns=[...checkSigned(predictions,after),{id:'credit',actual:after.credit}];
      const add=(id,actual)=>{if(predictions.some(t=>t.id===id))returns.push({id,actual})};
      const observed=after.frame&&positions(after.frame);
      let cause;
      if(observed){
        add('prefix',observed);
        cause=inverse(words,initial.facts.at,observed);
        if(equal(observed,initial.hardened)&&!equal(initial.facts.at,observed))
          bindings.set(before.command[0],letters[initial.facts.letter]);
      }
      for(const t of after.alternatives)if(!t.credit&&initial.controls.some(a=>a.kind===t.kind))
        add('fork/'+t.kind,positions(t.frame));
      return {returns,cause,distinguishable:!equal(initial.retained,initial.hardened),
        interruption:observed&&equal(observed,initial.hardened),persistence:observed&&equal(observed,initial.retained)};
    }
  };
}

const command=a=>a.length===1?{d:a[0]}:{d:a[0],p:a.slice(1)};
function partition(domain,guess){
  const groups=new Map();
  for(const row of domain){
    const name=match(row,guess).join('');
    groups.set(name,1+(groups.get(name)??0));
  }
  return {groups:groups.size,largest:Math.max(...groups.values()),unique:[...groups.values()].filter(n=>n===1).length};
}
export function submissions(){
  let editor,field;
  return {
    propose({before,local,law}){
      if(!local.length)editor=new Sequences();
      const t=editor.draft,q=before.message.plan.inference;
      const scene=scan(before.frame),cmd=command(before.command),s=t??supplies(scene)[0];
      const {source,target,reverse}=s;
      const row=reverse?target.row.toReversed():target.row;
      const color=p=>scene.rows[p[1]][p[0]];
      field=row.map(t=>t.p);
      const written=field.map(color);
      const k=t?.k??0,full=k===field.length;
      const selected=cmd.p&&source.row.find(t=>contains(t.bbox,cmd.p));
      const guess=t?.guess;
      const stock=source.row.map(t=>color(t.p));
      if(t){
        assert.deepEqual(written.slice(0,k),guess.slice(0,k));
        assert.deepEqual(q.guess,guess);
        assert.equal(q.k,k);
        assert.equal(q.reusable,t.reusable);
      }
      const proposals=[...signed(before,law)];
      if(!full){
        assert(selected);
        const value=color(selected.p);
        if(guess)assert.equal(value,guess[k]);
        proposals.push({id:'entry',expected:[...written.slice(0,k),value]},
          {id:'credit',expected:false});
        if(t)proposals.push({id:'reuse',expected:t.reusable});
      }
      const alternatives=[];
      if(!full)for(const {kind,command:a}of before.alternatives){
        const branch=command(a);
        const place=branch.p&&source.row.find(v=>contains(v.bbox,branch.p));
        if(!place)continue;
        const displaced=color(place.p)!==place.color;
        const depleted=!!t&&!t.stock.includes(color(place.p));
        if(displaced)proposals.push({id:'vacant-if-changed/'+kind,expected:written.slice(0,k+1)});
        if(depleted)proposals.push({id:'empty/'+kind,expected:written.slice(0,k+1)});
        alternatives.push({kind,site:place.p,depleted,displaced});
        proposals.push({id:'fork/'+kind,expected:[...written.slice(0,k),color(place.p)]});
      }
      const domain=t&&(t.domain??(full?assignments(t.stock,guess.length,t.reusable):undefined));
      const candidates=domain?.length;
      const disclosure=full?partition(domain,guess):undefined;
      if(full){
        assert(domain.some(v=>equal(v,guess)));
        if(candidates===1)proposals.push({id:'forced',expected:true});
        // A transition resolves the unknown product. It does not turn
        // a many-way prior into a deduction made before the action.
        proposals.push({id:'surviving',compare:'range',expected:[1,disclosure.largest]});
      }
      return {facts:{field,k,full,stock,written,selected:selected?.p,guess,reusable:t?.reusable,
        candidates,disclosure,forced:full&&candidates===1,feedback:t?.history.at(-1),
        assignments:t?.choices?.tried},alternatives,proposals};
    },
    observe({before,after,predictions,initial}){
      const s=scan(before.frame),n=after.frame&&scan(after.frame);
      const cmd=command(before.command);
      const {k,full,selected}=initial.facts;
      const feedback=editor.observe(s,n,cmd,after.credit,true,before.index);
      const returns=[...checkSigned(predictions,after)];
      const add=(id,actual)=>{if(predictions.some(t=>t.id===id))returns.push({id,actual})};
      const read=frame=>field.slice(0,k+1).map(([x,y])=>frame[y][x]);
      add('credit',after.credit);
      add('forced',after.credit);
      if(!full&&n){
        add('entry',read(n.rows));
        add('reuse',s.rows[selected[1]][selected[0]]===n.rows[selected[1]][selected[0]]);
      }
      if(full)add('surviving',after.credit?1:feedback?.possible);
      for(const t of after.alternatives)if(!t.credit){
        add('fork/'+t.kind,read(t.frame));
        add('empty/'+t.kind,read(t.frame));
        add('vacant-if-changed/'+t.kind,read(t.frame));
      }
      return {returns,feedback};
    }
  };
}
