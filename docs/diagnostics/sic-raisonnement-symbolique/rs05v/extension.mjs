import { supposer } from '../rs04/supposer.mjs';
import { supportedFrame, readableAperture } from './layers.mjs';

function transfer(roles, marks, frames) {
  if (marks.length && frames.length && roles.exchanges.some((t) => t?.actor && t?.cargo)) {
    roles.exchanges = roles.exchanges.map((t) => (t?.actor && t?.cargo ? { ...t, bent: true } : t));
    return { ids: [], proofs: [], observed: [], frames };
  }
  const shared = roles.jointMotion.flatMap((r, i) => (r ? [i] : []));
  if (!marks.length || !shared.length) return;
  const proofs = [];
  for (const i of shared) {
    const peer = roles.evidence.find((e) => e.role === 'carry/actor/' + i);
    const load = roles.evidence.find((e) => e.role === 'carry/load/' + i);
    if (!peer || !load) continue;
    const role = 'carried/' + i;
    const entries = [
      ['forme', 'other', 'actor'],
      ['forme', 'object', 'load'],
      ['interface', 'other', role],
      ['interface', 'object', role],
    ];
    const links = supposer(
      entries.map((fait, j) => ({ fait, ref: j % 2 ? load.after : peer.after, contexte: role, instant: 0 })),
      { contexte: role, instant: 0 },
    );
    const link = links.find((l) => l.id === 'C20' && l.roles.A === 'other' && l.roles.B === 'object');
    if (link) proofs.push(link);
  }
  if (!proofs.length) return;
  const ids = [];
  roles.exchanges = roles.exchanges.map((r, i) => {
    if (!r?.actor || r.cargo) return r;
    ids.push(i);
    return { ...r, bent: true, cargo: { hypothesis: proofs[0].cle, source: r.actor } };
  });
  if (ids.length) return { ids, proofs, observed: [] };
}

function monitor({ model }, expected, active, map, shape) {
  const { glyphs, frames = [] } = model.extension;
  for (const [i, n] of expected.reflectors.entries()) {
    const range = model.jointMotion[active]?.pieceReach;
    if (
      !readableAperture(
        glyphs[i],
        map.get(n)?.cells,
        shape.floor,
        shape.inks[active],
        expected.actors[active],
        n,
        range,
      )
    )
      return 'aperture';
  }
  for (const f of frames) {
    if (!expected.actors.includes(f.control) && !expected.loads.includes(f.control)) return 'missing support';
    const mark = map.get(f.cell)?.cells;
    if (!mark) return 'frame';
    if (expected.actors.includes(f.cell)) {
      if (mark.some((x, i) => !shape.mask.includes(i) && x !== f.rim)) return 'frame';
    } else if (!mark.every((x, i) => x === (i === (mark.length - 1) / 2 ? f.center : f.rim))) return 'frame';
  }
}

function compare(extension, step) {
  if (step.select !== undefined) return false;
  const dest = step.next.actors[step.index];
  if (extension.frames?.some((f) => dest === f.cell)) return true;
  return (
    extension.ids.includes(step.index) &&
    step.prior.loads.includes(dest) &&
    step.next.loads.includes(step.prior.actors[step.index])
  );
}

// Scope each ablation to its own controller. No test can change an already installed interpretation.
export function interpretation(mode = 'complete') {
  if (mode === 'cut') return;
  return ({ unknown, roles, shape, map, ground, water, diagonal }) => {
    const { pitch, floor, mask } = shape;
    const frames = [],
      reflectors = [],
      arms = [],
      unbound = [];
    for (const n of unknown) {
      const { cells, center } = map.get(n);
      const support = supportedFrame(n, center, cells, map, shape);
      if (support) {
        frames.push(support);
        ground.add(n);
        continue;
      }
      const bend = diagonal(cells, pitch, floor);
      if (bend) {
        ground.add(n);
        reflectors.push(n);
        arms.push(bend.map(([x, y]) => x + 64 * y));
        continue;
      }
      if (
        mask.every((i) => cells[i] === center) &&
        cells[0] !== center &&
        cells.every((x, i) => mask.includes(i) || x === cells[0])
      ) {
        unbound.push(n);
        if (cells[0] === floor) ground.add(n);
        else water.add(n);
        continue;
      }
      return;
    }
    const extension = transfer(roles, reflectors, frames);
    if (!extension) return;
    for (const e of roles.exchanges) {
      if (!e) continue;
      if (mode === 'straight') e.bent = false;
      if (mode === 'NoCargoTransfer' && e.cargo?.hypothesis) delete e.cargo;
    }
    extension.glyphs = reflectors.map((n) => map.get(n).cells);
    return { reflectors, arms, unbound, extension, monitor, compare };
  };
}
