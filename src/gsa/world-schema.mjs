// Domain vocabulary, installed before the first observation. Roles are contextual,
// not immutable classes of pixels. A complete match still only licenses a question.
export const parents = Object.freeze({
  component: 'entity',
  population: 'entity',
  station: 'entity',
  site: 'entity',
  display: 'entity',
  equalCount: 'correspondence',
  translation: 'correspondence',
  twin: 'correspondence',
  enclosure: 'inclusion',
  contrast: 'distinction',
  stationTarget: 'dependence',
  stationDisplay: 'dependence',
  responseTo: 'dependence',
  marginalQuota: 'dependence',
  jointProgress: 'dependence',
  collectiveContact: 'dependence',
  materialTransfer: 'dependence',
  enablesResponse: 'dependence',
  correspondence: 'relation',
  inclusion: 'relation',
  distinction: 'relation',
  dependence: 'relation',
  counterpart: 'role',
  member: 'role',
  marker: 'role',
  container: 'role',
  exception: 'role',
  instrument: 'role',
  indicator: 'role',
  destination: 'role',
  participant: 'role',
  relation: 'concept',
  entity: 'concept',
  role: 'concept',
  event: 'concept',
  outcome: 'concept',
  intervention: 'event',
  activation: 'event',
  occupancy: 'event',
  transformation: 'event',
  satisfaction: 'outcome',
});
export function isA(type, ancestor) {
  for (let t = type; t; t = parents[t]) if (t === ancestor) return true;
  return false;
}
// One link may participate in several models. The right-hand side is never
// asserted as a percept. "alternative" is retained even after a single success.
export const schemas = Object.freeze({
  collectiveContact: {
    from: 'population',
    to: 'site',
    roles: ['participant', 'destination'],
    expects: 'occupancy',
    alternative: 'contact is transient or the surface is decorative',
    missing: 'retention',
  },
  jointProgress: {
    from: 'intervention',
    to: 'population',
    roles: ['instrument', 'participant'],
    expects: 'activation',
    alternative: 'only the selected member advances or conflicts spare earlier work',
    missing: 'simultaneous response',
  },
  marginalQuota: {
    from: 'population',
    to: 'display',
    roles: ['participant', 'indicator'],
    expects: 'satisfaction',
    alternative: 'a local mark affects only its own cell or the margins are unrelated',
    missing: 'footprint',
  },
  materialTransfer: {
    from: 'site',
    to: 'site',
    roles: ['participant', 'destination'],
    expects: 'transformation',
    alternative: 'an independent change, a cancelled mark or a different recipient',
    missing: 'redistribution after the selected operation',
  },
  enablesResponse: {
    from: 'intervention',
    to: 'intervention',
    roles: ['instrument', 'participant'],
    expects: 'transformation',
    alternative: 'independent writes or elapsed time',
    missing: 'omission contrast',
  },
  responseTo: {
    from: 'intervention',
    to: 'display',
    roles: ['instrument', 'indicator'],
    expects: 'transformation',
    alternative: 'unchanged or unrelated display',
    missing: 'effect',
  },
  equalCount: {
    from: 'population',
    to: 'population',
    roles: ['participant', 'destination'],
    expects: 'occupancy',
    alternative: 'independent sets',
    missing: 'assignment',
  },
  translation: {
    from: 'component',
    to: 'component',
    roles: ['participant', 'counterpart'],
    expects: 'activation',
    alternative: 'repeated decoration',
  },
  twin: {
    from: 'component',
    to: 'component',
    roles: ['member', 'counterpart'],
    expects: 'activation',
    alternative: 'independent copies',
  },
  enclosure: {
    from: 'component',
    to: 'component',
    roles: ['marker', 'container'],
    expects: 'transformation',
    alternative: 'static border',
  },
  contrast: {
    from: 'component',
    to: 'population',
    roles: ['exception', 'member'],
    expects: 'transformation',
    alternative: 'unrelated color',
  },
  stationTarget: {
    from: 'station',
    to: 'site',
    roles: ['instrument', 'destination'],
    expects: 'satisfaction',
    alternative: 'optional waypoint',
    missing: 'mediator',
  },
  stationDisplay: {
    from: 'station',
    to: 'display',
    roles: ['instrument', 'indicator'],
    expects: 'transformation',
    alternative: 'independent display',
  },
});
for (const s of Object.values(schemas)) {
  Object.freeze(s.roles);
  Object.freeze(s);
}
export class WorldGraph {
  constructor(frame, tick, ontology) {
    this.ontology = ontology;
    this.frame = frame;
    this.tick = tick;
    this.nodes = new Map();
    this.edges = [];
    this.index = new Map();
    this.models = [];
  }
  node(id, type, properties = {}) {
    if (!(this.ontology?.isA ?? isA)(type, 'concept') || this.nodes.has(id))
      throw Error('Invalid world node ' + id);
    this.nodes.set(id, { type, properties });
    return id;
  }
  link(subject, relation, object, source = 'observation') {
    if (!this.nodes.has(subject) || !this.nodes.has(object)) throw Error('Dangling relation');
    const edge = { subject, relation, object, source };
    this.edges.push(edge);
    if (!this.index.has(subject)) this.index.set(subject, []);
    this.index.get(subject).push(edge);
    return edge;
  }
  echo(edge, proof = [], missing) {
    const s = (this.ontology?.data.schemas ?? schemas)[edge.relation];
    if (!s) return;
    const match = this.ontology?.match(
      edge.relation,
      [edge.subject, edge.object].map((id) => ({ id, type: this.nodes.get(id).type })),
      [],
      missing,
    );
    if (
      !match &&
      (!isA(this.nodes.get(edge.subject).type, s.from) || !isA(this.nodes.get(edge.object).type, s.to))
    )
      throw Error('Bad role domains');
    const hypothesis = {
      schema: edge.relation,
      bindings: match?.bindings ?? { [s.roles[0]]: edge.subject, [s.roles[1]]: edge.object },
      expects: s.expects,
      alternative: s.alternative,
      missing: match ? match.missing[0] : (missing ?? s.missing),
      evidence: [edge, ...proof],
      tick: this.tick,
      frame: this.frame,
      status: 'open',
    };
    // Reify an expected event separately from the observed relation.
    const event = this.node('expected/' + this.models.length, s.expects, { hypothesis });
    for (const [role, id] of Object.entries(hypothesis.bindings)) this.link(event, role, id, 'expectation');
    hypothesis.event = event;
    this.models.push(hypothesis);
    return hypothesis;
  }
}
