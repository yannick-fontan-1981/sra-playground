import assert from 'node:assert/strict';

// Each bit denotes a different observation history. Atom labels and context
// labels stay fixed across graphs. Changing an edge cannot rename its producer.
const histories = 32;
const relationships = [
  {name: 'joint', table: 0xc0},
  {name: 'alternative', table: 0xfc},
  {name: 'exclusive', table: 0x3c},
  {name: 'inhibition', table: 0x30},
  {name: 'ordered', table: 0x80},
  {name: 'conditional-source', table: 0xe4},
  {name: 'portable-after-check', table: 0xec},
  {name: 'maintained-until-return', table: 0xe0},
];
const topologies = {
  chain: [[0,1],[8,2],[9,3],[10,4],[11,5],[12,6],[13,7]],
  parallel: [[0,1],[2,3],[4,5],[6,7],[8,9],[10,11],[12,13]],
};
const nodes = topologies.chain.length;
const combinations = relationships.length ** nodes;
const atoms = ['contact', 'optical-role', 'armed', 'hold', 'clearance', 'resource', 'receiver', 'recovery'];
const contexts = ['scope', 'order', 'owner', 'expiry', 'handoff', 'retention', 'revision'];
const mask = (channel) => {
  let value = 0;
  for (let history = 0; history < histories; history++) {
    let mixed = Math.imul(history + 1, 0x9e3779b1) ^ Math.imul(channel + 1, 0x85ebca6b);
    mixed ^= mixed >>> 15;
    mixed = Math.imul(mixed, 0x2c1b3c6d);
    value |= (mixed >>> 31) << history;
  }
  return value;
};

// Packed evaluation shares only predicate semantics with the scalar oracle.
function compose(law, left, right, context) {
  switch (law) {
    case 0: return left & right;
    case 1: return left | right;
    case 2: return left ^ right;
    case 3: return left & ~right;
    case 4: return left & right & context;
    case 5: return (left & context) | (right & ~context);
    case 6: return right | (left & context);
    case 7: return left & (right | context);
    default: throw new Error('Unknown relationship');
  }
}

function countBits(value) {
  value -= (value >>> 1) & 0x55555555;
  value = (value & 0x33333333) + ((value >>> 2) & 0x33333333);
  return Math.imul((value + (value >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24;
}

function independentCheck(links, code, valves, packed, history, changed) {
  let factWord = 0;
  for (let i = 0; i < atoms.length; i++) factWord |= ((packed[i] >>> history) & 1) << i;
  for (const [i, [left, right]] of links.entries()) {
    const context = i === changed ? 0 : (valves[i] >>> history) & 1;
    const triple = ((factWord >>> left) & 1) * 4 + ((factWord >>> right) & 1) * 2 + context;
    const relation = relationships[code & 7];
    factWord |= ((relation.table >>> triple) & 1) << (atoms.length + i);
    code >>>= 3;
  }
  return factWord;
}

function run(links, limit) {
  const valves = contexts.map((_, index) => mask(atoms.length + index));
  const facts = new Int32Array(atoms.length + nodes);
  const revised = facts.slice();
  for (let i=0;i<atoms.length;i++) facts[i] = revised[i] = mask(i);
  const forecastPatterns = new Set();
  const result = {graphs:0, historyEvaluations:0, oracleTraces:0, changesDecision:0, localsOnly:0,
    lostAuthorizations:0, gainedAuthorizations:0, alwaysAllowed:0, alwaysWithheld:0, needsObservation:0};
  for (let graph = 0; graph < limit; graph++) {
    let remaining = graph;
    const changed = (graph ^ (graph >>> 6)) % nodes;
    const history = (graph ^ (graph >>> 3) ^ (graph >>> 13)) & (histories - 1);
    let changedLocally = false;
    for (let i = 0; i < nodes; i++) {
      const [left, right] = links[i];
      const output = atoms.length + i;
      const law = remaining & 7;
      facts[output] = compose(law, facts[left], facts[right], valves[i]);
      revised[output] = compose(law, revised[left], revised[right], i === changed ? 0 : valves[i]);
      changedLocally ||= facts[output] !== revised[output];
      remaining >>>= 3;
    }
    const root = facts.at(-1), after = revised.at(-1);
    const check = (challenge) => {
      const scalar = independentCheck(links,graph,valves,facts,challenge,-1);
      const intervened = independentCheck(links,graph,valves,revised,challenge,changed);
      for (let i = atoms.length; i < facts.length; i++) {
        assert.equal((facts[i] >>> challenge) & 1,(scalar >>> i) & 1, 'original proof');
        assert.equal((revised[i] >>> challenge) & 1,(intervened >>> i) & 1, 'proof after context withdrawal');
      }
      result.oracleTraces += 2;
    };
    check(history);
    if ((graph & 4095) === 0) for (let extra=0;extra<histories;extra++) if (extra !== history) check(extra);
    forecastPatterns.add(root);
    result.graphs++;
    result.historyEvaluations += 2 * histories;
    result.changesDecision += Number(root !== after);
    result.localsOnly += Number(root === after && changedLocally);
    result.lostAuthorizations += countBits(root & ~after);
    result.gainedAuthorizations += countBits(after & ~root);
    if (root === -1) result.alwaysAllowed++;
    else if (!root) result.alwaysWithheld++;
    else result.needsObservation++;
  }
  return {...result, distinctRootPredictions: forecastPatterns.size};
}

const limit = Number(process.argv[2] ?? combinations);
assert.ok(Number.isSafeInteger(limit) && limit > 0 && limit <= combinations);
assert.equal(new Set(relationships.map(relation => relation.table)).size, relationships.length);
for (const [law] of relationships.entries()) for (let triple=0;triple<8;triple++) {
  const left=(triple>>>2)&1, right=(triple>>>1)&1, context=triple&1;
  assert.equal(compose(law,left,right,context)&1,(relationships[law].table>>>triple)&1);
}
const measured = Object.fromEntries(Object.entries(topologies).map(([name, links]) => [name,run(links,limit)]));
console.log(JSON.stringify({atoms, contexts, histories, operators:relationships.map(relation=>relation.name), computed:measured}));
