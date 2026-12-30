// Symbolic HID instrument. All questions below are computed from the
// present public image, the command being assessed and the prefix only.
import assert from 'node:assert/strict';
import {readBoard} from '../../src/games/pico/read.ts';
import {observeGraph,World,ordered} from '../../src/gsa/transport/world.ts';
import {assignment} from '../../src/gsa/transport/distances.ts';
import {hallLevel} from '../../src/gsa/transport/hall.ts';
import {reserve} from '../../src/gsa/exclusive-resources.ts';

const read=(frame,grid)=>readBoard({frame,enginePerceptions:{grid}});
const show=(s,credit)=>[s.player,ordered(s.boxes),credit];
const placed=(goals,state)=>state.boxes.filter(x=>goals.includes(x)).length;

// An independent prediction, not a call to the game's transition function.
function contact(scene,id){
  const {floor,directions,start}=scene,{player,boxes}=start;
  const d=directions[id-1],front=player+d,beyond=front+d;
  if(!floor.has(front))return {next:start,stop:'wall'};
  if(!boxes.includes(front))return {next:{player:front,boxes}};
  if(!floor.has(beyond)||boxes.includes(beyond))return {next:start,stop:'occupied'};
  return {next:{player:front,boxes:boxes.map(x=>x===front?beyond:x)},push:[front,beyond]};
}
// Independent audit. Keep only the named item and enumerate unit
// operator moves without the transport tables, distances or matching.
// Removing the others is optimistic: each push of a removed item can
// be replaced by a free step into its former position.
export function reachableAlone(scene,item){
  const {floor,directions,goals,start:{player}}=scene;
  const waiting=[[player,item]],seen=new Set([player+','+item]),reachable=new Set();
  for(const [at,p] of waiting){
    if(goals.includes(p))reachable.add(p);
    for(const d of directions){
      const q=at+d,t=q===p?p+d:p;
      if(!floor.has(q)||!floor.has(t))continue;
      const key=q+','+t;
      if(seen.has(key))continue;
      seen.add(key);
      waiting.push([q,t]);
    }
  }
  return ordered([...reachable]);
}
function lattice(scene){
  const graph=observeGraph(scene,scene.start),w=new World(graph,false);
  const at=new Map(w.labels.map((x,i)=>[x,i]));
  const hall=hallLevel(w,[],true),prices=assignment(w,w.goals,true);
  return state=>{
    const s={player:at.get(state.player),boxes:state.boxes.map(x=>at.get(x))};
    const walk=w.walk(s);
    const rows=s.boxes.map(p=>hall.row(p,s.player));
    const result=reserve(rows,w.goals.length),price=prices.family(s.boxes)?.total;
    const possible=rows.map((row,i)=>row.filter(j=>result.exact&&result.allowed(i,j)).map(j=>w.labels[w.goals[j]]));
    const site=p=>w.labels[p];
    const need=result.exact?undefined:result.witness();
    return {reach:walk.count,anchor:site(walk.anchor),cost:price??null,
      deficit:s.boxes.length-result.size,domains:possible,
      ...need&&{cut:{items:need.rows.map(i=>state.boxes[i]),targets:need.slots.map(j=>site(w.goals[j])),choices:need.rows.map(i=>rows[i].map(j=>site(w.goals[j])))}}};
  };
}

export function question(before,prior,measure){
  const {frame,grid,menu,command:[id]}=before;
  const scene=read(frame,grid),{start,goals}=scene;
  const base=measure(start),amount=placed(goals,start);
  const facts={width:scene.width,player:start.player,items:start.boxes,goals,amount,base};
  const actions=menu.map(d=>{
    const {next,stop,push}=contact(scene,d);
    const n=placed(goals,next);
    const at=push?measure(next):base;
    return {d,expected:show(next,n===goals.length),...stop&&{stop},
      ...push&&{push,difference:n-amount,reach:at.reach,cost:at.cost,deficit:at.deficit,...at.cut&&{cut:at.cut}}};
  });
  const main=actions.find(a=>a.d===id);
  assert(main&&!main.stop);
  const rivals=actions.filter(a=>a!==main);
  // More than one reading may hold. The first test is the focus of the
  // authored question, not an attribution of a motive to the search.
  let role;
  if(main.push){
    const [from,to]=main.push;
    if(main.expected[2])role='fin';
    else if(main.difference<0)role='liberer';
    else if(main.difference>0)role='placer';
    else if(goals.includes(from)&&goals.includes(to))role='relayer';
    else if(main.reach<base.reach)role='fermer';
    else if(main.reach>base.reach)role='ouvrir';
    else if(prior?.action[0]===id&&prior.facts.options.some(t=>t.d===id&&t.push))role='continuer';
    else role='decaler';
  }else if(rivals.some(v=>v.deficit>0))role='eviter';
  else if(rivals.some(v=>v.push))role='differer';
  else if(menu.some(d=>contact({...scene,start:{player:main.expected[0],boxes:start.boxes}},d).push))role='approcher';
  else role='marcher';
  facts.options=actions.map(({expected,...t})=>t);
  const proposals=actions.map(t=>({id:'etat/'+t.d,expected:t.expected}));
  proposals.push({id:'restauration',expected:rivals.map(()=>before.before)});
  proposals.push({id:'compte',expected:amount+(main.difference??0)});
  proposals.push({id:'acces',expected:main.reach??base.reach});
  // Only the projected shortage is observable in one move. The general
  // impossibility claim needs the separate cut and scope checks.
  for(const t of actions)if(t.cut)proposals.push({id:'manque/'+t.d,expected:t.deficit});
  return {facts,proposals,role};
}
export function selectInstrument(){
  let measure,initial;
  return {
    select(token,before,local){
      if(!local.length)measure=lattice(read(before.frame,before.grid));
      initial=question(before,local.at(-1)?.proposal,measure);
      assert.equal(token,initial.role,'Unexpected question at '+before.index);
      return token;
    },
    propose(){return initial},
    observe({before,after}){
      const visible=read(after.frame,before.grid);
      const {player,boxes}=visible.start;
      const selected=initial.facts.options.find(v=>v.d===before.command[0]);
      const returns=[{id:'etat/'+selected.d,actual:show({player,boxes},after.credit)}];
      for(const t of after.alternatives){
        const view=read(t.frame,before.grid);
        const d=t.command[0];
        returns.push({id:'etat/'+d,actual:show(view.start,t.credit)});
        const cut=initial.facts.options.find(a=>a.d===d)?.cut;
        if(cut){
          const reachable=cut.items.map(item=>{
            assert(view.start.boxes.includes(item));
            return reachableAlone(view,item);
          });
          assert.deepEqual(reachable,cut.choices.map(ordered));
          const shortage=cut.items.length-new Set(reachable.flat()).size;
          returns.push({id:'manque/'+d,actual:shortage});
        }
      }
      returns.push({id:'restauration',actual:after.alternatives.map(t=>t.restored)});
      returns.push({id:'compte',actual:placed(visible.goals,visible.start)});
      returns.push({id:'acces',actual:measure(visible.start).reach});
      return {returns,amount:placed(visible.goals,visible.start)};
    }
  };
}
export function openingMeasure(before){return lattice(read(before.frame,before.grid))}
