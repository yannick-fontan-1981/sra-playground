// Independent public-history search. No game, renderer or policy imports.
import { createHash } from 'node:crypto';

const click = (x, y) => Object.freeze({ id: 6, data: Object.freeze({ x, y }) });

// The caller must certify that all 4096 clicks are covered by these classes.
export const clicks = Object.freeze({
  L: click(16, 30), R: click(46, 30), C: click(31, 30),
  a: click(8, 55), b: click(24, 55), c: click(40, 55), d: click(56, 55),
  miss: click(0, 0),
});

// initial and move return immutable-by-contract opaque states. Only project
// is allowed to inspect them. It must return the actual JSON wire packet.
export function prove({ worlds, initial, move, project, cap = 6, limit = 12000 }) {
  if (!Array.isArray(worlds) || !worlds.length) throw Error('Empty domain');
  if (!Number.isSafeInteger(cap) || cap < 0 || cap > 6) throw Error('Invalid horizon');
  if (!Number.isSafeInteger(limit) || limit < 1) throw Error('Invalid node limit');
  const tree = [];
  let edges = 0;

  // AND across all observable outcomes, including losses and timeouts.
  // A fresh map per action *at this prefix* keeps distinct paths separate.
  // Equality uses every byte. The digest is only for the returned certificate.
  function outcomes(states, history, prefix) {
    const groups = new Map();
    for (const state of states) {
      const packet = project(state);
      const bytes = JSON.stringify(packet);
      if (!groups.has(bytes)) {
        if (packet.state === 'NOT_FINISHED') {
          if (JSON.stringify(packet.availableActionIds) !== '[6]') {
            throw Error('Uncovered command alphabet');
          }
        } else if (!history.length || !['WIN', 'GAME_OVER'].includes(packet.state)) {
          throw Error('Unexpected terminal or initial state');
        }
        groups.set(bytes, { status: packet.state, members: [] });
      }
      groups.get(bytes).members.push(state);
    }
    let guaranteed = true;
    for (const [bytes, { status, members }] of groups) {
      if (status === 'GAME_OVER') guaranteed = false;
      if (status !== 'NOT_FINISHED') continue;
      const digest = createHash('sha256').update(bytes).digest('hex');
      const won = choices(members, history, [...prefix, digest]);
      if (!won) guaranteed = false; // Still visit every sibling.
    }
    return guaranteed;
  }

  // OR across all representatives. One node per nonterminal public history,
  // including exhausted ones. One edge per attempted representative per node,
  // regardless of the number of worlds or distinct returns.
  function choices(members, history, packets) {
    if (tree.length >= limit) throw Error('Public-history node limit exceeded');
    const winning = [];
    tree.push({ history, packets, size: members.length, winning });
    if (history.length === cap) return false;
    for (const [name, action] of Object.entries(clicks)) {
      edges++;
      const children = members.map(state => move(state, action));
      if (outcomes(children, [...history, name], packets)) winning.push(name);
    }
    return winning.length > 0;
  }

  const guaranteed = outcomes(worlds.map(world => initial(world)), [], []);
  const roots = tree.filter(node => node.history.length === 0);
  return { guaranteed, nodes: tree.length, edges, roots, tree };
}
