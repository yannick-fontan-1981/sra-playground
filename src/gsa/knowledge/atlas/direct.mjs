// Strong control. Same perception, question triggers, inherited types,
// route budgets and candidate laws. Compute each requested value locally,
// with no search of the atlas and no call to its kernels. Invocation is
// confined to an explicit experimental control, never a fallback.
import {assignment} from '../../factors/diverse-search.mjs';
const sorted = (xs) => Array.from(new Set(xs)).sort((a, b) => a - b);
const points = (xs) => Array.from(xs).sort(([x, y], [u, v]) => x - u || y - v);
const adjacent = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0]
];
function interior(points) {
  if (!points.length) return [];
  const x = points.map((t) => t[0]),
    y = points.map((t) => t[1]);
  const a = Math.min(...x) - 1,
    b = Math.min(...y) - 1;
  const w = Math.max(...x) - a + 2,
    h = Math.max(...y) - b + 2;
  if (w * h > 16000) return;
  const codes = new Uint8Array(w * h);
  for (const [x, y] of points) codes[(y - b) * w + x - a] = 1;
  const groups = [];
  for (let i = 0; i < codes.length; i++) {
    if (codes[i]) continue;
    let touches = false;
    const q = [i];
    codes[i] = 1;
    for (const j of q) {
      const x = j % w,
        y = Math.floor(j / w);
      if (!x || !y || x === w - 1 || y === h - 1) touches = true;
      for (const [dx, dy] of adjacent) {
        const k = j + dx + dy * w;
        if (x + dx >= 0 && x + dx < w && codes[k] === 0) {
          codes[k] = 1;
          q.push(k);
        }
      }
    }
    if (!touches) groups.push(sorted(q));
  }
  if (groups.length <= 512 && groups.every((g) => g.length <= 512)) return groups;
}
function connect(field, [a, b], [u, v], types) {
  if (field[b]?.[a] == null || field[v]?.[u] == null) return;
  const w = field[0].length,
    seen = new Uint8Array(field.length * w);
  const q = [[a, b]];
  while (q.length) {
    const [x, y] = q.pop();
    if (!types.includes(field[y]?.[x]) || seen[y * w + x]) continue;
    if (u === x && v === y) return true;
    seen[y * w + x] = 1;
    for (const [dx, dy] of adjacent) q.push([x + dx, y + dy]);
  }
  return false;
}
function centers(p) {
  if (p.length > 180) return;
  const scores = new Map();
  let best = 0;
  for (let i = 0; i < p.length; i++)
    for (let j = 0; j <= i; j++) {
      const key = [p[i][0] + p[j][0], p[i][1] + p[j][1]].join();
      const n = (scores.get(key) ?? 0) + (i === j ? 1 : 2);
      scores.set(key, n);
      best = Math.max(best, n);
    }
  const winners = Array.from(scores).filter((t) => t[1] === best);
  if (winners.length <= 4096) return points(winners.map(([k]) => k.split(',').map(Number)));
}
// Components after deletion, via an independent DFS with low-link values.
// The atlas implementation instead recomputes components for every removal.
function separatingPoints(figure) {
  if(figure.length>160)return;
  const at=new Map(figure.map((p,i)=>[p.join(),i]));
  const order=[],low=[],cuts=new Set();
  let next=1;
  function follow(i,parent){
    low[i]=order[i]=next++;
    const [x,y]=figure[i];
    let children=0;
    for(const p of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
      const k=at.get(p.join());
      if(k===undefined||k===parent)continue;
      if(order[k])low[i]=Math.min(low[i],order[k]);
      else{
        children++;
        follow(k,i);
        low[i]=Math.min(low[i],low[k]);
        if(parent!==undefined&&low[k]>=order[i])cuts.add(i);
      }
    }
    if(parent===undefined&&children>1)cuts.add(i);
  }
  for(let i=0;i<figure.length;i++)if(!order[i])follow(i);
  return figure.filter((_,i)=>cuts.has(i)).sort(([x,y],[a,b])=>x-a||y-b);
}

function calculate(term, v) {
  switch (term) {
    case 'mobilization.relevance.ambiguity': {
      const labels=v[term+'#cases'],options=v[term+'#interpretations'];
      if(labels.length!==options.length||labels.length>90)return;
      const groups=new Map(),pairs=[];
      for(const [i,row]of labels.entries()){
        const key=[...row].sort((a,b)=>a-b).join();
        if(!groups.has(key))groups.set(key,[]);
        const earlier=groups.get(key);
        for(const j of earlier)if(!options[j].some(t=>options[i].includes(t)))pairs.push([j,i]);
        earlier.push(i);
      }
      return points(pairs);
    }
    case 'team.arrivals': {
      const goals = v['team.targets'],
        now = v['team.projected'];
      if (goals.length !== now.length) return;
      return goals.map(([x, y], j) => Number(x === now[j][0] && y === now[j][1]));
    }
    case 'kinematics.axis': {
      const [x, y] = v['world.geometry.ray#source'],
        [u, w] = v['world.geometry.ray#target'];
      const dx = u - x,
        dy = w - y;
      if (!dx && !dy) return;
      function gcd(m, n) {
        return n === 0 ? m : gcd(n, m % n);
      }
      const stride = gcd(Math.abs(dy), Math.abs(dx));
      return [dx / stride, dy / stride];
    }
    case 'reasoning.analogy.agreement': {
      const rows = v[term+'#matrices'];
      if (rows.length>80 || rows.some(r=>r.length!==rows[0].length)) return;
      const pairs=[];
      for (let i=0;i<rows.length;i++) for (let j=i+1;j<rows.length;j++) {
        if (rows[i].every((a,k)=>rows[i].indexOf(a)===rows[j].indexOf(rows[j][k]))) pairs.push([i,j]);
      }
      return pairs;
    }
    case 'world.symmetry.colorRenaming': {
      const from = v[term + '#source'],
        to = v[term + '#target'];
      if (from.length !== to.length) return;
      const pairs = new Map();
      for (let i = 0; i < from.length; i++) {
        if (from.indexOf(from[i]) !== to.indexOf(to[i])) return;
        pairs.set(from[i], to[i]);
      }
      if (pairs.size <= 512) return Array.from(pairs);
      return;
    }
    case 'world.terrain.flood': {
      const board=v[term+'#surface'];
      const [x,y]=v[term+'#source'],material=board[y]?.[x];
      if(material==null)return;
      const stack=[[x,y]],seen=new Set(),region=[];
      while(stack.length){
        const [u,w]=stack.pop(),id=u+','+w;
        if(board[w]?.[u]!==material||seen.has(id))continue;
        seen.add(id);
        region.push([u,w]);
        for(const [a,b]of adjacent)stack.push([u+a,w+b]);
      }
      return points(region);
    }
    case 'reasoning.planning.strips': {
      // Local bit masks, no atlas state or call to its search kernel.
      const read=key=>v[term+'#'+key];
      const lists=[read('preconditions'),read('additions'),read('removals')];
      const symbols=Array.from(new Set([...read('initial'),...lists.flat(2),...read('goal')]));
      if(symbols.length>12||lists[0].length>18||lists.some(l=>l.length!==lists[0].length))return;
      const mask=xs=>xs.reduce((n,x)=>n|(1<<symbols.indexOf(x)),0);
      const [need,gain,loss]=lists.map(l=>l.map(mask));
      const goal=mask(read('goal')),start=mask(read('initial'));
      const queue=[start],path=new Map([[start,[]]]);
      for(let k=0;k<queue.length;k++){
        const state=queue[k];
        if((goal&state)===goal)return path.get(state);
        for(let j=0;j<need.length;j++)if((need[j]&state)===need[j]){
          const next=(state&~loss[j])|gain[j];
          if(!path.has(next)){
            path.set(next,[...path.get(state),j]);
            queue.push(next);
          }
        }
      }
      return;
    }
    case 'mobilization.continuity.obligations': {
      const current=v[term+'#active'],needs=v[term+'#requested'],revoked=v[term+'#revoked'];
      if(current.length!==needs.length||needs.length!==revoked.length)return;
      return revoked.map((step,i)=>step.filter(x=>{
        if(!needs.slice(0,i+1).some(a=>a.includes(x)))return false;
        for(let j=i;j>=0;j--){
          if(j<i&&revoked[j].includes(x))return false;
          if(current[j].includes(x))return true;
        }
        return false;
      }));
    }
    case 'world.terrain.bridge': {
      const board = v[term + '#surface'].map((row) => row.slice()),
        from = v[term + '#source'],
        to = v[term + '#target'];
      const mark = board[from[1]]?.[from[0]];
      if (mark == null || board.length * board[0].length > 400 || !connect(board, from, to, [mark])) return;
      const out = [];
      for (let i = 0; i < board.length; i++)
        for (let j = 0; j < board[0].length; j++) {
          if (board[i][j] !== mark || (from[0] === j && from[1] === i) || (to[0] === j && to[1] === i))
            continue;
          board[i][j] = null;
          if (!connect(board, from, to, [mark])) out.push([j, i]);
          board[i][j] = mark;
        }
      return points(out);
    }
    case 'reasoning.constraints.hitting': {
      const options=v[term+'#alternatives'],values=[...new Set(options.flat())];
      if(options.length>64||values.length>12)return;
      let best;
      // Branch on the least supplied outstanding question. Ties use
      // the input order of the symbols, not their numeric identities.
      const visited=new Set();
      function cover(chosen,outstanding){
        if(visited.has(chosen))return;
        visited.add(chosen);
        const result=values.filter((_,i)=>chosen&(1<<i));
        if(!outstanding.length){
          if(!best||result.length<best.result.length||result.length===best.result.length&&chosen<best.chosen)
            best={chosen,result};
          return;
        }
        if(best&&result.length>=best.result.length)return;
        const focus=outstanding.reduce((a,b)=>a.length<=b.length?a:b);
        for(const x of focus)cover(chosen|(1<<values.indexOf(x)),outstanding.filter(a=>!a.includes(x)));
      }
      cover(0,options);
      return best&&sorted(best.result);
    }
    case 'reasoning.planning.threats': {
      const a=v[term+'#produced'],p=v[term+'#consumed'],d=v[term+'#destroyed'];
      if(a.length!==p.length||p.length!==d.length||a.length>70)return;
      const result=[];
      for(const [i,needed]of p.entries())for(const x of needed){
        let j=i-1;
        while(j>=0&&!a[j].includes(x))j--;
        if(j<0)continue;
        for(let k=j+1;k<i;k++)if(d[k].includes(x)){
          if(result.length>=512)return;
          result.push([j,k,i,x]);
        }
      }
      return result;
    }
    case 'mobilization.continuity.temporal': {
      const p=name=>v[term+'#'+name];
      if(!p('applicable'))return 0;
      if(!p('known'))return -1;
      if(p('maintain'))return 1;
      return p('needAt')>p('now')?3:2;
    }
    case 'reasoning.constraints.matchingCosts': {
      const costs=v[term+'#costs'];
      if(costs.length>costs[0].length||costs[0].length>12)return;
      return assignment(costs,costs[0].length);
    }
    case 'reasoning.constraints.hall': {
      // Maximum matching, instead of considering every subset of jobs.
      const rows = v[term + '#domains'],
        matched = new Map();
      if (rows.length > 12 || rows.flat().length > 512) return;
      function add(i, seen) {
        for (const k of rows[i])
          if (!seen.has(k)) {
            seen.add(k);
            if (!matched.has(k) || add(matched.get(k), seen)) {
              matched.set(k, i);
              return true;
            }
          }
        return false;
      }
      rows.forEach((_, i) => add(i, new Set()));
      return rows.length - matched.size;
    }
    case 'reasoning.planning.linearize': {
      // Remove a possible last task and count prefixes recursively.
      const tasks = v[term + '#tasks'],
        edges = v[term + '#precedence'];
      if (tasks.length > 15 || edges.flat().some((x) => !tasks.includes(x))) return;
      const memo = new Map();
      function ways(left) {
        if (!left.length) return 1;
        const key = left.join();
        if (memo.has(key)) return memo.get(key);
        let sum = 0;
        for (const x of left)
          if (!edges.some(([a, b]) => a === x && left.includes(b)))
            sum += ways(left.filter((y) => x !== y));
        memo.set(key, sum);
        return sum;
      }
      return ways(tasks);
    }
    case 'reasoning.evidence.binary': {
      const successes=v[term+'#confirmations'],failures=v[term+'#refutations'],prior=v[term+'#strength'];
      if(prior>0)return (successes+prior)/((successes+prior)+(failures+prior));
      return;
    }
    case 'mobilization.attention.concentration': {
      const shares=v[term+'#shares'];
      if(shares.some(n=>n<0))return;
      const total=shares.reduce((a,b)=>a+b,0);
      if(!total)return;
      return 1/shares.reduce((sum,n)=>sum+(n/total)**2,0);
    }
    case 'reasoning.induction.threshold': {
      const values=v[term+'#values'],labels=v[term+'#labels'];
      let lo=-Infinity,hi=Infinity;
      if(values.length!==labels.length)return;
      for(let i=0;i<values.length;i++){
        if(labels[i])hi=Math.min(hi,values[i]);
        else lo=Math.max(lo,values[i]+1);
      }
      if(lo<=hi&&isFinite(lo)&&isFinite(hi))return [lo,hi];
      return;
    }
    case 'reasoning.induction.mode': {
      const keys = v[term + '#examples'],
        outcomes = v[term + '#outcomes'];
      if (keys.length !== outcomes.length) return;
      const rows = [];
      for (const x of new Set(keys)) {
        const ys = outcomes.filter((_, i) => keys[i] === x);
        const winners = Array.from(new Set(ys), (y) => [y, ys.filter((z) => z === y).length]).sort(
          (a, b) => b[1] - a[1]
        );
        const advantage = winners[0][1] - (winners[1]?.[1] ?? 0);
        if (advantage) rows.push([x, winners[0][0], advantage]);
      }
      if (rows.length <= 512) return rows;
      return;
    }
    case 'reasoning.navigation.demolish': {
      const grid=v[term+'#board'],a=v[term+'#origin'],b=v[term+'#target'];
      const h=grid.length,w=grid[0].length;
      if(w*h>1600||grid[a[1]]?.[a[0]]==null||grid[b[1]]?.[b[0]]==null)return;
      const start=w*a[1]+a[0],cost=new Int32Array(w*h).fill(w*h+1),queue=[start];
      cost[start]=Number(!!grid[a[1]][a[0]]);
      for(const i of queue){
        const x=i%w,y=Math.floor(i/w);
        for(const [u,j]of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
          if(grid[j]?.[u]==null)continue;
          const k=w*j+u,n=cost[i]+Number(!!grid[j][u]);
          if(n<cost[k]){cost[k]=n;queue.push(k)}
        }
      }
      return cost[w*b[1]+b[0]];
    }
    case 'world.shapes.joint':
      return separatingPoints(v[term+'#figure']);
    case 'world.network.component': {
      const arcs=v[term+'#links'],at=v[term+'#origin'];
      const close=(x,y)=>{
        const seen=new Set([at]);
        for(const i of seen)for(const edge of arcs)if(i===edge[x])seen.add(edge[y]);
        return seen;
      };
      const reverse=close(1,0);
      return sorted([...close(0,1)].filter(i=>reverse.has(i)));
    }
    case 'world.network.quotient': {
      const groups = v['world.network.quotient#classes'];
      const edges = v['world.network.quotient#links'].map(([i, j]) => [groups[i], groups[j]]);
      if (edges.some(([x, y]) => !(x >= 0 && y >= 0))) return;
      const bySource = Map.groupBy(edges, (e) => e[0]);
      return sorted([...bySource.keys()]).flatMap((x) =>
        sorted(bySource.get(x).map((e) => e[1])).flatMap((y) => (y === x ? [] : [[x, y]]))
      );
    }
    case 'reasoning.navigation.weighted': {
      const edges = v['reasoning.navigation.weighted#links'];
      if (edges.length > 420 || edges.some(([, , w]) => w < 0)) return;
      const distances = new Map([[v['reasoning.navigation.weighted#source'], 0]]);
      // Repeated relaxation is independent of the atlas priority order.
      for (let k = 0; k < edges.length; k++) {
        let improved = false;
        for (const [a, b, w] of edges) {
          const alt = distances.get(a) + w;
          if (alt < (distances.get(b) ?? Infinity)) {
            distances.set(b, alt);
            improved = true;
          }
        }
        if (!improved) break;
      }
      return distances.get(v['reasoning.navigation.weighted#destination']);
    }
    case 'world.flow.demand': {
      const stock = v['world.flow.demand#stock'],
        recipes = v['world.flow.demand#recipes'];
      if (stock.some((n) => n < 0)) return;
      const result = [];
      for (const need of recipes) {
        if (need.length !== stock.length || need.some((t) => t < 0) || !need.some(Boolean)) return;
        let capacity = Infinity;
        for (let i = 0; i < need.length; i++)
          if (need[i]) capacity = Math.min(capacity, Math.trunc(stock[i] / need[i]));
        result.push(capacity);
      }
      return result;
    }
    case 'reasoning.factor.join': {
      const [left, right] = v['reasoning.factor.join#keys'];
      const rows = v['reasoning.factor.join#first'],
        facts = v['reasoning.factor.join#second'];
      if (rows.some((row) => row[left] == null) || facts.some((row) => row[right] == null)) return;
      const grouped = Map.groupBy(facts, (t) => t[right]);
      const joined = [];
      for (const row of rows)
        for (const fact of grouped.get(row[left]) ?? []) {
          if (joined.length === 512 || row.length + fact.length > 513) return;
          joined.push(row.concat(fact.filter((_, i) => i !== right)));
        }
      return joined;
    }
    case 'appearance.holes':
      return interior(v['appearance.stroke']);
    case 'appearance.centres':
      return centers(v['appearance.ring']);
    case 'binding.unexplained': {
      const a = v['binding.intact'],
        b = v['binding.visible'],
        m = v['binding.coverage'];
      const includes = (row, t) => row.some(([x, y]) => x === t[0] && y === t[1]);
      return points([...a, ...b].filter((t) => !includes(m, t) && includes(a, t) !== includes(b, t)));
    }
    case 'binding.compatible': {
      const actual = v['binding.signs'],
        missing = v['binding.unknown'];
      return v['binding.roles'].flatMap((row, i) =>
        row.some((x, j) => x !== missing && actual[j] !== missing && x !== actual[j]) ? [] : [i]
      );
    }
    case 'destination.reached': {
      const a = v['team.projected'];
      return points(v['destination.sites']).flatMap(([x, y], i) =>
        a.some(([u, w]) => x === u && y === w) ? [i] : []
      );
    }
    case 'access.connected':
      return connect(v['access.field'], v['access.origin'], v['access.destination'], v['access.materials']);
    case 'inference.rejected': {
      const seen = v['inference.premises'],
        failed = v['inference.excluded'],
        rejected = [];
      for (const [x, ...others] of v['inference.implications']) {
        const missing = sorted(others.filter((y) => !seen.includes(y)));
        if (failed.includes(x) && missing.length === 1) rejected.push(missing[0]);
      }
      return sorted(rejected);
    }
    case 'access.defects': {
      const obligations = v['access.conditions'];
      const present = v['access.retained'].flatMap((i) => v['access.receivers'][i]);
      return [
        sorted(obligations.filter((i) => !present.includes(i))),
        sorted(present.filter((i) => !obligations.includes(i)))
      ];
    }
    case 'opportunity.permitted': {
      const budget = v['opportunity.available'] - v['opportunity.reserve'];
      return v['opportunity.costs'].flatMap((n, i) =>
        budget - n >= v['opportunity.fallback'][i] ? [i] : []
      );
    }
    case 'evidence.counterexample': {
      const actual = v['evidence.return'],
        used = v['evidence.measured'];
      return v['evidence.forecasts'].map((r) => r.findIndex((x, i) => used.includes(i) && x !== actual[i]));
    }
    case 'inquiry.worst': {
      const s = v['inquiry.remaining'];
      return v['inquiry.probes'].map((r) =>
        Math.max(0, ...s.map((x) => s.filter((y) => r[x] === r[y]).length))
      );
    }
    case 'coupling.missing': {
      const seen = v['coupling.trials'],
        left = v['coupling.part'];
      const keys = (rows) => new Set(rows.map((row) => row.join(',')));
      const project = (t) => keys(seen.map((r) => r.filter((_, j) => left.includes(j) === t)));
      return project(true).size * project(false).size - keys(seen).size;
    }
    case 'coupling.distinct': {
      const domain = v['coupling.domains'].map(sorted),
        chosen = [];
      // Follow alternating paths using an explicit stack, so the priority
      // order agrees with the control even when two assignments qualify.
      for (let start = 0; start < domain.length; start++) {
        const visited = new Set(),
          stack = [{ row: start, index: 0 }];
        let assigned = false;
        while (stack.length) {
          const top = stack.at(-1),
            option = domain[top.row][top.index++];
          if (option == null) {
            stack.pop();
            continue;
          }
          if (visited.has(option)) continue;
          visited.add(option);
          top.option = option;
          const previous = chosen.indexOf(option);
          if (previous < 0) {
            for (const step of stack) chosen[step.row] = step.option;
            assigned = true;
            break;
          }
          stack.push({ row: previous, index: 0 });
        }
        if (!assigned) return;
      }
      return chosen;
    }
    case 'revision.rebuild': {
      const same = v['revision.depends'].map((ids) =>
        ids.every((k) => v['revision.then'][k] === v['revision.now'][k])
      );
      return v['revision.proofs'].flatMap((ids, i) => (ids.length && !ids.some((j) => same[j]) ? [i] : []));
    }
    case 'attention.preferred': {
      const options = v['attention.reveals'],
        used = v['attention.installed'].flatMap((i) => options[i]);
      const needs = v['attention.needed'].filter((x) => !used.includes(x));
      let best = -1,
        gain = 0;
      options.forEach((r, i) => {
        const n = needs.filter((k) => r.includes(k)).length;
        if (n > gain) {
          best = i;
          gain = n;
        }
      });
      return best;
    }
    default:
      throw Error('Direct comparator lacks a calculation for ' + term);
  }
}

function walk(v) {
  const edges = calculate('world.network.quotient', {
    'world.network.quotient#links': v['cell.links'],
    'world.network.quotient#classes': v['cell.bank']
  });
  if (!edges || edges.some(([, j]) => !(v['bank.toll'][j] >= 0))) return {};
  const carry = calculate('reasoning.navigation.weighted', {
    'reasoning.navigation.weighted#links': edges.map(([i, j]) => [i, j, v['bank.toll'][j]]),
    'reasoning.navigation.weighted#source': v['bank.origin'],
    'reasoning.navigation.weighted#destination': v['bank.destination']
  });
  if (!Number.isSafeInteger(carry) || carry <= 0) return { carry };
  return {
    carry,
    value: calculate('world.flow.demand', {
      'world.flow.demand#stock': v['supply.stock'],
      'world.flow.demand#recipes': [[carry]]
    })
  };
}
function allocation(v) {
  const carry = calculate('reasoning.factor.join', {
    'reasoning.factor.join#first': v['skill.projections'],
    'reasoning.factor.join#second': v['skill.holders'],
    'reasoning.factor.join#keys': v['skill.key']
  });
  if (!carry) return {};
  const indices = Array.from(v['team.priority'].keys());
  const domain = v['team.jobs'].map((job) => {
    const people = new Set(carry.filter((t) => t[1] === job).map((t) => t[2]));
    return indices.filter((i) => people.has(v['team.priority'][i]));
  });
  return { carry, value: calculate('coupling.distinct', { 'coupling.domains': domain }) };
}
export function directAccount({ limit }) {
  const cost = { branches: 0, applications: 0, considered: 0, questions: 0, actions: 0 },
    records = [];
  function ask(term, values, source) {
    cost.questions++;
    const width =
      term === 'revision.rebuild' ? 2 : term === 'walk.batches' ? 5 : term === 'team.allocation' ? 3 : 1;
    const branches = cost.branches + width <= limit ? width : 0;
    cost.branches += branches;
    cost.applications += branches;
    const { value, carry } = !branches
      ? {}
      : term === 'walk.batches'
        ? walk(values)
        : term === 'team.allocation'
          ? allocation(values)
          : { value: calculate(term, values) };
    const status = !branches ? 'budget' : value === undefined ? 'inapplicable' : 'found';
    const result = { term, value, status, ...(carry !== undefined && { carry }) };
    records.push({ source, ...result, used: [], branches, premises: Object.keys(values) });
    return result;
  }
  function lookup(effect,roles) {
    if(effect==='articulations:cells'&&roles.length===1&&roles[0]==='figure:cells'){
      const output='world.shapes.joint';
      return {output,inputs:[output+'#figure']};
    }
    if(effect==='wallsToOpen:n'&&roles.join()==='board:grid,origin:p,target:p'){
      const output='reasoning.navigation.demolish';
      return {output,inputs:['board','origin','target'].map(k=>output+'#'+k)};
    }
    if(effect==='minimumShortage:n'&&roles.length===1&&roles[0]==='domains:sets'){
      const output='reasoning.constraints.hall';
      return {output,inputs:[output+'#domains']};
    }
    if(effect==='reversible:set'&&roles.length===2&&roles[0]==='links:edges'&&roles[1]==='origin:n'){
      const output='world.network.component';
      return {output,inputs:[output+'#links',output+'#origin']};
    }
    if(effect==='posteriorMean:r'&&roles.join()==='confirmations:n,refutations:n,strength:r'){
      const output='reasoning.evidence.binary';
      return {output,inputs:['confirmations','refutations','strength'].map(k=>output+'#'+k)};
    }
    if(effect==='effectiveChannels:r'&&roles.join()==='shares:line'){
      const output='mobilization.attention.concentration';
      return {output,inputs:[output+'#shares']};
    }
    if(effect==='admissibleThreshold:i'&&roles.join()==='values:seq,labels:bits'){
      const output='reasoning.induction.threshold';
      return {output,inputs:[output+'#values',output+'#labels']};
    }
    if(effect==='majorityTable:rows'&&roles.length===2&&roles[0]==='examples:seq'&&roles[1]==='outcomes:seq'){
      const output='reasoning.induction.mode';
      return {output,inputs:[output+'#examples',output+'#outcomes']};
    }
    if(effect==='blindSpots:edges'&&roles.length===2&&roles[0]==='cases:sets'&&roles[1]==='interpretations:sets'){
      const output='mobilization.relevance.ambiguity';
      return {output,inputs:[output+'#cases',output+'#interpretations']};
    }
    if(effect==='minimumCost:r'&&roles.length===1&&roles[0]==='costs:matrix'){
      const output='reasoning.constraints.matchingCosts';
      return {output,inputs:[output+'#costs']};
    }
  }
  return { ask, records, cost, lookup };
}
