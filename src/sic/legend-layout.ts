import type {
  NativeBox,
  NativeEntity,
  NativeObservation,
  NativePoint,
  NativeRecord,
  NativeRows,
} from '../logos-engine/v6-native-types.ts';
import { measure, pockets } from '../logos-engine/v6-topological-recolor-geometry.ts';
import { reflectedOutline } from './inner-voice-ownership.ts';

export type Region = { bbox: NativeBox; cells: NativePoint[]; value: number };
export type Body = Region & {
  target: number;
  partial_topology: boolean;
  relation_kind: 'shell' | 'surround' | 'pocket';
  pocket_count: number | null;
  example?: NativeBox;
  evidence?: NativeRecord;
};
export type Scene = {
  field: NativeBox;
  legend: NativeBox;
  wells: Region[];
  bodies: Body[];
  reduced_examples?: true;
  column?: { source: string; boxes: NativeBox[] };
};

const exchange = ([l, t, r, b]: NativeBox): NativeBox => [t, l, b, r];
const restore = (region: Region): Region => ({
  bbox: exchange(region.bbox),
  value: region.value,
  cells: region.cells.map(([x, y]) => [y, x]),
});

function columns(rows: NativeRows, entities: readonly NativeEntity[]) {
  const grouped = new Map<string, NativeEntity[]>();
  for (const e of entities) {
    const [l, t, r, b] = e.bbox;
    if (!e.rectangular || r <= l || b <= t || e.area !== (r - l + 1) * (b - t + 1)) continue;
    const key = [l, r, b - t].join('/');
    const group = grouped.get(key) ?? [];
    group.push(e);
    grouped.set(key, group);
  }
  return [...grouped.values()].filter(
    (group) =>
      group.length >= 3 &&
      new Set(group.map((e) => e.palette_value)).size === group.length &&
      rows[0]!.some(
        (ink, x) => (x < group[0]!.bbox[0] || x > group[0]!.bbox[2]) && rows.every((row) => row[x] === ink),
      ),
  );
}

// Read both candidate coordinate systems from the same public observation.
// Correspondences must still be justified in the original screen coordinates.
export function legendLayout(rows: NativeRows, observation: NativeObservation, allowColumn: boolean) {
  const initial = measure(rows, observation, [], { examples: true }) as Scene | null;
  if (!allowColumn || !rows.length || !rows[0]?.length) return initial;
  const groups = columns(rows, observation.entities ?? []);
  if (!groups.length) return initial;
  const projected = rows[0]!.map((_, i) => rows.map((row) => row[i]!));
  const other = measure(projected, observation, [], { examples: true }) as Scene | null;
  if (!other) return initial;
  // Two full readings with different axes are underdetermined.
  if (initial) return null;
  const wells = other.wells.map(restore);
  const found = groups.filter(
    (group) =>
      group.length === wells.length &&
      wells.every((w) =>
        group.some(
          (e) =>
            e.palette_value === w.value &&
            e.bbox.every((v, i) => v === w.bbox[i]) &&
            w.cells.every(([x, y]) => rows[y]?.[x] === e.palette_value),
        ),
      ),
  );
  if (found.length !== 1) return null;
  const source = observation.observation_ref;
  for (const e of found[0]!) {
    const [l, t, r, b] = e.bbox;
    if (
      e.mask.length !== e.area ||
      !reflectedOutline(
        source,
        [r - l, b - t],
        e.mask.map(([x, y]) => [x * 2, y * 2]),
      )
    )
      return null;
  }
  const field = exchange(other.field);
  const bodies: Body[] = [];
  for (const old of other.bodies) {
    const region = restore(old);
    if (region.cells.some(([x, y]) => rows[y]?.[x] !== region.value)) return null;
    const body: Body = { ...old, ...region };
    if (old.example) body.example = exchange(old.example);
    if (old.relation_kind === 'shell') {
      const evidence = pockets(region, source, field);
      if (evidence.pocket_count !== old.pocket_count) return null;
      body.evidence = evidence;
    } else if (old.relation_kind === 'surround' && old.evidence?.source_sample) {
      body.evidence = { ...old.evidence, source_sample: restore(old.evidence.source_sample as Region) };
    }
    bodies.push(body);
  }
  return {
    field,
    legend: exchange(other.legend),
    wells,
    bodies,
    ...(other.reduced_examples ? { reduced_examples: true as const } : {}),
    column: { source, boxes: wells.map((w) => w.bbox) },
  };
}
