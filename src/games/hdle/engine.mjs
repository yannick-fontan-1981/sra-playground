/* Handle / HDLE v4 physics. ESM packaging of the standalone engine; behavior unchanged. */
const SIDES = Object.freeze(['N', 'E', 'S', 'W']);
const NORMALS = Object.freeze({
  N: Object.freeze({ dx: 0, dy: -1 }),
  E: Object.freeze({ dx: 1, dy: 0 }),
  S: Object.freeze({ dx: 0, dy: 1 }),
  W: Object.freeze({ dx: -1, dy: 0 })
});
const DIRECTIONS = Object.freeze({
  1: Object.freeze({ dx: 0, dy: -1, side: 'N' }),
  2: Object.freeze({ dx: 0, dy: 1, side: 'S' }),
  3: Object.freeze({ dx: -1, dy: 0, side: 'W' }),
  4: Object.freeze({ dx: 1, dy: 0, side: 'E' })
});
const WEIGHTS = Object.freeze({ green: 1, blue: 2, brown: 3 });
const TYPES = Object.freeze(['push', 'pull', 'drag']);
const SIZE = 12;
const TILE = 5;
const ORIGIN = Object.freeze({ x: 2, y: 1 });
const clone = (value) => JSON.parse(JSON.stringify(value));
const sameCell = (a, b) => a.x === b.x && a.y === b.y;
const inBounds = (x, y) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && x < SIZE && y >= 0 && y < SIZE;

function normalizeAction(action) {
  if (typeof action === 'string') {
    if (action.toUpperCase() === 'RESET') return 0;
    const match = /^ACTION([1-7])$/i.exec(action);
    if (match) return Number(match[1]);
  }
  return Number.isInteger(action) ? action : -1;
}

function directionAction(direction) {
  if (typeof direction === 'object' && direction !== null) {
    return Number(Object.keys(DIRECTIONS).find((n) => DIRECTIONS[n].dx === direction.dx && DIRECTIONS[n].dy === direction.dy)) || null;
  }
  if (typeof direction === 'string') {
    const labels = { N: 1, UP: 1, S: 2, DOWN: 2, W: 3, LEFT: 3, E: 4, RIGHT: 4 };
    if (labels[direction.toUpperCase()]) return labels[direction.toUpperCase()];
  }
  const action = normalizeAction(direction);
  return action >= 1 && action <= 4 ? action : null;
}

function handleCell(crate, handle) {
  const n = NORMALS[handle.side];
  return n ? { x: crate.x + n.dx, y: crate.y + n.dy } : null;
}

function allowedDirections(handle) {
  const normal = NORMALS[handle.side];
  if (!normal || !TYPES.includes(handle.type)) return [];
  return [1, 2, 3, 4].filter((action) => {
    const d = DIRECTIONS[action];
    const dot = d.dx * normal.dx + d.dy * normal.dy;
    return handle.type === 'push' ? dot === -1 : handle.type === 'pull' ? dot === 1 : dot === 0;
  });
}

class HDLEEngine {
  constructor(levels) {
    if (!Array.isArray(levels) || levels.length === 0) throw new Error('HDLE requires at least one level.');
    this.levels = clone(levels);
    this.history = [];
    this._state = null;
    this.loadLevel(0);
  }

  get state() { return this._state; }
  get level() { return this.levels[this._state.levelIndex]; }
  get canUndo() { return this.history.length > 0; }

  loadLevel(index) {
    if (!Number.isInteger(index) || index < 0 || index >= this.levels.length) throw new RangeError('Unknown HDLE level.');
    const level = this.levels[index];
    this._state = {
      levelIndex: index,
      actors: clone(level.actors || []),
      crates: clone(level.crates || []),
      selectedId: level.selectedId != null ? level.selectedId : (level.actors && level.actors[0] ? level.actors[0].id : null),
      moves: 0,
      solved: false
    };
    this.history = [];
    const problems = this.validate();
    if (problems.length) throw new Error('Invalid HDLE level ' + (index + 1) + ': ' + problems.join(' '));
    this._state.solved = this.isSolved();
    return this._state;
  }

  /** Grips follow geometry unless an actor explicitly lets go. Selecting another actor preserves them. */
  getGrips(crateOrId, direction) {
    const crate = typeof crateOrId === 'object' && crateOrId !== null
      ? crateOrId : this._state.crates.find((c) => c.id === crateOrId);
    if (!crate) return [];
    const action = direction == null ? null : directionAction(direction);
    if (direction != null && action == null) return [];
    const grips = [];
    for (const handle of crate.handles) {
      const pos = handleCell(crate, handle);
      const directions = allowedDirections(handle);
      if (action != null && !directions.includes(action)) continue;
      for (const actor of this._state.actors) {
        if (!actor.released && sameCell(actor, pos)) {
          grips.push({ actorId: actor.id, actor, handle, side: handle.side, type: handle.type, x: pos.x, y: pos.y, directions });
        }
      }
    }
    return grips;
  }

  isSolved(state = this._state) {
    const targets = this.level.targets || [];
    return targets.length > 0 && targets.every((target) => state.crates.some((crate) => crate.color === target.color && sameCell(crate, target)));
  }

  _floor(x, y) {
    return inBounds(x, y) && Array.isArray(this.level.floor) && typeof this.level.floor[y] === 'string' && this.level.floor[y][x] === '.';
  }

  _physicalErrors(state) {
    const errors = [];
    const add = (code, message, crates = [], actors = []) => errors.push({ code, message, crates, actors });
    for (const crate of state.crates) {
      if (!this._floor(crate.x, crate.y)) add('crate-floor', 'A crate cannot enter the dark empty space.', [crate.id]);
      for (const handle of crate.handles || []) {
        const pos = handleCell(crate, handle);
        if (!pos) continue;
        if (!inBounds(pos.x, pos.y)) add('handle-bounds', 'A handle cannot extend beyond the board.', [crate.id]);
        for (const other of state.crates) {
          if (other.id !== crate.id && sameCell(pos, other)) {
            add('handle-crate', 'A handle would overlap another crate.', [crate.id, other.id]);
          }
        }
      }
    }
    for (let i = 0; i < state.crates.length; i += 1) {
      for (let j = i + 1; j < state.crates.length; j += 1) {
        if (sameCell(state.crates[i], state.crates[j])) add('crate-crate', 'Two crates cannot occupy the same cell.', [state.crates[i].id, state.crates[j].id]);
      }
    }
    for (const actor of state.actors) {
      if (!this._floor(actor.x, actor.y)) add('actor-floor', 'An actor cannot enter the dark empty space.', [], [actor.id]);
      for (const crate of state.crates) {
        if (sameCell(actor, crate)) add('actor-crate', 'An actor cannot pass through a crate.', [crate.id], [actor.id]);
      }
    }
    for (let i = 0; i < state.actors.length; i += 1) {
      for (let j = i + 1; j < state.actors.length; j += 1) {
        if (sameCell(state.actors[i], state.actors[j])) add('actor-actor', 'Another actor is in the way.', [], [state.actors[i].id, state.actors[j].id]);
      }
    }
    return errors;
  }

  validate() {
    const errors = [];
    const level = this.level;
    if (!Array.isArray(level.floor) || level.floor.length !== SIZE || level.floor.some((row) => typeof row !== 'string' || row.length !== SIZE || /[^.#]/.test(row))) {
      errors.push('The floor must be twelve rows of twelve dots or hashes.');
    }
    if (!this._state.actors.length) errors.push('At least one actor is required.');
    if (!this._state.crates.length) errors.push('At least one crate is required.');
    for (const [label, objects] of [['Actor', this._state.actors], ['Crate', this._state.crates]]) {
      const ids = new Set();
      for (const obj of objects) {
        if (obj.id == null || ids.has(obj.id)) errors.push(label + ' IDs must be present and unique.');
        ids.add(obj.id);
      }
    }
    if (!this._state.actors.some((a) => a.id === this._state.selectedId)) errors.push('The selected actor must exist.');
    for (const crate of this._state.crates) {
      if (!Object.prototype.hasOwnProperty.call(WEIGHTS, crate.color)) errors.push('Unknown crate color.');
      if (!Array.isArray(crate.handles)) {
        errors.push('Crate handles must be an array.');
        continue;
      }
      const sides = new Set();
      for (const handle of crate.handles) {
        if (!SIDES.includes(handle.side) || !TYPES.includes(handle.type)) errors.push('Unknown handle side or type.');
        if (sides.has(handle.side)) errors.push('A crate can have only one handle per side.');
        sides.add(handle.side);
      }
    }
    const targetCells = new Set();
    for (const target of level.targets || []) {
      const key = target.x + ',' + target.y;
      if (!this._floor(target.x, target.y)) errors.push('Each target must be on the floor.');
      if (!Object.prototype.hasOwnProperty.call(WEIGHTS, target.color)) errors.push('Unknown target color.');
      if (targetCells.has(key)) errors.push('Targets must occupy distinct cells.');
      targetCells.add(key);
    }
    for (const color of Object.keys(WEIGHTS)) {
      const crates = this._state.crates.filter((c) => c.color === color).length;
      const targets = (level.targets || []).filter((t) => t.color === color).length;
      if (crates !== targets) errors.push('The number of ' + color + ' crates and targets must match.');
    }
    const mechanismCells = new Set();
    for (const mechanism of level.mechanisms || []) {
      const key = mechanism.x + ',' + mechanism.y;
      if (!this._floor(mechanism.x, mechanism.y)) errors.push('Each mechanism must be on the floor.');
      if (mechanismCells.has(key)) errors.push('Mechanisms must occupy distinct cells.');
      mechanismCells.add(key);
      if (mechanism.kind !== 'rotate' && mechanism.kind !== 'handle') errors.push('Unknown mechanism kind.');
      if (mechanism.kind === 'handle' && (!SIDES.includes(mechanism.side) || !TYPES.includes(mechanism.type))) errors.push('A handle mechanism needs a valid side and type.');
    }
    errors.push(...this._physicalErrors(this._state).map((e) => e.message));
    return [...new Set(errors)];
  }

  _snapshot() {
    return clone({ actors: this._state.actors, crates: this._state.crates, selectedId: this._state.selectedId, solved: this._state.solved });
  }

  _remember() { this.history.push(this._snapshot()); }

  _event(kind, options = {}) {
    return Object.assign({
      changed: false,
      blocked: false,
      reason: '',
      kind,
      solved: this._state.solved,
      flash: { crates: [], actors: [], mechanisms: [] }
    }, options);
  }

  _blocked(kind, reason, crates = [], actors = [], mechanisms = []) {
    return this._event(kind, { blocked: true, reason, flash: { crates: [...new Set(crates)], actors: [...new Set(actors)], mechanisms: [...new Set(mechanisms)] } });
  }

  _commit(candidate, kind, options = {}) {
    this._remember();
    this._state.actors = candidate.actors;
    this._state.crates = candidate.crates;
    this._state.selectedId = candidate.selectedId;
    this._state.solved = this.isSolved();
    return this._event(kind, Object.assign({ changed: true }, options));
  }

  _lateralExit(selected, action, grips, blockedCrates) {
    const direction = DIRECTIONS[action];
    const lateralGrip = grips.some((grip) => {
      if (grip.actorId !== selected.id) return false;
      const normal = NORMALS[grip.side];
      return direction.dx * normal.dx + direction.dy * normal.dy === 0;
    });
    if (!lateralGrip) return null;
    // A failed drag does not lock its actor in place. Check an ordinary
    // sideways step from the unchanged board, never the rejected crew move.
    const candidate = this._snapshot();
    const actor = candidate.actors.find((a) => a.id === selected.id);
    actor.x += direction.dx;
    actor.y += direction.dy;
    if (this._physicalErrors(candidate).length) return null;
    actor.released = false;
    return this._commit(candidate, 'actor', {
      reason: 'The crate cannot follow. Actor stepped sideways off the handle.',
      actorIds: [selected.id],
      direction: action,
      lateralExit: true,
      flash: { crates: [...new Set(blockedCrates)], actors: [], mechanisms: [] }
    });
  }

  _move(action) {
    const selected = this._state.actors.find((a) => a.id === this._state.selectedId);
    const direction = DIRECTIONS[action];
    const candidates = this._state.crates.map((crate) => ({ crate, grips: this.getGrips(crate, action) }))
      .filter(({ grips }) => grips.some((g) => g.actorId === selected.id));
    if (candidates.length > 1) {
      return this._blocked('move', 'This actor is holding two crates in that direction.', candidates.map((v) => v.crate.id), [selected.id]);
    }
    const candidate = this._snapshot();
    if (candidates.length === 1) {
      const { crate, grips } = candidates[0];
      const carriers = [...new Set(grips.map((g) => g.actorId))];
      const required = WEIGHTS[crate.color];
      if (carriers.length < required) {
        return this._lateralExit(selected, action, grips, [crate.id]) || this._blocked('crew', 'This ' + crate.color + ' crate needs ' + required + ' actors holding for the same direction; ' + carriers.length + ' ready.', [crate.id], carriers);
      }
      const movingCrate = candidate.crates.find((c) => c.id === crate.id);
      movingCrate.x += direction.dx;
      movingCrate.y += direction.dy;
      for (const actor of candidate.actors) {
        if (carriers.includes(actor.id)) {
          actor.x += direction.dx;
          actor.y += direction.dy;
        }
      }
      const errors = this._physicalErrors(candidate);
      if (errors.length) {
        const blockedCrates = [crate.id, ...errors.flatMap((e) => e.crates)];
        return this._lateralExit(selected, action, grips, blockedCrates) || this._blocked('collision', errors[0].message, blockedCrates, [...carriers, ...errors.flatMap((e) => e.actors)]);
      }
      return this._commit(candidate, 'crate', {
        reason: required === 1 ? 'Crate moved.' : carriers.length + ' actors moved the crate together.',
        crateId: crate.id,
        actorIds: carriers,
        direction: action
      });
    }
    const actor = candidate.actors.find((a) => a.id === selected.id);
    actor.x += direction.dx;
    actor.y += direction.dy;
    const errors = this._physicalErrors(candidate);
    if (errors.length) return this._blocked('collision', errors[0].message, errors.flatMap((e) => e.crates), [selected.id, ...errors.flatMap((e) => e.actors)]);
    // Letting go lasts for one successful walking step. Arriving on a new
    // handle automatically grips it; a blocked step keeps the release.
    actor.released = false;
    return this._commit(candidate, 'actor', { reason: 'Actor moved.', actorIds: [selected.id], direction: action });
  }

  _mechanisms() {
    const candidate = this._snapshot();
    const affected = [];
    const mechanisms = (this.level.mechanisms || []).map((_, index) => index);
    for (const mechanism of this.level.mechanisms || []) {
      const crate = candidate.crates.find((c) => sameCell(c, mechanism));
      if (!crate) continue;
      affected.push(crate.id);
      if (mechanism.kind === 'rotate') {
        crate.handles = crate.handles.map((handle) => ({ side: SIDES[(SIDES.indexOf(handle.side) + 1) % 4], type: handle.type }));
      } else {
        const replacement = { side: mechanism.side, type: mechanism.type };
        const existing = crate.handles.findIndex((handle) => handle.side === mechanism.side);
        if (existing < 0) crate.handles.push(replacement);
        else crate.handles[existing] = replacement;
      }
    }
    const errors = this._physicalErrors(candidate);
    if (errors.length) {
      return this._blocked('mechanisms', errors[0].message + ' The mechanism transaction was blocked.', [...affected, ...errors.flatMap((e) => e.crates)], errors.flatMap((e) => e.actors), mechanisms);
    }
    const physicalChange = JSON.stringify(candidate.crates) !== JSON.stringify(this._state.crates);
    const flash = { crates: [...new Set(affected)], actors: [], mechanisms };
    if (!physicalChange) return this._event('mechanisms', { reason: mechanisms.length ? 'All mechanisms activated.' : 'There are no mechanisms in this level.', flash });
    return this._commit(candidate, 'mechanisms', { reason: 'All mechanisms activated together.', flash });
  }

  step(input, data = {}) {
    const action = normalizeAction(input);
    if (action < 0 || action > 7) return this._event('invalid', { reason: 'Available actions are RESET and ACTION1–ACTION7.' });
    if (action === 0) {
      this.loadLevel(this._state.levelIndex);
      return this._event('reset', { changed: true, reason: 'Level restarted.' });
    }
    this._state.moves += 1;
    if (action === 7) {
      if (!this.history.length) return this._event('undo', { reason: 'There is no earlier state to restore.' });
      const snapshot = this.history.pop();
      Object.assign(this._state, snapshot);
      return this._event('undo', { changed: true, reason: 'Previous state restored.' });
    }
    if (action === 6) {
      const x = data && data.x;
      const y = data && data.y;
      if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || x > 63 || y < 0 || y > 63) {
        return this._event('select', { reason: 'Select an actor using image coordinates from 0 to 63.' });
      }
      const cell = { x: Math.floor((x - ORIGIN.x) / TILE), y: Math.floor((y - ORIGIN.y) / TILE) };
      const actor = this._state.actors.find((a) => sameCell(a, cell));
      if (!actor) return this._event('select', { reason: 'Click an orange actor to select it.' });
      if (actor.id === this._state.selectedId) {
        const touchingHandle = this._state.crates.some((crate) => crate.handles.some((handle) => sameCell(actor, handleCell(crate, handle))));
        if (!touchingHandle) return this._event('select', { reason: 'Actor already selected.', actorIds: [actor.id] });
        this._remember();
        actor.released = !actor.released;
        return this._event(actor.released ? 'release' : 'grip', {
          changed: true,
          reason: actor.released ? 'Handle released. The next walking step is free.' : 'Handle gripped.',
          actorIds: [actor.id]
        });
      }
      this._remember();
      this._state.selectedId = actor.id;
      return this._event('select', { changed: true, reason: 'Actor selected.', actorIds: [actor.id] });
    }
    if (this._state.solved) return this._event('complete', { reason: 'Level complete.' });
    if (action === 5) return this._mechanisms();
    return this._move(action);
  }
}

HDLEEngine.SIDES = SIDES;
HDLEEngine.NORMALS = NORMALS;
HDLEEngine.DIRECTIONS = DIRECTIONS;
HDLEEngine.WEIGHTS = WEIGHTS;
HDLEEngine.SIZE = SIZE;
HDLEEngine.TILE = TILE;
HDLEEngine.ORIGIN = ORIGIN;
HDLEEngine.handleCell = handleCell;
HDLEEngine.allowedDirections = allowedDirections;
HDLEEngine.normalizeAction = normalizeAction;

export default HDLEEngine;
