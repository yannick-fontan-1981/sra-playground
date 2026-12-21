// Check mask positions from the replay, independently of role ranking.
import assert from 'node:assert/strict';
import { geometricComponents } from '../../../../../src/logos-engine/v6-native-observer.ts';
export function verifyRoles(pilot, ret, b, a, input, audit) {
  const q = pilot.library.agenda.meaning.roles;
  if (!q) return;
  const intervention = pilot.library.agenda.kind === 'discriminate';
  if (!intervention && !ret.occupied && !ret.witness) return;
  const parts = geometricComponents(b.frame);
  const get = (id) => parts[Number(id.slice(1))];
  const changed = (e) => e.mask.some(([i, j]) => a.frame[e.bbox[1] + j]?.[e.bbox[0] + i] !== e.color);
  if (intervention) {
    const src = get(q.test.subject);
    assert(src.mask.some(([i, j]) => src.bbox[0] + i === input.data.x && src.bbox[1] + j === input.data.y));
    if (ret.response === 'local') assert(changed(src));
    if (ret.response === 'remote') assert(!changed(src));
    if (ret.response === 'linked')
      assert(
        pilot.library.agenda.meaning.world.tests.some(
          (h) => h.control && changed(get(h.to)) && !changed(get(h.control)),
        ),
      );
    if (ret.response === 'quiet') assert.deepEqual(a.frame, b.frame);
    audit.probes++;
  }
  if (ret.witness) {
    assert(changed(get(ret.witness.id)));
    assert.notEqual(ret.witness.probe, pilot.command);
    audit.contrasts++;
  }
  if (ret.occupied) {
    const from = get(ret.occupied.from),
      to = get(ret.occupied.to);
    assert(changed(from) && changed(to));
    const homolog = (x) => x.color === from.color && JSON.stringify(x.mask) === JSON.stringify(from.mask);
    const positions = (xs) => new Set(xs.filter(homolog).map((x) => x.bbox.slice(0, 2).join()));
    const pre = positions(parts),
      post = positions(geometricComponents(a.frame));
    assert.deepEqual(
      [...pre].filter((k) => !post.has(k)),
      [from.bbox.slice(0, 2).join()],
    );
    assert.deepEqual(
      [...post].filter((k) => !pre.has(k)),
      [to.bbox.slice(0, 2).join()],
    );
    audit.occupancies++;
  }
}
