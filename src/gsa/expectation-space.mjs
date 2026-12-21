// Positions, adjacency, alignment, repeated intervals and changes are all measured in the public image.
import { observedCommandKey as key } from '../sic/observed-command-frontier.ts';
const click = ([x, y]) => ({ action_ref: 'ACTION6', data: { x, y } });
const at = (rows, [x, y]) => rows[y]?.[x];
const token = (x, y) => x + ',' + y;
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
function describe(e) {
  const [x, y, r, b] = e.bbox;
  const center = [Math.floor((x + r) / 2), Math.floor((y + b) / 2)];
  const point = e.mask.some(([i, j]) => i + x === center[0] && j + y === center[1])
    ? center
    : [x + e.mask[0][0], y + e.mask[0][1]];
  return {
    // Bounding boxes of disjoint masks can share their upper-left corner.
    // A foreground pixel belongs to one connected component in this frame.
    id: 'obj/' + token(x + e.mask[0][0], y + e.mask[0][1]),
    point,
    x,
    y,
    r,
    b,
    shape: JSON.stringify(e.mask),
    ink: String(e.palette_value),
    area: e.area,
  };
}
function patch(rows, x, y) {
  return rows.slice(y, y + 2).map((row) => row.slice(x, x + 2));
}
function gap(group, axis) {
  const other = axis ? 0 : 1;
  const items = group.toSorted((a, b) => a.point[axis] - b.point[axis]);
  if (items.length < 4 || !items.every((o) => o.point[other] === items[0].point[other])) return;
  const spans = items.slice(1).map((o, i) => o.point[axis] - items[i].point[axis]);
  const d = Math.min(...spans);
  if (!d || spans.filter((n) => n !== d).length !== 1 || !spans.includes(2 * d)) return;
  const g = [...items[spans.indexOf(2 * d)].point];
  g[axis] += d;
  return g;
}
export function observeSpace(b, p, prev, run, terms, bind, add) {
  const { rows, o } = b;
  const clickAllowed = o.available_action_refs.includes('ACTION6');
  const parts = o.entities
    .filter((e) => e.mask.length && e.area <= Math.min(256, (rows.length * rows[0].length) / 3))
    .slice(0, 10)
    .map(describe);
  const command = key(p.command);
  const pos = p.command.action_ref === 'ACTION6' ? [p.command.data.x, p.command.data.y] : undefined;
  const available = new Set(b.inputs.map(key));

  const known = prev?.visual.parts ?? [];
  const moves = [],
    direct = new Set();
  for (const a of parts) {
    const here = token(...a.point);
    terms.push(
      ['marque', a.id, 'ink/' + a.ink],
      ['forme', a.id, a.shape],
      ['mesuré', a.id, 'area', String(a.area)],
    );
    if (clickAllowed) {
      const c = key(click(a.point));
      if (available.has(c) || c === command) {
        bind(a.id, c);
        terms.push(['interface', a.id, 'click'], ['commande', c]);
      }
    }
    const matches = (x) => x.shape === a.shape && x.ink === a.ink;
    const prior = known.filter(matches);
    if (prior.length === 1 && parts.filter(matches).length === 1 && !same(prior[0].point, a.point)) {
      const from = prior[0];
      const allowed = [[from.id, a.id, 0]];
      const map = run.ask('C01', { left: [from.id], right: [a.id], allowed });
      if (map.status !== 'complete' || !map.proof('Best').length) continue;
      const dx = a.x - from.x,
        dy = a.y - from.y;
      moves.push({ from, a, dx, dy });
      terms.push(
        ['transformation', prev.command, a.id],
        ['variable', a.id],
        ['indiceLien', prev.command, a.id],
      );
      if (
        clickAllowed &&
        prev.visual.point &&
        available.has(key(click(a.point))) &&
        !prev.visual.clicks.includes(key(click(a.point)))
      ) {
        const c = key(click(a.point));
        // A changed location is an invitation, not evidence that the click
        // controlled this object. Record the pre-action contact separately.
        if (touched(from, prev.visual.point)) direct.add(c);
        bind(c, c);
        terms.push(
          ['nouvelAccès', a.id],
          ['interaction', c, a.id],
          ['effet', prev.command, c],
          ['peutAgir', c],
        );
      }
      if (prev.visual.point && same(prev.visual.point, from.point))
        terms.push(['marque', prev.command, 'ink/' + a.ink], ['commande', prev.command]);
    }
    if (pos && same(pos, a.point)) {
      const [x, y] = pos;
      const small = patch(rows, Math.min(x, rows[0].length - 2), Math.min(y, rows.length - 2));
      if (small.length === 2 && small[0].length === 2) {
        const side = run.ask('H01', { rows: small })('Side');
        const colors = small.flat();
        if (side.some(([i, j]) => colors[i] !== colors[j]))
          terms.push(['contact', here], ['occupe', a.id, here]);
      }
    }
  }
  // Hypotheses on transformation of a pair of objects. Preserve the observed order in both axes.
  if (moves.length >= 2) {
    const [u, v] = moves;
    const pair = (x, y) => [[Math.sign(y.x - x.x) + '/' + Math.sign(y.y - x.y), x.id, y.id]];
    const model = {
      left: [u.from.id, v.from.id],
      right: [u.a.id, v.a.id],
      source: pair(u.from, v.from),
      target: pair(u.a, v.a),
    };
    const mapping = run.ask('AA06', { 'analogies-gi01.structure.record1': model });
    const fixed = model.left.map((x, i) => [x, model.right[i], 0]);
    if (mapping.status === 'complete' && mapping.proof('Map').length) {
      const aligned = run.ask('O06', { 'analogies-gi01.structure.record1': { ...model, allowed: fixed } });
      if (aligned.status === 'complete' && aligned.proof('Map').length && u.dx === v.dx && u.dy === v.dy) {
        const pair = [u, v];
        const cells = pair.map(({ a, dx, dy }) => [a.point[0] + dx, a.point[1] + dy]);
        // Each slot denotes both a displacement and its destination. Compare
        // individual access with a common control for the two observed movers.
        const domain = ['0', '1'];
        const opens = pair.flatMap(({ a, dx, dy }, i) =>
          pair.flatMap(({ a: t }, j) =>
            same([t.point[0] + dx, t.point[1] + dy], cells[j]) && at(rows, cells[j]) !== undefined
              ? [[String(i), String(j)]]
              : [],
          ),
        );
        const [every, common] = run.ask('E04', { domain, Ouvre: opens });
        if (every.rows.length && common.rows.length) {
          const joint = run.ask('R03', {
            variables: ['u', 'v'],
            actors: ['a', 'b'],
            domain,
            constraints: [
              {
                scope: ['-u', '+u', '@a'],
                rows: [
                  ['0', '0', '0'],
                  ['0', '1', '1'],
                ],
              },
              {
                scope: ['-v', '+v', '@b'],
                rows: [
                  ['0', '0', '0'],
                  ['0', '1', '1'],
                ],
              },
              {
                scope: ['@a', '@b'],
                rows: same(...cells)
                  ? [['0', '0']]
                  : [
                      ['0', '0'],
                      ['1', '1'],
                    ],
              },
            ],
            start: { u: '0', v: '0' },
            goal: { u: '1', v: '1' },
            horizon: 1,
          });
          if (joint.status === 'complete' && joint.proof('Plan').length)
            terms.push(['recommande', 'joint-motion', prev.command]);
        }
        terms.push(['origine', 'paired-motion', prev.source], ['utilisation', prev.command, 'paired-motion']);
      }
    }
  }
  for (const a of parts) {
    const group = parts.filter((x) => x.ink === a.ink && x.shape === a.shape);
    if (group.length >= 2 && a === group[0]) {
      const tag = 'pattern/' + a.id;
      terms.push(['répétition', tag]);
      if (group.length === 2) {
        const other = group[1];
        const axis = a.x === other.x ? 1 : a.y === other.y ? 0 : -1;
        if (axis !== -1) {
          const t = axis + '/' + (a.point[axis] + other.point[axis]);
          const graph = {
            states: group.map((x) => x.id),
            actions: ['reflect'],
            edges: [
              [a.id, 'reflect', other.id],
              [other.id, 'reflect', a.id],
            ],
            goals: group.map((x) => x.id),
            generators: [{ images: [other.id, a.id] }],
          };
          if (run.ask('H08', graph)('Verified').length) {
            terms.push(['axe', t], ['horsAxe', a.id, t], ['horsAxe', other.id, t]);
          }
        }
      }
      const g = gap(group, 0) ?? gap(group, 1);
      if (g && at(rows, g) !== Number(a.ink)) {
        const place = 'gap/' + token(...g);
        terms.push(['place', tag, place], ['vide', place]);
        if (clickAllowed && g.every(Number.isInteger) && at(rows, g) !== undefined) {
          add(
            {
              rule: 'complete-spacing',
              command: click(g),
              operations: ['P01'],
              cost: 1,
              support: 1,
              test: (next) => at(next.rows, g) === Number(a.ink),
            },
            [],
            [place],
            'spacing',
          );
        }
      }
    }
    for (const other of parts) {
      if (other === a) continue;
      if (other.shape === a.shape) terms.push(['compatible', other.id, token(...a.point)]);
      if (a.ink === other.ink && a.shape !== other.shape && a.x === other.x) {
        const column = 'column/' + a.x;
        terms.push(['contribue', a.id, column], ['borne', column]);
      }
    }
  }
  for (const { a, dx, dy } of moves) {
    const direction = token(dx, dy);
    if (!available.has(prev.command)) continue;
    terms.push(['impulsionPossible', a.id, direction]);
    for (const z of parts)
      if (z !== a && z.x === a.x + dx && z.y === a.y + dy) {
        terms.push(
          ['contactOrienté', a.id, z.id, direction],
          ['bloqué', a.id],
          ['indiceLien', prev.command, a.id],
        );
      }
    const target = 'site/' + token(a.x + dx, a.y + dy);
    terms.push(['vise', a.id, target], ['ressourceDélimitée', target]);
  }
  return { parts, direct, point: pos, clicks: [...available].filter((c) => c.startsWith('ACTION6:')) };
}

export function touched(part, [x, y]) {
  return JSON.parse(part.shape).some(([dx, dy]) => part.x + dx === x && part.y + dy === y);
}
