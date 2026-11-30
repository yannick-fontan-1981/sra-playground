// The generator defines rooms and physical fixtures. It has no SIC imports.
import { DuoPuzzleSession, compileLevel, initialState, stepWorld, cellToPixel } from '../experiments/sinking-star-ss08/src/core.ts';

const point = (x, y) => ({ x, y });
export const families = Object.freeze({
  'free-floor': { split: 'development', terrain: 'floor', circuit: null },
  'single-weight': { split: 'development', terrain: 'floor', circuit: 'one' },
  'sinking-cargo': { split: 'development', terrain: 'water', circuit: null },
  'joint-weights': { split: 'reserve', terrain: 'floor', circuit: 'all' },
  'release-opens': { split: 'reserve', terrain: 'floor', circuit: 'release' },
  'water-and-weight': { split: 'reserve', terrain: 'water', circuit: 'one' },
});

export function worldSpec(family, index, seed) {
  const law = families[family];
  if (!law || !Number.isSafeInteger(seed) || !Number.isSafeInteger(index) || index < 0) throw Error('Invalid world');
  const length = 8 + (index % 3);
  const branch = ((seed ^ Math.imul(index + 1, 0x9e3779b1)) >>> 0) % 3;
  // The alleys may meet at either end or have an intermediate junction.
  // The water channel and the circuit change the successor states.
  const rows = Array.from({ length: 7 }, () => Array(length).fill('#'));
  for (const y of [1, 3, 5]) for (let x = 1; x < length - 1; x++) rows[y][x] = '.';
  for (const y of [2, 4]) {
    rows[y][1] = '.';
    if (branch !== 0 || law.terrain === 'water') rows[y][length - 2] = '.';
    if (branch === 2) rows[y][3] = '.';
  }
  rows[1][1] = 'M';
  rows[5][1] = 'W';
  rows[3][length - 2] = 'g';
  rows[5][length - 2] = 'g';
  const buttons = [];
  if (law.terrain === 'water') {
    const x = length - 4;
    rows[1][x - 1] = 'o';
    for (const y of [1, 3, 5]) rows[y][x] = '~';
    // One goods alley can create the crossing for all three lanes.
  }
  if (law.circuit) {
    buttons.push(point(3, 3));
    if (law.circuit === 'all') buttons.push(point(3, 5));
    rows[3][law.circuit === 'release' ? 3 : 2] = 'o';
    if (law.circuit === 'all') rows[5][2] = 'o';
  }
  const gates = buttons.length ? [
    { at: point(length - 2, 3), circuit: 'q', direction: 'W', closedWhen: law.circuit === 'release' ? 'pressed' : 'released' },
    { at: point(length - 2, 5), circuit: 'q', direction: 'W', closedWhen: law.circuit === 'release' ? 'pressed' : 'released' },
  ] : [];
  // No game identifier or law name is emitted through the play interface.
  return { id: 'lab', title: 'Laboratory', rows: rows.map(row=>row.join('')), facing: 'E',
    ...(buttons.length ? { circuits:[{ id:'q',buttons,color:6 }], gates } : {}), family, index, seed };
}

// Expand a product of physical choices even when no existing pilot names the
// result. The columns of the resulting truth table are two physical gates.
export function* physicalGrammar(seed) {
  for(const substrate of ['floor','water']) {
    for(const topology of ['free','single-shared','double-shared','separate']) {
      const polarities=topology==='free'?[[]]:topology==='separate'
        ?[['pressed','pressed'],['pressed','released'],['released','pressed'],['released','released']]
        :[['pressed','pressed'],['released','released']];
      for(const closedWhen of polarities) {
        for(let index=0;index<3;index++) {
          const base=worldSpec(substrate==='water'?'sinking-cargo':'free-floor',index,seed);
          const count=topology==='free'?0:topology==='single-shared'?1:2;
          const rows=base.rows.map(row=>[...row]);
          const buttons=[point(3,3),point(3,5)].slice(0,count);
          const wiring=topology==='separate'?[[0],[1]]:[buttons.map((_,i)=>i)];
          const circuits=count?wiring.map((input,i)=>({id:'c'+i,color:[6,10][i],buttons:input.map(j=>buttons[j])})):[];
          for(const [i,button] of buttons.entries()) {
            const gate=topology==='separate'?i:0;
            rows[button.y][closedWhen[gate]==='pressed'?button.x:button.x-1]='o';
          }
          const gates=count?[3,5].map((y,i)=>({at:point(rows[y].length-2,y),direction:'W',closedWhen:closedWhen[i],
            circuit:circuits[topology==='separate'?i:0].id})):[];
          const truth=Array.from({length:2**count},(_,mask)=>gates.map((gate,i)=>{
            const inputs=wiring[topology==='separate'?i:0];
            const pressed=inputs.every(j=>(mask&(1<<j))!==0);
            return pressed!==(gate.closedWhen==='pressed');
          }));
          yield {substrate,topology,closedWhen,truth,index,spec:{...base,rows:rows.map(row=>row.join('')),circuits,gates}};
        }
      }
    }
  }
}

export function playWorld(spec) {
  const session = new DuoPuzzleSession([spec], 'LAB0');
  return { observe: () => session.observe(), step: (id, data) => session.action(id, data) };
}

function key(state) {
  const sort = items => items.map(({x,y}) => 20*y+x).sort((a,b)=>a-b);
  return JSON.stringify([state.active,state.heroes.map(hero=>[hero.at,hero.dead??false]),
    sort(state.stones),sort(state.monsters),sort(state.supports),state.mirrors,state.gateClosed,state.platformActive,state.complete]);
}

/** Offline BFS uses real transition rules. The returned certificate never enters playWorld. */
export function certify(spec, budget, stateCap, options = {}) {
  const world = compileLevel(spec);
  // This fragment has no reflectors, so facing only changes the displayed marker.
  if (world.mirrors.length) throw Error('The oracle state key requires reflector-free worlds');
  const start = initialState(world);
  const agenda = [{ state:start, parent:-1, action:null, depth:0 }];
  const visited = new Set([key(start)]);
  let expanded=0;
  for (let i=0;i<agenda.length;i++) {
    const current=agenda[i];
    if (current.state.complete) {
      const actions=[];
      for(let j=i;agenda[j].parent>=0;j=agenda[j].parent) actions.push(agenda[j].action);
      actions.reverse();
      return {status:'solved',actions,expanded};
    }
    if (current.depth>=budget) continue;
    if (++expanded>stateCap) return {status:'state_cap',expanded};
    const switchTo = current.state.heroes.find((_,id)=>id!==current.state.active);
    const pixel = cellToPixel(switchTo.at);
    const actions = [1,2,3,4,5].map(id=>({id}));
    actions.push({id:6,data:{x:pixel.x+1,y:pixel.y+1}});
    for(const action of actions){
      const state=stepWorld(world,current.state,action.id,action.data);
      if (state.failed||state.dead) continue;
      if (options.noSinking && state.supports.length>start.supports.length) continue;
      const gates=state.gateClosed??[];
      if (options.noGateChange && gates.some((value,j)=>value!==start.gateClosed?.[j])) continue;
      if (options.frozenGate!==undefined && gates[options.frozenGate]!==start.gateClosed?.[options.frozenGate]) continue;
      const signature=key(state);
      if(visited.has(signature))continue;
      visited.add(signature);
      agenda.push({state,parent:i,action,depth:current.depth+1});
    }
  }
  return {status:'unreachable_in_budget',expanded};
}

export function verified(spec, certificate) {
  if(certificate.status!=='solved')return false;
  const play = playWorld(spec);
  return certificate.actions.reduce((_,{id,data})=>play.step(id,data),play.observe()).levelsCompleted===1;
}

// An evaluator can describe an issued trajectory after play without disclosing
// this private state, or the certificate actions, to the native service.
export function physicalReturns(spec, issued) {
  const world=compileLevel(spec);
  const used = (state,p) => [...state.stones,...state.monsters,...state.heroes.filter(h=>!h.dead).map(h=>h.at)]
    .some(at=>at.x===p.x && at.y===p.y);
  const weights = state => world.buttons.filter(button=>used(state,button)).length;
  const goalOccupancy = state => world.goals.filter(goal=>state.heroes.some(h=>!h.dead&&h.at.x===goal.x&&h.at.y===goal.y)).length;
  let state=initialState(world);
  const start=state;
  const events=[];
  for (const [i,{id,data}] of issued.entries()) {
    const after=stepWorld(world,state,id,data??undefined);
    const beforeClosed=state.gateClosed?.filter(Boolean).length??0, closed=after.gateClosed?.filter(Boolean).length??0;
    const pressed=weights(after), priorPressed=weights(state);
    const sinks=after.supports.length-state.supports.length;
    if (pressed!==priorPressed || beforeClosed!==closed || sinks!==0) events.push({turn:i+1,pressed,closed,sinks});
    state=after;
  }
  return {start:{pressed:weights(start),closed:start.gateClosed?.filter(Boolean).length??0},
    events,goalsByHeroes:goalOccupancy(state),completed:state.complete};
}
