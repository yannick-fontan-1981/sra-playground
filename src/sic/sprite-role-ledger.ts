import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { cropReturn } from '../logos-engine/v6-public-return-visuals.ts';
import type { GameObservation } from '../runtime/browser-games.ts';
import { inferFrameRoleGrid, proposeFrameRoles } from './frame-role-hypotheses.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeResolution } from './native-resolution.ts';
import { colorName, dominantColor } from './contact-discoveries.ts';
import { measureContactMotion, type ObservedActorMotion } from './contact-motion.ts';

interface RoleEvidence { readonly name: string; readonly level: number; readonly action: number; readonly command: string;
  readonly before: NativeRows; readonly after: NativeRows }
interface SpriteEntry { readonly key: string; readonly pixels: NativeRows; readonly levels: number[];
  readonly roles: RoleEvidence[]; overlay?: string }

const ledgers = new Map<string, Map<string, SpriteEntry>>();
const seen = new WeakMap<GameObservation, boolean>();
const storageKey = (game: string) => `sra.sic.sprite-roles.v1:${game}`;
const fingerprint = (pixels: NativeRows) => pixels.map(row => row.join(',')).join('/');

function savedSprites(game: string): SpriteEntry[] {
  const saved: unknown = JSON.parse(localStorage.getItem(storageKey(game)) ?? '[]');
  return Array.isArray(saved) ? saved.filter((sprite): sprite is SpriteEntry => sprite && typeof sprite.key === 'string'
    && Array.isArray(sprite.pixels) && Array.isArray(sprite.levels) && Array.isArray(sprite.roles))
    .map(sprite => ({ ...sprite, roles: sprite.roles.filter(role => role.name !== 'Occupiable mark linked to a board change') })) : [];
}

function entries(game: string): Map<string, SpriteEntry> {
  let ledger = ledgers.get(game);
  if (ledger) return ledger;
  ledger = new Map();
  try {
    for (const sprite of savedSprites(game)) ledger.set(sprite.key, sprite);
  } catch { /* The current session can still retain observations. */ }
  ledgers.set(game, ledger);
  return ledger;
}

function store(game: string, ledger: Map<string, SpriteEntry>) {
  try {
    for (const saved of savedSprites(game)) {
      const current = ledger.get(saved.key);
      if (!current) { ledger.set(saved.key, saved); continue; }
      current.levels.push(...saved.levels.filter(level => !current.levels.includes(level)));
      current.roles.push(...saved.roles.filter(role => !current.roles.some(open => open.name === role.name && open.level === role.level)));
      current.overlay ??= saved.overlay;
    }
    localStorage.setItem(storageKey(game), JSON.stringify([...ledger.values()]));
  } catch { /* Keep session memory when storage is unavailable. */ }
}

function remember(ledger: Map<string, SpriteEntry>, pixels: NativeRows, level: number): { sprite: SpriteEntry; changed: boolean } {
  const key = fingerprint(pixels);
  let sprite = ledger.get(key);
  if (!sprite) {
    sprite = { key, pixels, levels: [level], roles: [] };
    ledger.set(key, sprite);
    return { sprite, changed: true };
  }
  if (sprite.levels.includes(level)) return { sprite, changed: false };
  sprite.levels.push(level);
  return { sprite, changed: true };
}

export function rememberBoardSprites(board: GameObservation): void {
  if (seen.has(board)) return;
  seen.set(board, true);
  const grid = board.enginePerceptions?.grid ?? inferFrameRoleGrid(board.frame);
  const ledger = entries(board.gameCode);
  const patterns = new Set<string>();
  let changed = false;
  const add = (pixels: NativeRows) => {
    const key = fingerprint(pixels);
    if (patterns.has(key)) return;
    patterns.add(key);
    changed = remember(ledger, pixels, board.level).changed || changed;
  };
  if (grid) {
    const { originXPx: x, originYPx: y, columns, rows, cellWidthPx: width, cellHeightPx: height } = grid;
    for (let row = 0; row < rows; row++) for (let col = 0; col < columns; col++) {
      const left = x + col * width, top = y + row * height;
      add(cropReturn(board.frame, [left, top, left + width - 1, top + height - 1], 1));
    }
  } else if (board.frame[0]?.length) {
    for (const { normalized, color } of geometricComponents(board.frame)) {
      const width = 1 + Math.max(...normalized.map(point => point[0]));
      const height = 1 + Math.max(...normalized.map(point => point[1]));
      const pattern = Array.from({ length: height }, () => Array<number>(width).fill(-1));
      for (const [col, row] of normalized) pattern[row]![col] = color;
      add(pattern);
    }
  }
  if (changed) store(board.gameCode, ledger);
}

export function rememberRoleExperiment(before: GameObservation, next: GameObservation, sequence: number,
  command: number, decision: Pick<NativeResolution, 'frameContact' | 'explorationTrial' | 'nextIndex'> | null,
  outcome: Pick<NonNullable<NativeResolution['outcome']>, 'reason'> | null): ObservedActorMotion | null {
  if (!decision || !outcome?.reason || before.level !== next.level) return null;
  const ledger = entries(before.gameCode);
  let changed = false;
  let motion: ObservedActorMotion | null = null;
  const saveRole = (name: string, from: NativeBox, to: NativeBox, overlay?: string, witness?: ObservedActorMotion['evidence']) => {
    const past = cropReturn(before.frame, from, 1), current = cropReturn(next.frame, to, 1);
    const { sprite } = remember(ledger, past, before.level);
    if (!sprite.roles.some(role => role.name === name && role.level === before.level)) {
      sprite.roles.push({ name, level: before.level, action: sequence, command: ['Reset', 'Up', 'Down', 'Left', 'Right', 'Space', 'Click'][command] ?? `Action ${command}`,
        before: witness?.before ?? past, after: witness?.after ?? current });
      changed = true;
    }
    if (overlay && fingerprint(past) !== fingerprint(current)) {
      const layer = remember(ledger, current, next.level).sprite;
      if (!layer.overlay) { layer.overlay = overlay; changed = true; }
    }
  };
  if (decision.frameContact && outcome.reason === 'actor_pattern_at_target_cell') {
    const { actor, target } = decision.frameContact;
    saveRole('Controlled actor', actor, target);
    saveRole('Occupiable marked cell', target, target, 'Composite · actor over a marked cell');
  }
  const trial = decision.explorationTrial;
  if (trial && decision.nextIndex === trial.steps.length - 1) {
    if (outcome.reason === 'actor_observed_on_trial_cell' && (trial.id.startsWith('test_crossing:') || trial.id.startsWith('test_surface:'))) {
      saveRole(trial.id.startsWith('test_crossing:') ? 'Floor · verified foothold' : 'Floor · verified traversable cell', trial.target, trial.target,
        'Composite · actor over verified floor');
    }
    if (outcome.reason === 'control_highlight_transferred') saveRole('Selectable actor', trial.target, trial.target);
    const push = outcome.reason === 'target_displaced_by_contact' || outcome.reason === 'crate_displaced_by_contact';
    const pull = outcome.reason === 'crate_followed_retreating_actor';
    if (push || pull) {
      const step = decision.nextIndex;
      const actorFrom = trial.steps[step - 1]?.position ?? trial.start, actorTo = trial.steps[step]!.position;
      const move = measureContactMotion(before.frame, next.frame, actorFrom, actorTo, pull ? 'pull' : 'push', trial.object, trial.objectDestination);
      if (move) {
        const boxes = [actorFrom, actorTo, move.from, move.to];
        const area: NativeBox = [Math.min(...boxes.map(box => box[0])), Math.min(...boxes.map(box => box[1])),
          Math.max(...boxes.map(box => box[2])), Math.max(...boxes.map(box => box[3]))];
        const evidence = { before: cropReturn(before.frame, area, 1), after: cropReturn(next.frame, area, 1) };
        saveRole(pull ? 'Movable · pull observed' : 'Movable · push observed', move.from, move.to, undefined, evidence);
        const initial = cropReturn(before.frame, actorFrom, 1), settled = cropReturn(next.frame, actorTo, 1);
        const floor = proposeFrameRoles(before.frame, before.palette ?? [], before.enginePerceptions?.grid ?? inferFrameRoleGrid(before.frame))?.floor?.color;
        const color = dominantColor(initial.flat(), [floor, trial.highlight].filter(item => item !== undefined));
        const label = color === undefined || !before.palette ? 'Actor' : `${colorName(color, before.palette)} actor`;
        saveRole(`${label} · ${pull ? 'Pull' : 'Push'} capacity`, actorFrom, actorTo, undefined, evidence);
        if (color !== undefined) motion = { ...move, actor: { label, color, position: actorTo, before: initial, after: settled }, evidence };
      }
    }
    if (outcome.reason === 'mark_entered_without_other_cell_changes') {
      saveRole('Occupiable mark', trial.target, trial.target, 'Composite · actor over a marked cell');
    }
    if (trial.id.startsWith('test_surface:') && outcome.reason === 'trial_cell_not_occupied_by_actor') {
      saveRole('Blocking surface · tested approach', trial.target, trial.target);
    }
  }
  if (changed) store(before.gameCode, ledger);
  return motion;
}

export function readSpriteRoles(game: string): readonly SpriteEntry[] { return [...entries(game).values()]; }
