// A visible face is a candidate affordance. Keep the causal stencil only
// after its insertion and a measured translation within the same support.
import { facetProject, facetShape } from '../logos-engine/v6-facet-examples-geometry.ts';
import { acquireFacetSeed, facetCompoundPlan } from '../logos-engine/v6-facet-examples-compound.ts';
import { point, only } from './skill-geometry.mjs';
const contract = {
  maximum_units: 5,
  maximum_states: 1024,
  lateral_rule: 'conditional_stencil_sharing_measured_face_edges',
  requires_observed_seed_and_vertical_effect_and_boundary: true,
  question: 'Which sequence preserves the observed support and reproduces the visible target?',
  maximum_sample_denominator: 8,
  sample_offsets: [-0.5, 0, 0.5],
};
export function exactStencil(p, rows, after) {
  const {
    world: [l, t, r, b],
    compound: c,
  } = p;
  let painted = 0;
  for (let y = 0; y < rows.length; y++)
    for (let x = 0; x < rows[y].length; x++) {
      if (y <= t || y >= b || x <= l || x >= r) {
        if (rows[y][x] !== after[y]?.[x]) return false;
      } else if (c.palette.includes(after[y]?.[x])) painted++;
    }
  return (
    painted === c.expected_colored_pixels.length &&
    c.expected_colored_pixels.every(([x, y, v]) => after[y]?.[x] === v)
  );
}
export class Stencils {
  boundary() {
    this.stop = false;
    this.cache = new Map();
    this.current = null;
  }
  propose({ o, rows, left }, control) {
    if (this.stop || !only({ o }, '67', '6')) return;
    const learned = control !== 'no-reuse' && this.prior?.source_epoch !== o.level_epoch ? this.prior : null;
    const p =
      facetCompoundPlan(o, rows, learned ?? null, this.cache, contract, true, {
        maximumUnits: 10,
        maximumStates: 256000,
      }) ?? facetProject(o, rows);
    if (!p) return;
    const { offer, compound } = p;
    if (!compound && offer.kind !== 'probe_congruent_empty_face' && !this.current) return;
    const needed = compound?.solution?.actions?.length;
    if (needed && needed - compound.prefix > left) return;
    return {
      action: point(offer.point),
      trace: {
        hypothesis: compound ? 'compose-stencils' : this.current ? 'test-translation' : 'test-stencil',
        nodes: compound?.state_bound ?? 0,
        alternatives: p.example_parts.length,
        projected: compound?.expected_colored_pixels.length,
        depth: compound?.prefix,
      },
      verify: (next, won) => {
        if (won) {
          if (this.current?.up_shift) this.prior = { ...this.current, boundary_ref: next.o.observation_ref };
          return true;
        }
        if (compound) {
          const ok = exactStencil(p, rows, next.rows);
          this.stop = !ok;
          return ok;
        }
        if (offer.kind === 'probe_congruent_empty_face') {
          this.current = acquireFacetSeed(o, next.o, rows, next.rows, p);
          this.stop = !this.current;
          return !this.stop;
        }
        const later = facetProject(next.o, next.rows),
          from = offer.support,
          to = later?.offer.support;
        const shift = to && to.bbox[1] - from.bbox[1];
        if (
          !to ||
          later.scope_ref !== p.scope_ref ||
          later.offer.kind !== 'probe_visible_cap' ||
          shift >= 0 ||
          from.bbox[0] !== to.bbox[0] ||
          JSON.stringify(facetShape(from)) !== JSON.stringify(facetShape(to)) ||
          (this.current.up_shift && shift !== this.current.up_shift[1])
        ) {
          this.stop = true;
          return false;
        }
        this.current.up_shift = [0, shift];
        this.current.evidence = [
          ...new Set([...this.current.evidence, o.observation_ref, next.o.observation_ref]),
        ];
        return true;
      },
    };
  }
}
