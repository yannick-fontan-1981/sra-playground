// A child inherits contracts, never individual bindings, past commands or
// success. A frame may realize several incomparable types simultaneously.
// The names below refer to models of the world, not to the shapes of JS data.
const specifications = [
  ['archetype', '', 'Forme générale', ''],
  ['world', 'archetype', 'Monde observable', ''],
  ['space', 'world', 'Espace', 'reference'],
  ['places', 'space', 'Lieux distincts', 'sites'],
  ['graph', 'places', 'Réseau de lieux', 'adjacency'],
  ['plane', 'space', 'Géométrie plane', 'coordinates'],
  ['free', 'plane', 'Géométrie libre', 'unconstrainedPosition'],
  ['grid', 'places plane', 'Grille régulière', 'lattice'],
  ['orthogonal', 'grid graph', 'Grille à voisinage axial', 'axial'],
  ['dynamics', 'world', 'Transformation', ''],
  ['transition', 'dynamics', 'Système à états', 'state event'],
  ['finite', 'transition', 'Machine à états finis', 'finiteStates'],
  ['guarded', 'finite', 'Transition conditionnelle', 'trigger'],
  ['gatedGrid', 'orthogonal guarded', 'Grille à accès conditionnels', 'receivers'],
  ['feedback', 'transition', 'Réponse à une commande', 'control'],
  ['coupled', 'feedback', 'Commande à effets partagés', 'participants'],
  ['moving', 'dynamics', 'Déplacement', ''],
  ['contact', 'dynamics', 'Interaction de contact', ''],
  ['surroundings', 'world', 'Milieu et support', ''],
  ['physical', 'world', 'Grandeurs et conservation', ''],
  ['quantity', 'physical', 'Quantité et échange', ''],
  ['time', 'world', 'Temps et ordre', ''],
  ['history', 'time', 'Mémoire d’événements', ''],
  ['appearance', 'world', 'Apparence et observation', ''],
  ['pattern', 'appearance', 'Structure et régularité', ''],
  ['symmetry', 'world', 'Invariance et transformation', ''],
  ['uncertainty', 'world', 'Aléa et dépendance', ''],
  ['objective', 'world', 'Condition de satisfaction', ''],
  ['occupancy', 'objective places', 'Occupation d’une destination', 'participants destination'],
  ['access', 'objective graph', 'Possibilité d’accès', 'destination'],
  ['reasoning', 'archetype', 'Raisonnement', ''],
  ['infer', 'reasoning', 'Inférence', ''],
  ['deduce', 'infer', 'Conséquence logique', ''],
  ['fit', 'infer', 'Explication et induction', ''],
  ['evidence', 'infer', 'Portée des preuves', ''],
  ['causal', 'evidence', 'Intervention et contrefactuel', ''],
  ['constraints', 'deduce', 'Satisfaction conjointe', ''],
  ['construct', 'reasoning', 'Construction d’un moyen', ''],
  ['search', 'construct', 'Recherche et comparaison', ''],
  ['project', 'reasoning', 'Projection conditionnelle', ''],
  ['critique', 'reasoning', 'Examen d’une méthode', ''],
  ['revision', 'critique evidence', 'Révision des appuis', ''],
  ['mobilization', 'archetype', 'Mobilisation', ''],
  ['ask', 'mobilization', 'Appel de connaissance', ''],
  ['investigate', 'ask', 'Choix d’une expérience', ''],
  ['arbitrate', 'mobilization', 'Arbitrage', ''],
  ['protect', 'arbitrate', 'Autorisation et préservation', ''],
  ['manage', 'mobilization', 'Suivi d’un engagement', ''],
  ['reconsider', 'manage ask', 'Reconsidération', '']
];
const marks = {
  reference: 'repère commun des positions',
  sites: 'sites distincts identifiables',
  adjacency: 'relation locale entre les lieux',
  coordinates: 'coordonnées dans un même plan',
  unconstrainedPosition: 'positions admises indépendamment de centres de cases',
  lattice: 'pas stable des centres et phase cohérente',
  axial: 'voisinage horizontal et vertical',
  state: 'variables d’état comparables',
  event: 'événement ou commande observable',
  finiteStates: 'états candidats en nombre fini',
  trigger: 'condition de changement identifiable',
  receivers: 'accès sensibles à cette condition',
  control: 'commande pouvant affecter un participant',
  participants: 'participants identifiables',
  destination: 'destination présumée et localisable'
};

const topics = {
  world: {
    chance: 'uncertainty',
    concurrency: 'dynamics time',
    contact: 'contact',
    containers: 'physical',
    control: 'feedback',
    coupling: 'dynamics',
    flow: 'quantity',
    geometry: 'space',
    goal: 'objective',
    histories: 'history',
    light: 'appearance',
    motion: 'moving',
    network: 'graph',
    pattern: 'pattern',
    rewrite: 'dynamics',
    shapes: 'space pattern',
    stock: 'quantity',
    symmetry: 'symmetry',
    terrain: 'surroundings',
    time: 'time'
  },
  reasoning: {
    abduction: 'fit',
    analogy: 'infer',
    constraints: 'constraints',
    deduction: 'deduce',
    evidence: 'evidence',
    experiment: 'causal',
    factor: 'construct',
    induction: 'fit',
    learning: 'fit',
    navigation: 'search',
    optimize: 'search',
    planning: 'construct',
    projection: 'project',
    reflection: 'critique',
    revision: 'revision'
  },
  mobilization: {
    attention: 'ask',
    continuity: 'manage',
    deadlines: 'arbitrate',
    economy: 'arbitrate',
    inquiry: 'investigate',
    oversight: 'reconsider',
    protection: 'protect',
    relevance: 'ask arbitrate',
    surprise: 'reconsider',
    transfer: 'manage'
  }
};
// Only specializations genuinely requiring a stronger representation belong
// here. Equal array shapes do not license inherited geometric assumptions.
const extra = {
  'world.goal.occupy': 'occupancy',
  'world.goal.binding': 'occupancy',
  'world.goal.links': 'access orthogonal',
  'world.control.shield': 'contact places',
  'world.control.followers': 'coupled plane',
  'world.rewrite.automaton': 'finite',
  'world.rewrite.life': 'grid',
  'world.rewrite.parity': 'grid',
  'world.rewrite.paintFill': 'orthogonal',
  'world.rewrite.propagate': 'orthogonal',
  'world.motion.drift': 'plane',
  'world.motion.acceleration': 'plane',
  'world.motion.sweep': 'grid',
  'world.motion.meeting': 'plane',
  'world.motion.trace': 'plane',
  'world.motion.portal': 'places',
  'world.motion.slide': 'places',
  'world.motion.distance': 'orthogonal',
  'world.motion.approach': 'free',
  'world.motion.deflection': 'free',
  'world.geometry.area': 'plane',
  'world.geometry.between': 'plane',
  'world.geometry.wrap': 'grid',
  'world.geometry.ray': 'plane',
  'world.geometry.alternation': 'grid',
  'world.geometry.distance': 'free',
  'world.geometry.inside': 'free',
  'world.geometry.cross': 'free',
  'world.geometry.lattice': 'grid',
  'world.geometry.primitiveCell': 'grid',
  'world.terrain.flood': 'orthogonal',
  'world.terrain.downhill': 'orthogonal',
  'world.terrain.fringe': 'orthogonal',
  'world.terrain.diagonal': 'grid',
  'world.terrain.drop': 'grid',
  'world.terrain.gravity': 'grid',
  'world.terrain.portal': 'grid',
  'world.light.cast': 'grid',
  'world.light.periscope': 'grid',
  'world.shapes.hull': 'plane',
  'world.shapes.centroid': 'plane',
  'world.shapes.thickness': 'orthogonal',
  'world.containers.accessible': 'places',
  'world.coupling.sync': 'coupled',
  'reasoning.planning.andOr': 'deduce',
  'reasoning.planning.blind': 'search project',
  'reasoning.projection.counterfactual': 'causal',
  'reasoning.projection.actionTree': 'critique',
  'reasoning.reflection.sound': 'deduce',
  'reasoning.induction.dependency': 'constraints',
  'mobilization.inquiry.offer': 'protect',
  'mobilization.relevance.rights': 'protect',
  'mobilization.continuity.hold': 'arbitrate',
  'mobilization.oversight.survive': 'protect'
};

const words = (s) => (s ? s.split(' ') : []);
const states = ['observed', 'assumed', 'opposed'];
const unique = (a) => [...new Set(a)];
export function hierarchy(forms) {
  const nodes = new Map(),
    groups = new Map(),
    closure = new Map();
  function insert(id, parents, name, requires = [], abstract = true) {
    if (nodes.has(id) || !id || requires.some((k) => !Object.hasOwn(marks, k)))
      throw Error('Invalid parent ' + id);
    nodes.set(
      id,
      Object.freeze({
        id,
        name,
        abstract,
        parents: Object.freeze(unique(parents)),
        requires: Object.freeze(unique(requires))
      })
    );
  }
  for (const [id, p, name, requires] of specifications) insert(id, words(p), name, words(requires));
  for (const [family, chapters] of Object.entries(topics))
    for (const [name, p] of Object.entries(chapters)) {
      const id = family + '.' + name;
      const f = forms.find((x) => x.family === family && x.topic === name);
      if (!f) throw Error('Missing chapter ' + id);
      insert(id, words(p), f.title);
    }
  for (const f of forms)
    insert(f.id, [f.family + '.' + f.topic, ...words(extra[f.id])], f.question, [], false);
  for (const id of Object.keys(extra)) if (!nodes.has(id)) throw Error('Unknown specialization ' + id);
  function ancestors(id, path = new Set()) {
    if (closure.has(id)) return closure.get(id);
    const n = nodes.get(id);
    if (!n || path.has(id)) throw Error('Missing parent or inheritance cycle ' + id);
    const next = new Set(path).add(id);
    const lineage = Object.freeze(unique([id, ...n.parents.flatMap((k) => ancestors(k, next))]));
    closure.set(id, lineage);
    return lineage;
  }
  const isA = (id, parent) => ancestors(id).includes(parent);
  for (const id of nodes.keys()) {
    const all = ancestors(id);
    if (!all.includes('archetype')) throw Error('Unrooted class ' + id);
    groups.set(id, []);
  }
  for (const f of forms) {
    for (const k of ancestors(f.id)) groups.get(k).push(f.id);
    if (
      !isA(f.id, f.family) ||
      ['world', 'reasoning', 'mobilization'].filter((k) => isA(f.id, k)).length !== 1
    )
      throw Error('Cross-family inheritance ' + f.id);
  }
  for (const ids of groups.values()) Object.freeze(ids);
  // Only contract structure is shared. A support, opposition or withdrawal
  // belongs to the observation, never to the reusable class description.
  const descriptions = new Map();
  function describe(id) {
    if (descriptions.has(id)) return descriptions.get(id);
    const lineage = ancestors(id);
    const obligations = unique(lineage.flatMap((k) => nodes.get(k).requires));
    const description = Object.freeze({
      ...nodes.get(id),
      lineage,
      requires: Object.freeze(
        obligations.map((key) =>
          Object.freeze({
            key,
            meaning: marks[key],
            inheritedFrom: Object.freeze(lineage.filter((k) => nodes.get(k).requires.includes(key)))
          })
        )
      )
    });
    descriptions.set(id, description);
    return description;
  }
  function assess(id, evidence, withdraw = []) {
    const d = describe(id),
      removed = d.lineage.find((x) => withdraw.includes(x));
    const support = [],
      missing = [],
      opposed = [];
    for (const { key } of d.requires) {
      const row = evidence[key];
      if (row === undefined) {
        missing.push(key);
        continue;
      }
      if (!states.includes(row.status) || typeof row.because !== 'string' || !row.because.trim())
        throw Error('Unjustified model premise ' + key);
      if (row.status === 'opposed') opposed.push(key);
      support.push({ key, status: row.status, because: row.because });
    }
    const status = removed
      ? 'withdrawn'
      : opposed.length
        ? 'incompatible'
        : missing.length
          ? 'unknown'
          : support.some((s) => s.status === 'assumed')
            ? 'hypothesis'
            : 'supported';
    return { id, status, missing, opposed, removed, support };
  }
  function members(id) {
    if (!nodes.has(id)) throw Error('Unknown class ' + id);
    return groups.get(id);
  }
  return Object.freeze({
    describe,
    assess,
    members,
    isA,
    classes: Object.freeze([...nodes.values()].filter((x) => x.abstract))
  });
}
