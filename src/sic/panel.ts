import { selectedWording, showDialogue, showVoiceLink, voiceCoverage } from './inner-voice-view.ts';
import { ordinaryPresentation } from './decision-reading.ts';
import type { AgentAction } from '../runtime/contracts.ts';
import { fieldExplanationContext, type FieldChoiceFacts } from './choice-field-rationale.ts';
import type { FieldCorrespondence } from '../logos-engine/v6-field-constraints.ts';
import type { NativeClickReturn } from '../logos-engine/v6-native-click-return.ts';
import type { NativeBox, NativePoint, NativeProjectedMove, NativeRows } from '../logos-engine/v6-native-types.ts';
import { cropReturn } from '../logos-engine/v6-public-return-visuals.ts';
import type { SpaceReturn } from './space-return.ts';
import type { StckRankTrial } from './stck-stack.ts';
import stckCardComparisons from './stck-card-comparison.json';
import stckTowerEffects from './stck-tower-effects.json';
import { compareDirectionTargets, summarizeDirections, type DirectionalReturn } from './directional-return.ts';
import { controlHoldingClause, controlHoldingSentence } from './control-language-en.ts';
import { proposeFrameRoles } from './frame-role-hypotheses.ts';
import { colorName, findVisibleDestinations, openContactName, openContactProfile, type DiscoveryTrial } from './contact-discoveries.ts';
import { evaluateCrossingHypothesis } from './crossing-hypothesis.ts';
import { isCompletionProof, recordedExplorationOutcome, resolutionExperiments, type ResolutionLevel, type ResolutionStep } from './resolution-summary.ts';
import { action, count, noun, type Clause } from './reasoning-english.ts';
import { preparationClause, repeatedReturnsClause, resolutionSentence, resultClauses, revisionClause, stoppedClause } from './resolution-language-en.ts';
import { contactFindingClauses } from './resolution-reasoning.ts';
import { explanationPresentation, reviewedExplanationChoice, type ExplanationField } from './resolution-explanation-migration.ts';
import { selectExplanationQuality } from './explanation-quality.ts';
import { recoveryBoardFocus } from './recovery-board-focus.ts';
import explainabilityProgress from '../../public/sic-explainability-progress.json';
import { boardPixelLocation, publicActionLabels } from './public-command-label.ts';
import { readSpriteRoles, rememberBoardSprites } from './sprite-role-ledger.ts';
import ls20Directions from './ls20-direction-review.json';
import ls20ShapeExit from './ls20-review-evidence.json';
import { captureDecisionSprites, type NativeResolution } from './native-resolution.ts';
import { missingControlLabel } from './missing-control-strategy.ts';
import { compareRecoveryRoute, firstRecovery, isLevelCompletion, recoveryContinuation, type PursuedObjective } from './recovery.ts';
import { explainDecision, orientationAfter, strategyEpisodes, strategyLinks, strategyOutcome, type Decision, type StrategyLink } from './decision-configurations.ts';
import { strategyTimeline } from './strategy-timeline.ts';
import { StrategyEditor } from './strategy-editor.ts';
import compositionOperations from './composition-operations.json';
import type { GameObservation } from '../runtime/browser-games.ts';
import { compareAboveColors, contrastClickContexts, describeClickContext, type ClickEffectCount } from './click-evidence.ts';
import type { Applicability, ControlEffectResolution } from './know-control-effect.ts';
import type { ShadowView } from './shadow.ts';
import type { SituationKey } from './situation.ts';
import { contactRecoveryStrategies } from './active-recovery.ts';
import { frontierStrategies } from './frontier-strategy.ts';
import { viewStrategies } from './view-strategy.ts';
import { informationStrategies } from './information-strategy.ts';
import type { AgendaEntry } from './strategy-agenda.ts';
import { frontierInputOrders } from './frontier-configuration.ts';
import { orderedContactStrategies } from './ordered-contact.ts';
import { cavityStrategies } from './cavity-access.ts';
import { conditionalStrategies } from './conditional-experiment.ts';
import { publicInputStrategies } from './public-input-exploration.ts';
import { compareAvailableControlsStrategies } from './compare-available-controls.ts';
import { framedContactStrategies } from './framed-contact.ts';
import { transportContactStrategies } from './transport-contact.ts';
import { bandAlignmentStrategies } from './band-alignment.ts';
import { sharedArrivalStrategies } from './shared-arrival.ts';
import { outlineServiceStrategies } from './outline-service.ts';
import { labeledSequenceStrategies } from './labeled-sequence.ts';
import { markedCollectionStrategies } from './marked-collection.ts';
import { slotTransferStrategies } from './slot-transfer.ts';
import { remoteSupportRouteStrategies } from './remote-support-route.ts';
import { occurrenceRecallStrategies } from './occurrence-recall.ts';
import { slotPermutationStrategies } from './slot-permutation.ts';
import { surfaceCopyStrategies } from './surface-copy.ts';
import { codeRouteStrategies } from './code-route.ts';
import { profileTransferStrategies } from './profile-transfer.ts';
import { orderedReplenishmentStrategies } from './ordered-replenishment.ts';
import { programOriginStrategies } from './program-origin.ts';
import { previewPlacementStrategies } from './preview-placement.ts';
import { symbolContributionStrategies } from './symbol-contribution.ts';
import { markedLatticeStrategies } from './marked-lattice.ts';
import { queuedPlacementStrategies } from './queued-placement.ts';
import { legendRecolorStrategies } from './legend-recolor.ts';
import { visualPatternStrategies } from './visual-pattern.ts';
import { facetGrowthStrategies } from './facet-growth.ts';
import { chartRouteStrategies } from './chart-route.ts';
import { populationPlacementStrategies } from './population-placement.ts';
import { carryToFrameStrategies } from './carry-to-frame.ts';
import { portPairingStrategies } from './port-pairing.ts';
import { displayCouplingStrategies } from './display-coupling.ts';
import { framedSearchStrategies } from './framed-search.ts';
import { framedReceptionStrategies } from './framed-reception.ts';
import { windowRelationStrategies } from './window-relation.ts';
import { animationContactStrategies } from './animation-contact.ts';
import { reflectedPlacementStrategies } from './reflected-placement.ts';
import { materialAssemblyStrategies } from './material-assembly.ts';
import { coupledMotionStrategies } from './coupled-motion.ts';
import { materialRouteStrategies } from './material-route.ts';
import { inventoryAccessStrategies } from './inventory-access.ts';
import { learnCorrespondenceStrategies } from './learn-correspondence.ts';
import { glyphEditingStrategies } from './glyph-editing.ts';
import { fieldIsolationStrategies } from './field-isolation.ts';
import { directionalReceptionStrategies } from './directional-reception.ts';
import { windowCoverageStrategies } from './window-coverage.ts';
import { panelMatchingStrategies } from './panel-matching.ts';
import { crossingRowsStrategies } from './crossing-rows.ts';
import { traceCoverageStrategies } from './trace-coverage.ts';
import { radialConnectionStrategies } from './radial-connection.ts';
import { invitedCaptureStrategies } from './invited-capture.ts';
import { branchAlignmentStrategies } from './branch-alignment.ts';
import { feedbackTrialStrategies } from './feedback-trial.ts';
import { catalogueComparisonStrategies } from './catalogue-comparison.ts';
import { receptionAccessStrategies } from './reception-access.ts';
import { markerCoverageStrategies } from './marker-coverage.ts';

const commands: Readonly<Record<number, string>> = {
  1: 'Up', 2: 'Down', 3: 'Left', 4: 'Right', 5: 'Space', 6: 'Click', 7: 'Action 7',
};

const discriminants: Record<SituationKey, string> = {
  controlModel: 'how the command controls the subject',
  commandAvailable: 'whether the specific command is available',
  subjectObservable: 'whether the same subject can be identified before and after',
  effectIsolatable: 'whether the effect can be attributed to the command',
  riskBounded: 'whether the experiment has a known risk limit',
  experimentPending: 'whether an experiment is already pending',
  passiveObservationPossible: 'whether a normal game return can provide evidence',
};

const nextEvidence: Record<SituationKey, string> = {
  controlModel: 'Identify what the command controls and how.',
  commandAvailable: 'Check whether the specific command is available on this board.',
  subjectObservable: 'Find the same subject before and after the action.',
  effectIsolatable: 'Check what changed because of the command.',
  riskBounded: 'Check what the experiment could affect.',
  experimentPending: 'Check whether an experiment is already in progress.',
  passiveObservationPossible: 'Check whether a normal game return can provide evidence.',
};

const statusLabels: Record<Applicability, string> = {
  applicable: 'Fits the evidence',
  not_applicable: 'Ruled out',
  unknown: 'Needs evidence',
};

const summaries: Record<ControlEffectResolution['outcome'], string> = {
  candidate: 'A method fits the current evidence.',
  needs_evidence: 'More evidence is needed.',
  ambiguous: 'Several methods fit. The evidence does not distinguish them.',
  uncovered: 'The current evidence rules out the methods in this preview.',
  closed: 'This board is at a game boundary.',
  stale: 'Waiting for a current observation.',
  unscoped: 'The command and its subject need to be identified.',
};

function actionLabel(action: AgentAction): string {
  return action.id === 6 ? `Click at ${boardPixelLocation(action.data.x, action.data.y)}` : commands[action.id]!;
}

function selectPerspective(panel: HTMLElement, selected: HTMLButtonElement): void {
  selected.removeAttribute('data-sic-unread');
  selected.removeAttribute('aria-description');
  for (const tab of selected.closest('[data-sic-tabs]')!.querySelectorAll<HTMLButtonElement>('[role="tab"]')) {
    const active = tab === selected;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    panel.querySelector<HTMLElement>(`#${tab.getAttribute('aria-controls')}`)!.hidden = !active;
  }
}

const discoveryBadgeState = new WeakMap<HTMLElement, { game: string; roles: number; evidence: string }>();

function markDiscoveryTabs(panel: HTMLElement, board: GameObservation | null, returns: readonly DirectionalReturn[]): void {
  if (!board) return;
  const roles = readSpriteRoles(board.gameCode).reduce((count, sprite) => count + sprite.roles.length, 0);
  const newest = [...returns].reverse().find(item => item.contactDiscoveries || explorationOutcome(item.nativeCheck?.reason));
  const evidence = newest ? `${newest.sessionId}:${newest.sequence}` : '';
  const previous = discoveryBadgeState.get(panel);
  discoveryBadgeState.set(panel, { game: board.gameCode, roles, evidence });
  if (previous?.game !== board.gameCode) {
    for (const item of panel.querySelectorAll('[data-sic-unread]')) { item.removeAttribute('data-sic-unread'); item.removeAttribute('aria-description'); }
    return;
  }
  if (roles <= previous.roles && (!evidence || evidence === previous.evidence)) return;
  for (const item of panel.querySelectorAll<HTMLElement>('[role="tab"]')) {
    item.dataset.sicUnread = '';
    item.setAttribute('aria-description', 'New findings');
  }
}

function filterClickRows(panel: HTMLElement): void {
  const selectedLevel = panel.querySelector<HTMLSelectElement>('[data-sic-level]')!.value;
  for (const row of panel.querySelectorAll<HTMLElement>('[data-sic-returns] [data-level]')) {
    row.hidden = selectedLevel !== '' && row.dataset.level !== selectedLevel;
  }
}

export function bindSicPerspectives(panel: HTMLElement): void {
  for (const tabList of panel.querySelectorAll<HTMLElement>('[data-sic-tabs]')) {
    const tabs = [...tabList.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    for (const tab of tabs) tab.addEventListener('click', () => selectPerspective(panel, tab));
    tabList.addEventListener('keydown', event => {
      const index = tabs.findIndex(tab => tab === event.target);
      if (index < 0) return;
      let next: number;
      switch (event.key) {
        case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
        case 'ArrowRight': next = (index + 1) % tabs.length; break;
        case 'Home': next = 0; break;
        case 'End': next = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      tabs[next]!.focus();
      selectPerspective(panel, tabs[next]!);
    });
  }
  panel.querySelector('[data-sic-level]')!.addEventListener('change', () => filterClickRows(panel));
}

function showReturn(panel: HTMLElement, receipt: NativeClickReturn): void {
  selectPerspective(panel, panel.querySelector<HTMLButtonElement>('#sic-perceptions-tab')!);
  panel.querySelector<HTMLSelectElement>('[data-sic-level]')!.value = String(receipt.fromLevel);
  filterClickRows(panel);
  panel.querySelector<HTMLElement>(`[data-sic-return-sequence="${receipt.sequence}"]`)?.focus();
}

function describeClickReturn(receipt: NativeClickReturn): [string, string] {
  const target = receipt.target;
  const before = target
    ? `Before: ${target.pixels} pixels in palette color ${target.palette} at the click point.`
    : 'Before: no visible region identified at the click point.';
  if (receipt.boundary) return [before, receipt.fromLevel !== receipt.toLevel
    ? `After: the game advanced to level ${receipt.toLevel}. The local effect is uncertain across this boundary.`
    : 'After: the game reported a boundary. The local effect is uncertain.'];
  if (!target) return [before, 'After: the local effect could not be measured.'];
  if (receipt.sameSupport && receipt.atPointAfter && receipt.atPointAfter.palette !== target.palette) {
    return [before, `After: palette color ${receipt.atPointAfter.palette}, with the same shape and position.`];
  }
  return [before, receipt.changedTargetPixels
    ? `After: ${receipt.changedTargetPixels} of ${target.pixels} pixels changed. The resulting region could not be matched exactly.`
    : 'After: the region kept the same visible pixels.'];
}

function paragraph(value: string): HTMLParagraphElement {
  const text = document.createElement('p');
  text.textContent = value;
  return text;
}

function renderFrames(
  frames: readonly (readonly [string, NativeRows | null])[],
  palette: readonly string[],
  point?: NativePoint,
): HTMLElement {
  const group = document.createElement('div');
  group.className = 'sic-sprites';
  for (const [label, rows] of frames) {
    if (!rows?.length) continue;
    const figure = document.createElement('figure');
    const canvas = document.createElement('canvas');
    canvas.width = rows[0]!.length;
    canvas.height = rows.length;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;
    rows.forEach((row, y) => row.forEach((value, x) => {
      ctx.fillStyle = palette[value] ?? '#000';
      ctx.fillRect(x, y, 1, 1);
    }));
    const caption = document.createElement('figcaption');
    caption.textContent = label;
    const image = document.createElement('div');
    image.className = 'sic-sprite';
    image.setAttribute('role', 'img');
    image.setAttribute('aria-label', label);
    image.append(canvas);
    if (point) {
      const marker = document.createElement('span');
      marker.style.left = `${(point[0] + 0.5) / canvas.width * 100}%`;
      marker.style.top = `${(point[1] + 0.5) / canvas.height * 100}%`;
      image.append(marker);
    }
    figure.append(image, caption);
    group.append(figure);
  }
  return group;
}

function renderClickPreview(receipt: NativeClickReturn, palette: readonly string[]): HTMLElement | null {
  const preview = receipt.preview;
  if (!preview) return null;
  const group = renderFrames([['Before', preview.before], ['After', preview.after]], palette, preview.point);
  const changes = receipt.otherChanges;
  if (!changes?.regionCount) return group;
  const details = document.createElement('details');
  const title = document.createElement('summary');
  title.textContent = `Other changes in the same return · ${changes.regionCount} ${changes.regionCount === 1 ? 'region' : 'regions'}`;
  details.append(title);
  const note = document.createElement('p');
  note.textContent = `${changes.totalPixels} changed pixels outside the clicked box. The largest ${changes.samples.length} regions are shown. Their link to the click is uncertain.`;
  details.append(note);
  for (const sample of changes.samples) {
    const [x, y] = sample.box;
    const label = document.createElement('p');
    label.textContent = `Region at (${x}, ${y}) · ${sample.pixels} changed pixels`;
    details.append(label, renderFrames([['Before', sample.before], ['After', sample.after]], palette));
  }
  const section = document.createElement('div');
  section.append(group, details);
  return section;
}

function drawProjectedMove(image: Element, { from, to }: NativeProjectedMove): void {
  const board = image.querySelector('canvas')!;
  const overlay = document.createElement('canvas'), scale = 12;
  overlay.className = 'sic-projected-move';
  overlay.width = board.width * scale;
  overlay.height = board.height * scale;
  overlay.setAttribute('aria-hidden', 'true');
  const ctx = overlay.getContext('2d');
  if (!ctx) return;
  const x = (from[0] + 0.5) * scale, y = (from[1] + 0.5) * scale;
  const tx = (to[0] + 0.5) * scale, ty = (to[1] + 0.5) * scale;
  const dx = tx - x, dy = ty - y, length = Math.hypot(dx, dy);
  if (length === 0) return;
  const ux = dx / length, uy = dy / length, wing = Math.min(length / 4, 18);
  ctx.strokeStyle = '#fff';
  ctx.shadowColor = '#171b21';
  ctx.shadowBlur = 7;
  ctx.lineWidth = Math.min(length / 7, 5);
  ctx.setLineDash([wing, wing * 0.65]);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(tx, ty);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(tx - wing * (ux + uy), ty - wing * (uy - ux));
  ctx.lineTo(tx, ty);
  ctx.lineTo(tx - wing * (ux - uy), ty - wing * (uy + ux));
  ctx.stroke();
  image.append(overlay);
}

function renderFocusedFrames(frames: Parameters<typeof renderFrames>[0], focus: NonNullable<ResolutionStep['decisionBoard']>['focus'],
  palette: readonly string[], move?: NativeProjectedMove): HTMLElement {
  const group = renderFrames(frames, palette);
  const images = [...group.querySelectorAll('.sic-sprite')];
  if (!images.length) return group;
  const legend = document.createElement('ul');
  legend.className = 'sic-board-focus-legend';
  for (const [index, { label, box: [l, t, r, b] }] of focus.entries()) {
    const item = document.createElement('li');
    item.className = 'sic-board-focus';
    item.dataset.focus = String(index);
    item.textContent = label;
    legend.append(item);
    for (const image of images) {
      const { width, height } = image.querySelector('canvas')!;
      const outline = document.createElement('div');
      outline.className = 'sic-board-focus';
      outline.dataset.focus = String(index);
      outline.setAttribute('aria-hidden', 'true');
      outline.style.left = `${l / width * 100}%`;
      outline.style.top = `${t / height * 100}%`;
      outline.style.width = `${(r - l + 1) / width * 100}%`;
      outline.style.height = `${(b - t + 1) / height * 100}%`;
      image.append(outline);
    }
  }
  if (images.length === 1) {
    const caption = group.querySelector('figcaption');
    caption?.replaceChildren(legend);
    if (move) {
      drawProjectedMove(images[0]!, move);
      caption?.append(document.createTextNode(move.label + ' · dashed arrow on the board before the command.'));
    }
    group.classList.add('sic-resolution-decision-board');
  } else {
    group.append(legend);
    group.classList.add('sic-resolution-board-comparison');
  }
  return group;
}

function openInformation(panel: HTMLElement, subtab: string): void {
  const parent = panel.querySelector<HTMLButtonElement>('#sic-information-tab')!;
  const selected = panel.querySelector<HTMLButtonElement>(`#${subtab}-tab`)!;
  selectPerspective(panel, parent);
  selectPerspective(panel, selected);
  selected.focus();
}

function renderMechanisms(panel: HTMLElement, groups: ReturnType<typeof summarizeDirections>,
  returns: readonly DirectionalReturn[], palette: readonly string[], level: number | undefined): void {
  const container = panel.querySelector<HTMLElement>('[data-sic-mechanisms]')!;
  const title = document.createElement('h4');
  title.textContent = 'Mechanisms observed in this session';
  const intro = document.createElement('p');
  const repeated = groups.filter(group => group.repeated);
  intro.textContent = repeated.length ? 'Matching returns support these effects. Object roles and general rules are still open.'
    : 'No repeated mechanism yet. Effects are built from the current session’s returns.';
  container.replaceChildren(title, intro);
  const contact = latestContactReturn(returns, level);
  if (contact?.contactDiscoveries?.mechanisms.length) {
    intro.textContent = 'Interactions from the observed command return. Each link shows its status and evidence.';
    const relations = document.createElement('ul');
    relations.className = 'sic-discovery-list';
    const foothold = observedFoothold(returns, contact);
    for (const mechanism of contact.contactDiscoveries.mechanisms) {
      const row = document.createElement('li'), explanation = document.createElement('p');
      const verified = mechanism.to === 'actor foothold' ? foothold : null;
      explanation.textContent = verified ? 'Observed · The actor can stand on the transformed cell.' : `${mechanism.status} · ${mechanism.relation}`;
      row.append(renderMechanismSprites([mechanism.from, mechanism.sprites[0]], [mechanism.to, mechanism.sprites[1]], palette), explanation,
        verified ? contactEvidenceLink(panel, verified, 'View foothold evidence', 0)
        : contactEvidenceLink(panel, contact, 'View evidence', mechanism.proof));
      relations.append(row);
    }
    for (const { manipulation: motion, sequence, toLevel } of returns) {
      if (!motion || toLevel !== level) continue;
      const row = document.createElement('li'), detail = document.createElement('details'), summary = document.createElement('summary');
      const floor = contact.contactDiscoveries.floor;
      const target = openContactProfile(motion.before, floor, palette).length ? openContactName(motion.before, floor, palette) : 'Moved piece';
      summary.textContent = 'Before and after';
      detail.append(summary, renderFrames([['Before', motion.evidence.before], ['After', motion.evidence.after]], palette));
      row.append(renderMechanismSprites([motion.actor.label, motion.actor.before], [target, motion.before], palette),
        paragraph(`Observed · action ${sequence} · ${motion.actor.label} demonstrated ${motion.kind} capacity.`), detail);
      relations.append(row);
    }
    container.append(relations);
  }
  for (const group of groups) {
    const block = document.createElement('div');
    block.className = 'sic-effect-row';
    const label = document.createElement('strong');
    label.textContent = `${commands[group.command]} · ${group.repeated ? 'Repeated translation' : 'Observed returns'}`;
    const effect = document.createElement('p');
    effect.textContent = `${group.moved} translations${group.repeated ? ` of (${group.shift}) px` : ''}; ${group.stationary} stationary and ${group.unresolved} unresolved.`;
    const link = document.createElement('button');
    link.type = 'button';
    link.className = 'sic-evidence-link';
    link.textContent = 'See command comparisons';
    link.addEventListener('click', () => openInformation(panel, 'sic-effects'));
    block.append(label, effect, link);
    container.append(block);
  }
  const targets = compareDirectionTargets(returns);
  const targetSection = panel.querySelector<HTMLElement>('[data-sic-targets]')!;
  targetSection.hidden = !targets.length;
  targetSection.replaceChildren();
  if (!targets.length) return;
  const heading = document.createElement('h4');
  heading.textContent = 'Where movement succeeds or stays blocked';
  const note = document.createElement('p');
  note.textContent = 'Grouped by the colors visible in the target before the command. This comparison does not by itself establish a rule.';
  targetSection.append(heading, note);
  for (const group of targets.slice(0, 6)) {
    const block = document.createElement('div');
    const label = document.createElement('p');
    label.textContent = `Colors ${group.colors.join(', ')} · ${group.moved} moved · ${group.stationary} stationary`;
    block.append(label, renderFrames([
      ['Target before movement', group.movedExample?.translation?.targetBefore ?? null],
      ['Target before no movement', group.stationaryExample?.stationary?.ahead ?? null],
    ], palette));
    targetSection.append(block);
  }
}

function renderMechanismSprites(from: readonly [string, NativeRows], to: readonly [string, NativeRows], palette: readonly string[]): HTMLElement {
  const group = renderFrames([from, to], palette);
  group.classList.add('sic-mechanism-sprites');
  const arrow = document.createElement('span');
  arrow.textContent = '→';
  arrow.setAttribute('aria-hidden', 'true');
  group.firstElementChild?.after(arrow);
  return group;
}

function renderFrameRoleHypotheses(panel: HTMLElement, board: GameObservation | null, palette: readonly string[],
  returns: readonly DirectionalReturn[]): void {
  const section = panel.querySelector<HTMLElement>('[data-sic-frame-roles]')!;
  const assignedSection = panel.querySelector<HTMLElement>('[data-sic-assigned-roles]')!;
  const grid = board?.enginePerceptions?.grid;
  const roles = board && grid ? proposeFrameRoles(board.frame, palette, grid) : null;
  const list = section.querySelector<HTMLElement>('[data-sic-role-sprites]')!;
  const assigned = assignedSection.querySelector<HTMLElement>('[data-sic-assigned-sprites]')!;
  const opened = new Set([...assigned.querySelectorAll<HTMLDetailsElement>('details[open]')].map(item => item.dataset.roleProof));
  list.replaceChildren();
  assigned.replaceChildren();
  section.hidden = assignedSection.hidden = true;
  if (!board) return;
  rememberBoardSprites(board);
  const sprites = readSpriteRoles(board.gameCode);
  const latestAction = [...returns].reverse().find(item => item.toLevel === board.level)?.sequence ?? 0;
  const floor = latestContactReturn(returns, board.level)?.contactDiscoveries?.floor ?? roles?.floor?.color;
  section.hidden = !sprites.length;
  assignedSection.hidden = !sprites.length;
  const fingerprint = (pixels: NativeRows) => pixels.map(row => row.join(',')).join('/');
  const hypotheses = new Map<string, string>();
  if (roles && grid) {
    const swatch = (color: number) => Array.from({ length: grid.cellHeightPx }, () => Array<number>(grid.cellWidthPx).fill(color));
    if (roles.floor) hypotheses.set(fingerprint(swatch(roles.floor.color)), 'Floor candidate');
    if (roles.wall) hypotheses.set(fingerprint(swatch(roles.wall.color)), 'Wall candidate');
    for (const motif of roles.objects) hypotheses.set(fingerprint(motif.pixels), roles.cursor?.motif === motif ? 'Active cursor candidate'
      : roles.selectable.includes(motif) ? 'Selectable actor candidate' : 'Object candidate');
  }
  for (const sprite of sprites) {
    const item = document.createElement('li'), levels = document.createElement('p');
    const proofs = sprite.roles.filter(proof => proof.level !== board.level || proof.action <= latestAction);
    const role = proofs.find(proof => proof.name.includes(' capacity'))?.name ?? proofs[0]?.name;
    const sides = floor === undefined ? [] : openContactProfile(sprite.pixels, floor, palette);
    levels.textContent = `Seen on ${sprite.levels.length === 1 ? 'level' : 'levels'} ${sprite.levels.join(', ')}`;
    item.append(renderFrames([[role ?? sprite.overlay ?? (sides.length && floor !== undefined
      ? openContactName(sprite.pixels, floor, palette) : hypotheses.get(sprite.key)) ?? 'Recorded sprite', sprite.pixels]], palette), levels);
    if (sides.length) {
      if (!role) item.append(paragraph('Hypothesis · occupiable or movable?'));
      item.append(paragraph(`The sprite leaves floor visible along the ${sides.join(' and ')} edges.`));
    }
    for (const proof of proofs) {
      const details = document.createElement('details'), summary = document.createElement('summary');
      details.dataset.roleProof = `${sprite.key}:${proof.level}:${proof.action}:${proof.name}`;
      details.open = opened.has(details.dataset.roleProof);
      summary.textContent = `${proof.name} · level ${proof.level}, action ${proof.action} (${proof.command})`;
      details.append(summary, renderFrames([['Before', proof.before], ['After', proof.after]], palette));
      item.append(details);
    }
    (role ? assigned : list).append(item);
  }
  if (!assigned.children.length) assigned.append(Object.assign(document.createElement('li'), { textContent: 'Run an experiment to verify a role.' }));
}

function renderRoles(panel: HTMLElement, returns: readonly DirectionalReturn[], palette: readonly string[], level: number | undefined): void {
  const container = panel.querySelector<HTMLElement>('[data-sic-roles]')!;
  container.hidden = !panel.querySelector<HTMLElement>('[data-sic-frame-roles]')!.hidden;
  if (container.hidden) return;
  const title = document.createElement('h4');
  title.textContent = 'Roles under discovery';
  const local = returns.filter(item => item.fromLevel === level && item.toLevel === level);
  const latest = [...local].reverse().find(item => item.translation || item.stationary);
  const note = document.createElement('p');
  note.textContent = latest ? 'These roles describe what the sprites did in the observed return. Their game-specific meaning is still open.'
    : 'No role verified by a command return on this level yet.';
  container.replaceChildren(title, note);
  const rotation = [...local].reverse().find(item => item.rotation);
  if (rotation?.rotation) {
    const label = document.createElement('strong');
    label.textContent = `Rotation changer · observed at action ${rotation.sequence}`;
    container.append(label, renderFrames([
      ['Tile entered', rotation.rotation.tile], ['Indicator before', rotation.rotation.before], ['Indicator after', rotation.rotation.after],
    ], palette));
  }
  if (!latest) return;
  container.append(renderFrames([
    ['Tracked sprite', latest.translation?.sprite ?? latest.stationary?.sprite ?? null],
    ['Approached area', latest.translation?.targetBefore ?? latest.stationary?.ahead ?? null],
    ['Other changed region', latest.changes?.samples[0]?.after ?? null],
  ], palette));
}

function renderOfflineReview(panel: HTMLElement, level: number | null, palette: readonly string[]): void {
  const mechanisms = panel.querySelector<HTMLElement>('[data-sic-mechanism-review]')!;
  const roles = panel.querySelector<HTMLElement>('[data-sic-role-review]')!;
  const key = level ? `${level}:${palette.join(',')}` : 'hidden';
  if (mechanisms.dataset.review === key) return;
  mechanisms.dataset.review = key;
  mechanisms.replaceChildren();
  roles.replaceChildren();
  if (!level) return;
  const review = (title: string) => {
    const box = document.createElement('details');
    box.className = 'sic-observations';
    const label = document.createElement('summary');
    label.textContent = title;
    const source = document.createElement('p');
    source.textContent = 'Offline evidence from earlier LS20 runs and controlled trials. It does not initialize the current discovery session.';
    box.append(label, source);
    return box;
  };
  const mechanismReview = review('Offline review · Directions');
  const directions = document.createElement('ul');
  const words: Record<number, string> = { 1: 'up', 2: 'down', 3: 'left', 4: 'right' };
  for (const item of ls20Directions.commands) {
    const row = document.createElement('li');
    row.textContent = `${commands[item.command]}: 5 px ${words[item.command]} when matched · ${item.moved} moves, ${item.stationary} stationary, ${item.unresolved} unresolved or boundary.`;
    directions.append(row);
  }
  const contrast = document.createElement('p');
  const open = ls20Directions.targets.find(group => group.colors.length === 1 && group.colors[0] === 3);
  const closed = ls20Directions.targets.find(group => group.colors.length === 1 && group.colors[0] === 4);
  contrast.textContent = `${ls20Directions.count} directional returns. A plain color-3 target moved in ${open?.moved} cases; a plain color-4 target was stationary in ${closed?.stationary} cases. The cropped examples are two consecutive Up returns on level ${ls20Directions.example.level}.`;
  mechanismReview.append(directions, contrast, renderFrames([
    ['Tracked sprite', ls20Directions.example.sprite], ['Target · moved', ls20Directions.example.movedTarget],
    ['Target · no movement', ls20Directions.example.blockedTarget],
  ], palette));
  mechanisms.append(mechanismReview);
  const rotation = ls20ShapeExit.rotations.find(sample => sample.level === level);
  if (rotation) {
    const rotationReview = review(`Level ${level} · Rotation changer evidence`);
    const note = document.createElement('p');
    note.textContent = `Recorded action ${rotation.action} changed orientation while the shape and color stayed the same. There is no shape changer on this level.`;
    rotationReview.append(note, renderFrames([
      ['Rotation changer', rotation.tile], ['Indicator before', rotation.before], ['Indicator after', rotation.after],
    ], palette));
    roles.append(rotationReview);
  }
  if (level !== ls20ShapeExit.summary.shapeLevel) return;
  const shape = document.createElement('p');
  const run = ls20ShapeExit.sameRun;
  shape.textContent = `Level 4 replay: the shape changes on action ${run.shapeAction} and stays the same until action ${run.exitAction} advances to level ${run.resultLevel}. The color was adjusted separately (actions ${run.colorActions.join(', ')}).`;
  mechanismReview.append(shape);
  const roleReview = review('Level 4 only · Shape changer and exit evidence');
  const inference = document.createElement('p');
  const publicReview = ls20ShapeExit.publicReview;
  inference.textContent = `From public returns alone: ${publicReview.changer ? 'a candidate appearance changer' : 'no appearance changer localized'} and ${publicReview.exit ? 'an exit candidate at the level transition' : 'no exit localized'}. ${publicReview.otherAppearanceCandidates} other appearance changes were also proposed. This evidence does not yet distinguish shape, color and rotation reliably.`;
  roleReview.append(inference);
  const sprites = ls20ShapeExit.sprites;
  const link = document.createElement('button');
  link.type = 'button';
  link.className = 'sic-evidence-link';
  link.textContent = 'See the shape matching mechanism';
  link.addEventListener('click', () => { openInformation(panel, 'sic-mechanisms'); mechanismReview.open = true; });
  const roleCards = document.createElement('ul');
  for (const [name, description, previews] of [
    ['Moving sprite', 'Moves in the direction requested if the next position allows it.', [['Observed sprite', sprites.mover]]],
    ['Shape changer', 'Crossing this tile changes the shape shown in the indicator.', [
      ['Tile', sprites.plate], ['Indicator before', sprites.before], ['Indicator after', sprites.after]]],
    ['Exit and required shape', 'The exit tests shape, color and orientation. The shape changer supplies the shape part of that match.', [
      ['Exit', sprites.exit], ['Required shape', sprites.target]]],
  ] as const) {
    const row = document.createElement('li');
    const label = document.createElement('strong');
    label.textContent = name;
    const copy = document.createElement('p');
    copy.textContent = description;
    row.append(label, copy, renderFrames(previews, palette));
    roleCards.append(row);
  }
  const candidates = renderFrames([
    ['Public candidate · appearance changer', publicReview.changer?.sprite ?? null],
    ['Public candidate · exit', publicReview.exit?.sprite ?? null],
  ], palette);
  roleReview.append(candidates, roleCards, link);
  roles.append(roleReview);
}

function renderCardComparisons(panel: HTMLElement, palette: readonly string[], stck: boolean): void {
  const section = panel.querySelector<HTMLElement>('[data-sic-card-test]')!;
  section.hidden = !stck;
  const container = panel.querySelector<HTMLElement>('[data-sic-card-test-cases]')!;
  const key = stck ? palette.join(',') : 'hidden';
  if (container.dataset.palette === key) return;
  container.dataset.palette = key;
  container.replaceChildren();
  if (!stck) return;
  const method = document.createElement('p');
  method.textContent = 'Offline test: two copies of the same game state run Space. Only the outlined card differs. The paired images are aligned by phase of that instruction.';
  container.append(method);
  const phases = ['Before the card', 'Wind-up', 'Attempted move', 'End of this card'];
  const coord = (point: readonly number[]) => `(${point.join(', ')})`;
  for (const pair of stckCardComparisons) {
    const block = document.createElement('details');
    block.open = pair.id === 'two-directions';
    const title = document.createElement('summary');
    title.textContent = `Level ${pair.level} · Card ${pair.rank} from bottom · ${pair.id === 'blocked' ? 'Movement vs. no movement' : 'Two directions from the same cell'}`;
    const note = document.createElement('p');
    note.textContent = `Same cell before the card: ${coord(pair.origin)}. The replacement changes the immediate result from ${coord(pair.baseline.destination)} to ${coord(pair.variant.destination)} (row, column).`;
    const select = document.createElement('select');
    select.setAttribute('aria-label', `Level ${pair.level} · Compared phase`);
    phases.forEach((label, index) => select.add(new Option(label, String(index))));
    select.selectedIndex = 2;
    const controls = document.createElement('div');
    controls.className = 'sic-animation-controls';
    controls.append(select);
    const body = document.createElement('div');
    body.className = 'sic-animation-evidence';
    const render = () => {
      body.replaceChildren();
      for (const [label, variant] of [['Original', pair.baseline], ['One card replaced', pair.variant]] as const) {
        const side = document.createElement('div');
        const heading = document.createElement('strong');
        heading.textContent = `${label} · ${variant.card}`;
        const program = document.createElement('div');
        program.className = 'sic-program';
        program.setAttribute('aria-label', 'Program in order from bottom to top');
        variant.program.forEach((card, index) => {
          const item = document.createElement('span');
          item.textContent = card;
          if (index + 1 === pair.rank) {
            item.dataset.sicChangedCard = '';
            item.setAttribute('aria-label', `Compared card: ${card}`);
          }
          program.append(item);
        });
        const frame = variant.frames[select.selectedIndex]!;
        const position = document.createElement('p');
        position.textContent = `Player cell: ${coord(frame.position)}`;
        side.append(heading, program, renderFrames([
          ['Compared card', frame.focus], ['Board near the starting cell', frame.board], ['Player', frame.player],
        ], palette), position);
        body.append(side);
      }
    };
    select.addEventListener('change', render);
    render();
    block.append(title, note, controls, body);
    container.append(block);
  }
  const scope = document.createElement('p');
  scope.textContent = 'Attribution stops at the end of the replaced card. Later instructions and flashes can also differ; the test does not assign each later change directly to that card.';
  container.append(scope);
}

function renderTowerEffects(panel: HTMLElement, palette: readonly string[], stck: boolean): void {
  const section = panel.querySelector<HTMLElement>('[data-sic-tower-test]')!;
  section.hidden = !stck;
  const container = panel.querySelector<HTMLElement>('[data-sic-tower-test-cases]')!;
  const key = stck ? palette.join(',') : 'hidden';
  if (container.dataset.palette === key) return;
  container.dataset.palette = key;
  container.replaceChildren();
  if (!stck) return;
  const intro = document.createElement('p');
  intro.textContent = 'Controlled STCK board: identical terrain and towers, with one card changed. The cyan control left all five towers unchanged during its instruction. Only the player instruction is compared, before any opponent acts.';
  container.append(intro);
  const coord = (point: readonly number[]) => `(${point.join(', ')})`;
  for (const trial of stckTowerEffects) {
    const block = document.createElement('details');
    const title = document.createElement('summary');
    const attack = trial.card === 'red';
    title.textContent = attack ? 'Red · Attack neighbouring towers' : 'Pink · Push neighbouring towers';
    const overview = document.createElement('p');
    overview.textContent = attack
      ? 'The four neighbours, including the diagonal, lose their top card without moving. A tower that loses its last card disappears. The distant tower is unchanged.'
      : 'A free floor allows one step away. Missing floor and an occupied destination block the push. A pushed tower disappears if it falls into a hole. The distant tower is unchanged.';
    const controls = document.createElement('div');
    controls.className = 'sic-animation-controls';
    const select = document.createElement('select');
    select.setAttribute('aria-label', attack ? 'Attack phase' : 'Push phase');
    ['Before the card', 'Effect during the flash', 'After the card'].forEach((phase, i) => select.add(new Option(phase, String(i))));
    select.selectedIndex = 2;
    controls.append(select);
    const body = document.createElement('div');
    const render = () => {
      const phase = select.selectedIndex;
      const frame = trial.frames[phase]!;
      body.replaceChildren(renderFrames([['Selected card', frame.focus], ['Nearby board', frame.board]], palette));
      const towers = document.createElement('ul');
      for (const tower of trial.towers) {
        const row = document.createElement('li');
        const label = document.createElement('strong');
        label.textContent = tower.condition;
        const before = tower.frames[0]!, after = tower.frames[phase]!;
        const status = document.createElement('p');
        status.textContent = phase === 0 ? `${coord(before.cell)} · ${before.cards} card(s)`
          : `${coord(before.cell)} → ${coord(after.cell)} · ${before.cards} → ${after.cards} cards`
            + (!after.alive ? ' · Tower gone' : ' · Tower remains');
        row.append(label, status, renderFrames(phase ? [['Before', before.sprite], ['Selected phase', after.sprite]]
          : [['Before', before.sprite]], palette));
        towers.append(row);
      }
      body.append(towers);
    };
    select.addEventListener('change', render);
    render();
    block.append(title, overview, controls, body);
    container.append(block);
  }
}

function renderSpaceFramePicker(receipt: SpaceReturn, palette: readonly string[], board: boolean): HTMLElement {
  const player = document.createElement('div');
  player.className = 'sic-animation-player';
  const controls = document.createElement('div');
  controls.className = 'sic-animation-controls';
  const previous = document.createElement('button');
  previous.type = 'button';
  previous.textContent = 'Previous frame';
  const next = document.createElement('button');
  next.type = 'button';
  next.textContent = 'Next frame';
  const select = document.createElement('select');
  select.setAttribute('aria-label', 'Animation frame');
  for (let index = 0; index <= receipt.frameCount; index++) {
    select.add(new Option(index === 0 ? 'Before Space' : `Frame ${index} / ${receipt.frameCount}`, String(index)));
  }
  controls.append(previous, select, next);
  const body = document.createElement('div');
  const render = () => {
    const index = Number(select.value);
    const frame = receipt.frames[index - 1];
    previous.disabled = index === 0;
    next.disabled = index === receipt.frameCount;
    body.replaceChildren();
    if (board) {
      const images: [string, NativeRows][] = frame
        ? [[index === 1 ? 'Before Space' : `Frame ${index - 1}`, receipt.frames[index - 2]?.rows ?? receipt.before],
          [`Frame ${index}`, frame.rows]]
        : [['Before Space', receipt.before]];
      body.append(renderFrames(images, palette));
    }
    const note = document.createElement('p');
    note.setAttribute('role', 'status');
    note.textContent = !frame ? 'Board before execution.'
      : frame.boundary ? 'Level transition or reset. Sprite identities are not carried across this frame.'
      : frame.obscured ? 'A full-board flash hides the towers. Sprite matches are paused.'
      : `${frame.changedFromPrevious} pixels changed since the previous image; ${frame.changedFromBefore} differ from before Space.`;
    body.append(note);
    if (!frame || frame.boundary || frame.obscured) return;
    const evidence = document.createElement('div');
    evidence.className = 'sic-animation-evidence';
    const focus = document.createElement('div');
    const focusLabel = document.createElement('strong');
    focusLabel.textContent = 'Highlighted in the program';
    focus.append(focusLabel);
    if (frame.focus.length) {
      focus.append(renderFrames(frame.focus.map(item => [`Card ${item.rank} from bottom`, item.rows] as const), palette));
      if (frame.focus.length > 1) {
        const ambiguous = document.createElement('p');
        ambiguous.textContent = 'Several cards are highlighted. The exact card in focus is uncertain.';
        focus.append(ambiguous);
      }
    } else {
      const empty = document.createElement('p');
      empty.textContent = 'No card highlight detected in this frame.';
      focus.append(empty);
    }
    const effects = document.createElement('div');
    const label = document.createElement('strong');
    label.textContent = 'What moved or changed in the same frame';
    effects.append(label);
    for (const sprite of frame.sprites) {
      const effect = document.createElement('p');
      const name = sprite.kind === 'player' ? 'Player' : 'Opponent';
      const where = (item: typeof sprite.before) => item ? `(${item.anchor.join(', ')})` : '—';
      effect.textContent = `${name} #${sprite.track} · ${sprite.effect} · ${where(sprite.before)} → ${where(sprite.after)}`;
      effects.append(effect, renderFrames([['Previous', sprite.before?.rows ?? null], ['Now', sprite.after?.rows ?? null]], palette));
    }
    if (!frame.sprites.length) {
      const empty = document.createElement('p');
      empty.textContent = 'No tracked tower changed in this frame.';
      effects.append(empty);
    }
    if (frame.regions?.samples.length) {
      const details = document.createElement('details');
      details.open = !frame.sprites.length;
      const title = document.createElement('summary');
      title.textContent = `Changed board regions · ${frame.regions.regionCount}`;
      details.append(title);
      for (const sample of frame.regions.samples) {
        const position = document.createElement('p');
        position.textContent = `Region at (${sample.box[0]}, ${sample.box[1]}) · ${sample.pixels} pixels`;
        details.append(position, renderFrames([['Previous', sample.before], ['Now', sample.after]], palette));
      }
      effects.append(details);
    }
    evidence.append(focus, effects);
    const relation = document.createElement('p');
    relation.textContent = 'Aligned by frame. A highlight can coincide with a movement or flash; the link is observational.';
    body.append(evidence, relation);
  };
  previous.addEventListener('click', () => { select.selectedIndex--; render(); });
  next.addEventListener('click', () => { select.selectedIndex++; render(); });
  select.addEventListener('change', render);
  select.selectedIndex = Math.max(0, receipt.frames.find(frame => frame.focus.length && frame.sprites.length)?.index ?? 1);
  render();
  player.append(controls, body);
  return player;
}

function renderSpaceReturns(panel: HTMLElement, returns: readonly SpaceReturn[], palette: readonly string[], stck: boolean): void {
  panel.querySelector<HTMLElement>('[data-sic-space-perceptions]')!.hidden = returns.length === 0;
  panel.querySelector<HTMLElement>('[data-sic-space-information]')!.hidden = returns.length === 0;
  const empty = panel.querySelector<HTMLElement>('[data-sic-space-empty]')!;
  empty.hidden = returns.length > 0;
  empty.textContent = stck ? 'STCK’s detailed sprite tracking appears after the agent runs Space.' : '';
  if (!stck) empty.hidden = true;
  const frames = panel.querySelector<HTMLElement>('[data-sic-space-frames]')!;
  const facts = panel.querySelector<HTMLElement>('[data-sic-space-facts]')!;
  frames.replaceChildren();
  facts.replaceChildren();
  for (const receipt of [...returns].reverse()) {
    const heading = `Level ${receipt.fromLevel} · Action ${receipt.sequence} · ${receipt.frameCount} ${receipt.frameCount === 1 ? 'frame' : 'frames'}`;
    const group = document.createElement('details');
    group.open = receipt === returns.at(-1);
    const title = document.createElement('summary');
    title.textContent = heading;
    group.append(title);
    group.append(renderSpaceFramePicker(receipt, palette, true));
    frames.append(group);
    const row = document.createElement('li');
    const label = document.createElement('strong');
    label.textContent = heading;
    const summary = document.createElement('p');
    summary.textContent = `Compared with the board before Space, up to ${receipt.peakChange} pixels changed during the return and ${receipt.finalChange} differed on the last frame.`
      + (receipt.toLevel !== receipt.fromLevel ? ` The return reached level ${receipt.toLevel}.` : '');
    row.append(label, summary);
    const metrics = document.createElement('details');
    const caption = document.createElement('summary');
    caption.textContent = 'Pixels changed since the preceding frame';
    const changes = document.createElement('p');
    changes.textContent = receipt.frames.map(frame => `Frame ${frame.index}: ${frame.changedFromPrevious}`).join(' · ');
    metrics.append(caption, changes);
    row.append(renderSpaceFramePicker(receipt, palette, false), metrics);
    facts.append(row);
  }
}

function renderClickReturns(panel: HTMLElement, returns: readonly NativeClickReturn[], palette: readonly string[]): void {
  const levelFilter = panel.querySelector<HTMLSelectElement>('[data-sic-level]')!;
  const previous = levelFilter.value;
  const levels = [...new Set(returns.map(receipt => receipt.fromLevel))].sort((a, b) => a - b);
  levelFilter.replaceChildren(new Option('All observed levels', ''), ...levels.map(level => new Option(String(level))));
  levelFilter.value = levels.includes(Number(previous)) ? previous : '';
  panel.querySelector<HTMLElement>('[data-sic-level-filter]')!.hidden = levels.length < 2;
  panel.querySelector<HTMLElement>('[data-sic-returns-empty]')!.hidden = returns.length > 0;
  const list = panel.querySelector<HTMLUListElement>('[data-sic-returns]')!;
  list.replaceChildren(...[...returns].reverse().map(receipt => {
    const row = document.createElement('li');
    row.dataset.level = String(receipt.fromLevel);
    row.dataset.sicReturnSequence = String(receipt.sequence);
    row.tabIndex = -1;
    const heading = document.createElement('strong');
    heading.textContent = `Level ${receipt.fromLevel} · Action ${receipt.sequence} · Click at ${boardPixelLocation(...receipt.point)}`;
    row.append(heading);
    const preview = renderClickPreview(receipt, palette);
    if (preview) row.append(preview);
    for (const description of describeClickReturn(receipt)) {
      const line = document.createElement('p');
      line.textContent = description;
      row.append(line);
    }
    if (receipt.beforeContext) {
      const context = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = 'Before the click';
      const facts = document.createElement('dl');
      for (const [label, value] of describeClickContext(receipt.beforeContext)) {
        const term = document.createElement('dt');
        const description = document.createElement('dd');
        term.textContent = label;
        description.textContent = value;
        facts.append(term, description);
      }
      context.append(summary, facts);
      row.append(context);
    }
    return row;
  }));
  filterClickRows(panel);
}

function observedEffect(effect: ClickEffectCount): string {
  if (effect.kind === 'recolor') return `Changed to palette color ${effect.afterPalette} with the same shape and position`;
  if (effect.kind === 'unchanged') return 'Kept the same visible pixels';
  return 'Pixels changed. The resulting region could not be matched exactly';
}

function renderContextContrast(effects: readonly ClickEffectCount[]): HTMLElement {
  const context = document.createElement('details');
  context.className = 'sic-context-contrast';
  context.open = true;
  const heading = document.createElement('summary');
  heading.textContent = 'What differed before the clicks?';
  const { differences, missing } = contrastClickContexts(effects);
  const assessment = document.createElement('p');
  assessment.textContent = missing ? `Context missing for ${missing} ${missing === 1 ? 'return' : 'returns'}.`
    : differences.some(field => field.separates)
      ? 'Some measurements distinguish these returns. Their causal role is still unknown.'
      : 'The measured context does not separate the outcomes.';
  context.append(heading, assessment);
  const pairs = compareAboveColors(effects);
  const contrast = document.createElement('p');
  contrast.textContent = pairs.length
    ? `${pairs.length} matched ${pairs.length === 1 ? 'pair' : 'pairs'} with different colors above. Recoloring differed in ${pairs.filter(pair => pair.recolorDiffers).length}. This is a comparison of measured features.`
    : 'No pair isolates the colors above. Their predictive value is still unknown.';
  context.append(contrast);
  for (const { label, values, separates } of differences) {
    const line = document.createElement('p');
    const description = values.map((group, index) => {
      const levels = effects[index]!.levels.join(', ');
      return `Level ${levels} (${observedEffect(effects[index]!)}): ${group.join(' / ') || 'Unknown'}`;
    });
    line.textContent = `${label}${separates ? ' (separates these returns)' : ''} · ${description.join(' · ')}`;
    context.append(line);
  }
  return context;
}

function renderClickComparisons(panel: HTMLElement, evidence: ShadowView['clickEvidence'], palette: readonly string[]): void {
  const summary = panel.querySelector<HTMLElement>('[data-sic-comparison-summary]')!;
  const scope = panel.querySelector<HTMLElement>('[data-sic-comparison-scope]')!;
  const list = panel.querySelector<HTMLUListElement>('[data-sic-comparison-list]')!;
  if (!evidence) {
    summary.textContent = 'Run the agent to collect click returns for comparison.';
    scope.textContent = '';
    list.replaceChildren();
    return;
  }
  const repeated = evidence.comparisons.filter(group => group.status === 'repeated').length;
  const varied = evidence.comparisons.filter(group => group.status === 'varied').length;
  const pairs = evidence.comparisons.flatMap(group => compareAboveColors(group.effects));
  const counts = [
    repeated ? `${repeated} ${repeated === 1 ? 'pattern repeated' : 'patterns repeated'}` : 'No repeated pattern yet',
    varied ? `${varied} with different outcomes` : '',
  ].filter(Boolean);
  summary.textContent = counts.join(' · ');
  scope.textContent = [
    'Compared within this session by measured shape, starting color and click position within the region.',
    pairs.length ? `Across all groups, ${pairs.length} matched pairs differ only in the measured colors above. Recoloring differs in ${pairs.filter(pair => pair.recolorDiffers).length} pairs.`
      : 'No matched pairs vary only in the measured colors above.',
    'The role of the region and whether the result transfers to other situations remain uncertain.',
    evidence.boundaries ? `${evidence.boundaries} game boundary returns excluded.` : '',
    evidence.unidentified ? `${evidence.unidentified} clicks without a visible region excluded.` : '',
    evidence.omitted ? `${evidence.omitted} older clicks outside the retained window.` : '',
  ].filter(Boolean).join(' ');
  const labels = {
    repeated: 'Repeated observation',
    varied: 'Different outcomes',
    single: 'Seen once',
    unresolved: 'Effect uncertain',
  } as const;
  const rows = evidence.comparisons.map(({ example, status, effects, count }) => {
    const row = document.createElement('li');
    const heading = document.createElement('strong');
    const target = example.target!;
    const offset = [example.point[0] - target.box[0], example.point[1] - target.box[1]];
    heading.textContent = `${labels[status]} · ${count} ${count === 1 ? 'click' : 'clicks'}`;
    const condition = document.createElement('p');
    condition.textContent = `${target.pixels} px region · starting palette color ${target.palette} · click offset (${offset.join(', ')})`;
    row.append(heading, condition);
    if (status === 'varied') {
      const uncertainty = document.createElement('p');
      uncertainty.textContent = 'These visible conditions do not predict a single outcome.';
      row.append(uncertainty);
    }
    for (const effect of effects) {
      for (const level of effect.levels) {
        const receipts = effect.returns.filter(receipt => receipt.fromLevel === level);
        const line = document.createElement('div');
        line.className = 'sic-effect-row';
        const outcome = document.createElement('p');
        outcome.textContent = `Level ${level} · ${observedEffect(effect)} · ${receipts.length}×`;
        const inspect = document.createElement('button');
        inspect.type = 'button';
        inspect.className = 'sic-evidence-link';
        inspect.textContent = 'View return';
        inspect.setAttribute('aria-label', `View level ${level}, action ${receipts[0]!.sequence}, in Perceptions`);
        inspect.addEventListener('click', () => showReturn(panel, receipts[0]!));
        line.append(outcome);
        const preview = renderClickPreview(receipts[0]!, palette);
        if (preview) line.append(preview);
        line.append(inspect);
        row.append(line);
      }
    }
    if (status === 'varied') row.append(renderContextContrast(effects));
    return row;
  });
  list.replaceChildren(...rows);
}

function renderGameInformation(panel: HTMLElement, stck: boolean, ranks: readonly StckRankTrial[], view: ShadowView | null,
  groups: ReturnType<typeof summarizeDirections>, returns: readonly DirectionalReturn[]): void {
  const section = panel.querySelector<HTMLElement>('[data-sic-stack-rank]')!;
  section.hidden = !stck;
  if (stck) {
    panel.querySelector('[data-sic-stack-report]')!.textContent =
      'A click removes the selected card. At the top the slot empties; lower down, the card just above takes its place. Same-color cards can hide this shift.';
    const matched = ranks.filter(item => item.stackShiftMatched && item.actualColor === item.expectedColor).length;
    const last = ranks.at(-1);
    const description = last?.actual === 'same-color' ? 'the slot kept its color'
      : last?.actual === 'recolored' ? 'the slot changed color' : 'the slot emptied';
    panel.querySelector('[data-sic-stack-live]')!.textContent = last
      ? `In this session: ${matched}/${ranks.length} visible stack shifts matched. Latest: level ${last.level}, card ${last.rank} of ${last.depth} from the bottom; ${description}.`
      : 'No stack click observed in this session yet.';
  }
  const model = panel.querySelector<HTMLElement>('[data-sic-game-content]')!;
  const title = document.createElement('h4');
  title.textContent = 'Model under discovery';
  const provenance = document.createElement('p');
  provenance.textContent = 'Built from this session’s public observations.';
  model.replaceChildren(title, provenance);
  const observations = document.createElement('dl');
  const repeated = groups.filter(group => group.repeated);
  for (const [term, definition] of [
    ['Observed', view ? `${view.commands.length} available commands on the current board; ${returns.length} recorded returns.` : 'Waiting for a public board.'],
    ['Repeated', repeated.length ? repeated.map(group => `${commands[group.command]}: ${group.moved} matching translations`).join(' · ')
      : 'No repeated translation established yet.'],
    ['Still uncertain', 'What the sprites represent, what blocks a move, and what conditions explain other changes.'],
  ]) {
    const dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = term!;
    dd.textContent = definition!;
    observations.append(dt, dd);
  }
  model.append(observations);
}

function renderBoardAndDirection(panel: HTMLElement, observation: GameObservation | null, palette: readonly string[],
  needsRestart: boolean, returns: readonly DirectionalReturn[]): void {
  const board = observation?.frame;
  const grid = observation?.enginePerceptions?.grid;
  const size = panel.querySelector<HTMLElement>('[data-sic-frame-size]')!;
  const geometry = panel.querySelector<HTMLElement>('[data-sic-grid]')!;
  panel.querySelector<HTMLElement>('[data-sic-frame-size-label]')!.hidden = size.hidden = !board?.[0]?.length;
  panel.querySelector<HTMLElement>('[data-sic-grid-label]')!.hidden = geometry.hidden = !grid;
  size.textContent = board?.[0]?.length ? `${board[0].length} × ${board.length} px` : '';
  geometry.textContent = grid
    ? `${grid.columns} × ${grid.rows} cells · ${grid.cellWidthPx} × ${grid.cellHeightPx} px per cell · Origin (${grid.originXPx}, ${grid.originYPx})`
    : '';
  panel.querySelector('[data-sic-perception-scope]')!.textContent = needsRestart
    ? 'To collect agent returns, restart the native agent at level 1. You can inspect manual returns at this level.'
    : board ? 'Public board. Command meanings are verified separately.' : '';
  panel.querySelector('[data-sic-board-preview]')!.replaceChildren(renderFrames([['Settled board', board ?? null]], palette));
  const section = panel.querySelector<HTMLElement>('[data-sic-latest-direction]')!;
  const effect = panel.querySelector<HTMLElement>('[data-sic-direction-effect]')!;
  section.hidden = effect.hidden = returns.length === 0;
  if (!returns.length) return;
  const select = panel.querySelector<HTMLSelectElement>('[data-sic-direction-select]')!;
  const previous = select.value;
  const wasLatest = select.selectedIndex === 0;
  const label = (item: DirectionalReturn) => item.translation ? 'Sprite moved'
    : item.stationary ? 'Sprite stayed in place' : item.changes ? 'Movement unresolved' : 'Boundary';
  select.replaceChildren(...[...returns].reverse().map(item => new Option(
    `Level ${item.fromLevel} · Action ${item.sequence} · ${commands[item.command]} · ${label(item)}`, String(item.sequence))));
  if (!wasLatest && returns.some(item => String(item.sequence) === previous)) select.value = previous;
  const coordinates = (box: readonly number[]) => `(${box[0]}, ${box[1]})`;
  const render = () => {
    const item = returns.find(sample => String(sample.sequence) === select.value)!;
    const body = panel.querySelector<HTMLElement>('[data-sic-direction-sprites]')!;
    const summary = document.createElement('p');
    summary.textContent = item.translation
      ? `Matching sprite moved: ${coordinates(item.translation.from)} → ${coordinates(item.translation.to)}.`
      : item.stationary ? `Matching sprite stayed at ${coordinates(item.stationary.box)}. The attempted move had no visible displacement; the reason is unverified.`
      : item.changes ? 'No unique sprite match. The regions below show what changed.'
      : 'Level or state transition, or incompatible images. No sprite comparison.';
    body.replaceChildren(summary);
    if (item.translation) body.append(renderFrames([
      [`Before ${coordinates(item.translation.from)}`, item.translation.sprite],
      [`After ${coordinates(item.translation.to)}`, item.translation.sprite], ['Target before the move', item.translation.targetBefore],
    ], palette));
    if (item.stationary) body.append(renderFrames([
      ['Sprite before', item.stationary.sprite], ['Sprite after', item.stationary.sprite], ['Area in requested direction', item.stationary.ahead],
    ], palette));
    if (!item.changes) return;
    const other = document.createElement('p');
    other.textContent = `${item.translation || item.stationary ? 'Other changes' : 'Visible changes'}: ${item.changes.totalPixels} pixels in ${item.changes.regionCount} regions.`;
    body.append(other, ...item.changes.samples.map(sample => renderFrames(
      [[`Before ${coordinates(sample.box)}`, sample.before], [`After ${coordinates(sample.box)}`, sample.after]], palette)));
  };
  select.onchange = render;
  render();
  effect.replaceChildren(...summarizeDirections(returns).map(group => {
    const row = document.createElement('span');
    row.className = 'sic-effect-count';
    row.textContent = `${commands[group.command]}: ${group.moved} moved · ${group.stationary} stationary · ${group.unresolved} unresolved`;
    return row;
  }));
}

const strategyEditors = new WeakMap<HTMLElement, StrategyEditor>();

function renderDiscoveryPerspectives(panel: HTMLElement, view: ShadowView | null, board: GameObservation | null,
  mode: 'manual' | 'agent', returns: readonly DirectionalReturn[], groups: ReturnType<typeof summarizeDirections>,
  palette: readonly string[], objectives: readonly PursuedObjective[]): void {
  const describe = (selector: string, lines: readonly string[]) => {
    panel.querySelector(selector)!.replaceChildren(...lines.map(text => {
      const p = document.createElement('p');
      p.textContent = text;
      return p;
    }));
  };
  const repeated = groups.filter(group => group.repeated);
  const native = view?.native;
  const openRankings = new Set(Array.from(panel.querySelectorAll<HTMLDetailsElement>('[data-sic-situation-order][open]'),
    details => details.dataset.sicSituationOrder));
  const lastPlan = [...returns].reverse().find(item => item.fromLevel === board?.level && item.decision)?.decision;
  const planSource = native?.pending ? native : lastPlan ?? (native?.steps.length ? native : null);
  const expandedMethods = new Map([...panel.querySelectorAll<HTMLDetailsElement>('[data-sic-method]')]
    .map(details => [details.dataset.sicMethod, details.open] as const));
  describe('[data-sic-strategy-body]', [
    view?.native?.family ? 'Methods reconstructed from the decisions and returns of Native TS 0.68.'
      : repeated.length ? `Observed patterns: ${repeated.map(group => `${commands[group.command]} (${group.moved} matching translations)`).join(', ')}.`
      : view?.commands.length ? `Available to explore: ${view.commands.map(id => commands[id]).join(', ')}.` : 'No available command observed.',
  ]);
  const strategies = panel.querySelector('[data-sic-strategy-body]')!;
  if (view?.recoveryRefusal) {
    const summary = document.createElement('p');
    summary.textContent = view.recoveryRefusal.reason === 'sic_recovery_shadow'
      ? 'The contact-recovery agenda ran in shadow. No recovery command was released.'
      : 'The contact-recovery agenda found no admissible plan within the current limits.';
    strategies.append(summary, renderAgenda('Contact recovery priority', contactRecoveryStrategies, view.recoveryRefusal.agenda));
  }
  if (view?.frontierRefusal?.length) {
    const summary = document.createElement('p');
    summary.textContent = 'There is no untried input here, and the observed routes have no admissible access to one.';
    strategies.append(summary, renderAgenda('Exploration strategy priority', frontierStrategies, view.frontierRefusal));
  }
  let editor = strategyEditors.get(panel);
  if (!editor) {
    editor = new StrategyEditor(panel.querySelector<HTMLElement>('[data-sic-strategy-editor]')!);
    strategyEditors.set(panel, editor);
  }
  const timeline = strategyTimeline(returns, editor.activeRules);
  panel.querySelector('[data-sic-recovery-settings]')!.dispatchEvent(new CustomEvent('sic-frontier-choices', {
    detail: timeline.flatMap(({ first }) => {
      const frontier = first.decision?.frontierStrategy;
      return frontier?.inputOrder && frontier.choices ? [{ sequence: first.sequence, order: frontier.inputOrder, choices: frontier.choices,
        ruleEvidence: frontier.ruleEvidence }] : [];
    }),
  }));
  const shown = selectTimelineEpisodes(timeline, board?.level);
  const agentActions = mode === 'agent' ? returns.length : 0;
  editor.update(board?.gameCode ?? null, timeline, shown, agentActions, (item, caption) => strategyEvidenceFrames(item, palette, caption),
    () => renderDiscoveryPerspectives(panel, view, board, mode, returns, groups, palette, objectives));
  renderSituationCards(strategies, returns, native, palette, openRankings);
  renderGenericTimeline(panel, strategies, shown, palette, expandedMethods);
  const operation = planSource?.operation;
  const catalogHost = panel.querySelector('[data-sic-operation-catalog]')!;
  const wasOpen = catalogHost.querySelector('details')?.open ?? false;
  const catalog = document.createElement('details');
  catalog.className = 'sic-details';
  catalog.open = wasOpen;
  const catalogTitle = document.createElement('summary');
  catalogTitle.textContent = operation ? `Composition operations · ${operation} in this plan` : 'Composition operations · OP01–OP31';
  const distinction = document.createElement('p');
  distinction.textContent = 'These are symbolic operations on compositions. Only a code published with this proposal is attributed to the plan.';
  const entries = document.createElement('ol');
  for (const item of compositionOperations) {
    const row = document.createElement('li');
    row.textContent = `${item.key} · ${item.description}${item.key === operation ? ' · attached to this plan' : ''}`;
    entries.append(row);
  }
  catalog.append(catalogTitle, distinction, entries);
  catalogHost.replaceChildren(catalog);
  const composition = native?.compositions.find(item => item.id === planSource?.composition);
  if (planSource?.composition) {
    const line = document.createElement('p');
    line.textContent = composition?.role ? `Composition role: ${nativeLabel(composition.role)}${composition.observed === false ? ' · proposed' : ''}.`
      : 'This plan references a native composition; no role was retained.';
    strategies.append(line);
  }
  const progress = board ? `Public progress: ${board.levelsCompleted} completed · current level ${board.level} of ${board.levelCount}.` : 'Waiting for the board.';
  renderObjectives(panel, progress, board, native?.pending ? native : lastPlan, objectives, timeline, view?.openNeed,
    { reviews: view?.victoryReviews ?? [], returns, palette });
  renderContactDecision(panel, returns, board, palette, native);
  const objectiveTimeline = panel.querySelector('#sic-objective-evidence')!;
  const expanded = new Map([...objectiveTimeline.querySelectorAll<HTMLDetailsElement>('details[data-strategy-choice]')]
    .map(details => [details.dataset.strategyChoice, details.open] as const));
  objectiveTimeline.replaceChildren();
  renderStrategyEpisodes(panel, objectiveTimeline, returns, timeline, native?.pending ? native : null, board?.level, palette, expanded);
  const last = returns.slice(-5);
  describe('[data-sic-plan-body]', [
    last.length ? `Recent actions (${mode}): ${last.map(item => commands[item.command]).join(' → ')}.` : 'No action return recorded in this session.',
    view?.native?.guard ? `Native condition checked: ${nativeLabel(view.native.guard)}.`
      : 'No current native condition retained.',
  ]);
  const plan = panel.querySelector('[data-sic-plan-body]')!;
  const objective = describePlanObjective(planSource);
  if (objective) {
    const line = document.createElement('p');
    line.textContent = objective;
    plan.append(line);
  }
  const planRecovery = planSource?.recoveryDecision?.objective ?? planSource?.frontierStrategy?.objective
    ?? planSource?.viewStrategy?.objective ?? planSource?.informationStrategy?.objective;
  if (planRecovery) {
    const line = document.createElement('p');
    line.textContent = `SIC sub-objective: ${planRecovery.label}.`;
    plan.append(line);
  }
  renderRecovery(plan, returns, board?.level, palette);
  if (native?.steps.length) {
    const heading = document.createElement('p');
    heading.textContent = native.pending ? 'Sequence proposed by 0.68; only the marked step is currently authorized.'
      : 'Last proposal retained in the trace. These steps are not a record of execution.';
    const list = document.createElement('ol');
    native.steps.forEach((step, index) => {
      const row = document.createElement('li');
      row.textContent = `${step.action}${step.expected ? ` → ${step.expected}` : ''}${index === native.nextIndex ? ' · authorized now' : ''}`;
      list.append(row);
    });
    plan.append(heading, list);
    if (board && native.pending && native.subjects.length) {
      const subjects = captureDecisionSprites(native, board.frame, null).sprites;
      plan.append(renderFrames(subjects.map(item => [item.label, item.before] as const), palette));
    }
  }
  if (native?.releasedPlan) {
    const line = document.createElement('p');
    const receipt = native.releasedPlan;
    line.textContent = `Guarded plan · ${nativeLabel(receipt.family)} · ${receipt.planned} ${receipt.planned === 1 ? 'command' : 'commands'}.`;
    plan.append(line);
  }
  if (native?.outcome) {
    const outcome = document.createElement('p');
    const result = native.outcome.matched === true ? 'matched the prediction'
      : native.outcome.matched === false ? 'differed from the prediction' : 'had no verified prediction';
    outcome.textContent = `Latest executed return (${nativeLabel(native.outcome.family)}): ${result}.`
      + (native.outcome.reason ? ` ${nativeLabel(native.outcome.reason)}.` : '');
    plan.append(outcome);
  }
  const history = returns.filter(item => item.nativeCheck).map(item => ({
    ...item.nativeCheck!, sequence: item.sequence, level: item.fromLevel,
  }));
  if (history.length || native?.history.length) {
    const details = document.createElement('details');
    details.className = 'sic-details';
    const title = document.createElement('summary');
    title.textContent = 'Executed steps and native checks';
    const list = document.createElement('ol');
    const levels = [...new Set(history.map(item => item.level))].sort((a, b) => b - a);
    const levelSelect = document.createElement('select');
    levelSelect.setAttribute('aria-label', 'Executed actions by level');
    levels.forEach(level => levelSelect.add(new Option(`Level ${level}`, String(level))));
    const preferred = levels.includes(board?.level ?? 0) ? board!.level : levels[0];
    if (preferred) levelSelect.value = String(preferred);
    const renderChecks = () => {
      list.replaceChildren();
      const selection = history.length ? history.filter(item => item.level === Number(levelSelect.value)) : native?.history ?? [];
      for (const event of [...selection].reverse()) {
        const row = document.createElement('li');
        const input = returns.find(item => item.sequence === event.sequence);
        const check = document.createElement('details');
        const summary = document.createElement('summary');
        summary.textContent = `Action ${event.sequence}${input ? ` · ${commands[input.command]}` : ''} · ${nativeLabel(event.family)} · `
          + (event.matched === true ? 'prediction matched' : event.matched === false ? 'prediction differed' : 'no verified prediction')
          + (event.reason ? ` · ${nativeLabel(event.reason)}` : '');
        check.append(summary);
        check.addEventListener('toggle', () => {
          if (!check.open || check.childElementCount > 1) return;
          const relevant = input?.decision?.family === event.family ? input.decision : undefined;
          if (relevant?.sprites.length) {
            const title = document.createElement('p');
            title.textContent = 'Regions referenced by the native proposal (same coordinates before and after).';
            check.append(title, ...relevant.sprites.map(item => renderFrames([
              [`${item.label} · before`, item.before], ['Same region after', item.after],
            ], palette)));
          } else {
            const missing = document.createElement('p');
            missing.textContent = 'The native proposal did not provide a sprite location for this step.';
            check.append(missing);
          }
          if (input?.translation || input?.changes?.samples.length) {
            const title = document.createElement('p');
            title.textContent = 'Visible return measured independently by SIC.';
            check.append(title, renderFrames([
              ['Translated sprite', input.translation?.sprite ?? null],
              ['Changed region before', input.changes?.samples[0]?.before ?? null],
              ['Changed region after', input.changes?.samples[0]?.after ?? null],
            ], palette));
          }
        });
        row.append(check);
        list.append(row);
      }
    };
    levelSelect.addEventListener('change', renderChecks);
    renderChecks();
    details.append(title);
    if (levels.length) details.append(levelSelect);
    details.append(list);
    plan.append(details);
  }
  const animations = returns.filter(item => (item.frameCount ?? 0) > 1);
  const area = panel.querySelector('[data-sic-generic-animation]')!;
  if (!animations.length) {
    describe('[data-sic-generic-animation]', ['No multi-frame return observed in this session.']);
  } else {
    area.replaceChildren(...animations.slice(-3).reverse().map(item => {
      const block = document.createElement('div');
      const title = document.createElement('p');
      title.textContent = `Level ${item.fromLevel} · Action ${item.sequence} · ${commands[item.command]} · ${item.frameCount} public frames.`;
      block.append(title, renderFrames((item.animation ?? []).map(frame => [`Frame ${frame.index}`, frame.rows] as const), palette));
      return block;
    }));
  }
}

function renderFrameContactTrial(container: Element, trial: NonNullable<NativeResolution['frameContact']>,
  frame: NativeRows, palette: readonly string[]): void {
  const detail = document.createElement('section');
  detail.className = 'sic-card';
  detail.dataset.sicFrameContact = '';
  const heading = document.createElement('h4');
  heading.textContent = 'Contact experiment';
  const facts = document.createElement('ol');
  for (const text of [
    `Suspected active actor. Its highlight (color ${trial.highlight}, ${palette[trial.highlight] ?? 'unknown'}) is the brightest among similar silhouettes.`,
    `Nearest marked object. It is ${trial.distance} cell away in the ${trial.action} direction (color ${trial.targetColors.join(', ')}).`,
    `Prepared action · ${trial.action}. Compare the actor and object positions in the next frame.`,
  ]) {
    const item = document.createElement('li');
    item.textContent = text;
    facts.append(item);
  }
  const alternatives = document.createElement('p');
  alternatives.textContent = `Possible returns · ${trial.alternatives.join(' · ')}`;
  detail.append(heading, renderFrames([['Suspected active actor', cropReturn(frame, trial.actor, 1)],
    ['Nearest marked object', cropReturn(frame, trial.target, 1)]], palette), facts, alternatives);
  container.append(detail);
}

function latestContactReturn(returns: readonly DirectionalReturn[], level: number | undefined): DirectionalReturn | undefined {
  return [...returns].reverse().find(item => item.toLevel === level && item.contactDiscoveries);
}

function observedFoothold(returns: readonly DirectionalReturn[], source: DirectionalReturn): DirectionalReturn | undefined {
  const choice = source.contactDiscoveries?.trials[0];
  return choice?.kind === 'test_crossing' ? returns.find(item => item.sequence === source.sequence + choice.steps.length
    && item.toLevel === source.toLevel && item.nativeCheck?.reason === 'actor_observed_on_trial_cell' && item.animation?.length) : undefined;
}

function contactEvidenceLink(panel: HTMLElement, source: DirectionalReturn, label: string, proof?: number): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'sic-evidence-link';
  button.textContent = label;
  button.addEventListener('click', () => {
    selectPerspective(panel, panel.querySelector<HTMLButtonElement>('#sic-perceptions-tab')!);
    const evidence = panel.querySelector<HTMLElement>('[data-sic-contact-evidence]')!;
    const detail = proof === undefined ? null : evidence.querySelector<HTMLDetailsElement>(`[data-sic-contact-proof="${source.sequence}:${proof}"]`);
    if (detail) detail.open = true;
    const destination = detail?.querySelector('summary') ?? evidence;
    destination.focus();
    destination.scrollIntoView({ block: 'nearest' });
  });
  return button;
}

function renderContactObservations(panel: HTMLElement, returns: readonly DirectionalReturn[], level: number | undefined, palette: readonly string[]): void {
  const section = panel.querySelector<HTMLElement>('[data-sic-contact-evidence]')!;
  const source = latestContactReturn(returns, level);
  const open = new Set(Array.from(section.querySelectorAll<HTMLDetailsElement>('details[open][data-sic-contact-proof]'), item => item.dataset.sicContactProof));
  section.replaceChildren();
  section.hidden = !source;
  section.tabIndex = -1;
  if (!source?.contactDiscoveries) return;

  const heading = document.createElement('h4');
  heading.textContent = `${commands[source.command]} return · action ${source.sequence}`;
  const findings = document.createElement('ul');
  findings.className = 'sic-discovery-list';
  source.contactDiscoveries.findings.forEach((finding, index) => {
    const row = document.createElement('li');
    const observation = document.createElement('p'), hypothesis = document.createElement('p');
    observation.textContent = `Observed · ${finding.observation}`;
    hypothesis.textContent = `Hypothesis · ${finding.hypothesis}`;
    const details = document.createElement('details'), label = document.createElement('summary');
    details.dataset.sicContactProof = `${source.sequence}:${index}`;
    details.open = open.has(details.dataset.sicContactProof);
    label.textContent = 'View evidence frames';
    details.append(label, renderFrames(finding.evidence.map(image => [image.label, image.pixels]), palette));
    row.append(observation, hypothesis, details);
    findings.append(row);
  });
  section.append(heading, findings);
  const foothold = observedFoothold(returns, source);
  const target = source.contactDiscoveries.trials[0]?.target;
  const settled = foothold?.animation?.at(-1);
  if (foothold && target && settled) {
    const details = document.createElement('details'), summary = document.createElement('summary');
    details.dataset.sicContactProof = `${foothold.sequence}:0`;
    details.open = open.has(details.dataset.sicContactProof);
    summary.textContent = `Foothold verified · action ${foothold.sequence}`;
    details.append(summary, renderFrames([['Actor on the transformed cell', cropReturn(settled.rows, target, 1)]], palette));
    section.append(details);
  }
}

function renderContactDecision(panel: HTMLElement, returns: readonly DirectionalReturn[], board: GameObservation | null,
  palette: readonly string[], native: NativeResolution | null | undefined): void {
  const section = panel.querySelector<HTMLElement>('[data-sic-contact-discoveries]')!;
  const present = panel.querySelector<HTMLElement>('#sic-present')!;
  const source = latestContactReturn(returns, board?.level);
  const oldAlternatives = section.querySelector<HTMLDetailsElement>('details')?.open;
  section.replaceChildren();
  present.hidden = false;
  if (!source?.contactDiscoveries) return;
  const [first, ...alternatives] = source.contactDiscoveries.trials;
  if (!first) return;
  const latest = returns.at(-1);
  const activeTrial = native?.pending ? native.explorationTrial : undefined;
  const shown = activeTrial ?? latest?.explorationTrial;
  if (!shown && latest !== source) return;
  const objectiveSeed = source.contactDiscoveries.agenda.find(item => item.id === shown?.id);
  const choice = shown ? { ...first, objective: shown.label, question: shown.question ?? objectiveSeed?.reason ?? first.question,
    target: shown.target, steps: shown.steps } : first;
  const isPrepared = Boolean(activeTrial);
  const completed = !isPrepared && Boolean(shown && latest?.nativeCheck && latest.explorationStep === choice.steps.length - 1);
  const progress = completed ? choice.steps.length : isPrepared ? native?.nextIndex ?? 0 : 0;
  present.hidden = !native?.pending || isPrepared;
  const title = document.createElement('h4');
  title.textContent = completed ? 'Trial completed' : isPrepared ? 'Current objective' : 'Next objective';
  const objective = document.createElement('strong');
  objective.textContent = choice.objective;
  const question = document.createElement('p');
  question.textContent = choice.question;
  const criterion = (trial: DiscoveryTrial) => [trial.unlocksAccess ? 'Potential access to a separate area' : null,
    { recorded_change: 'Change observed in the animation', similar_sprite: 'Matching silhouette', visible_surface: 'Visible surface to test' }[trial.evidence],
    `${trial.steps.length} estimated ${trial.steps.length === 1 ? 'command' : 'commands'}`].filter(Boolean).join(' · ');
  const why = document.createElement('p');
  why.textContent = shown?.alignment ? (completed ? explorationOutcome(latest?.nativeCheck?.reason) ?? 'The next decision will use the settled board.'
    : 'SIC checks the return and replans before releasing another manipulation.')
    : objectiveSeed && objectiveSeed.kind !== 'test_crossing'
    ? 'Selection rule · first pending objective with a route from the current actor. Objectives without a route stay in Future.'
    : `Why this trial ranks first · ${criterion(choice)}. Ranking order: access gained, strength of evidence, then number of commands.`;
  const path = document.createElement('p');
  path.textContent = isPrepared ? `Continuing plan · ${progress} of ${choice.steps.length} steps verified`
    : completed ? `Plan completed · ${progress} steps verified` : 'Projected route';
  const journey = document.createElement('ol');
  journey.className = 'sic-plan-journey';
  const arrows: Readonly<Record<string, string>> = { Up: '↑', Down: '↓', Left: '←', Right: '→', Click: '◎', Space: '␣' };
  for (const [index, step] of choice.steps.entries()) {
    const item = document.createElement('li'), symbol = document.createElement('span');
    const command = commands[Number(step.action.slice('ACTION'.length))] ?? step.action;
    const status = index < progress ? 'Done' : isPrepared && index === (native?.nextIndex ?? progress) ? 'Next' : 'Planned';
    item.dataset.stepStatus = status;
    if (status === 'Next') item.setAttribute('aria-current', 'step');
    symbol.textContent = arrows[command] ?? command;
    symbol.setAttribute('aria-hidden', 'true');
    item.append(symbol, Object.assign(document.createElement('span'), { className: 'sr-only', textContent: `${command} · ${status}` }));
    journey.append(item);
  }
  const others = document.createElement('details'), otherTitle = document.createElement('summary'), list = document.createElement('ol');
  otherTitle.textContent = 'Other ranked trials';
  others.open = Boolean(oldAlternatives);
  for (const trial of alternatives) {
    const row = document.createElement('li');
    row.textContent = `${trial.objective} · ${criterion(trial)}`;
    list.append(row);
  }
  others.append(otherTitle, list);
  const result = document.createElement('p');
  result.textContent = explorationOutcome(latest?.nativeCheck?.reason) ?? 'The trial recorded a response.';
  const preview = shown?.alignment?.preview;
  section.append(title, objective, completed ? result : question,
    ...(board && !completed ? [renderFrames([['Trial target', cropReturn(board.frame, choice.target, 1)],
      ...(preview ? [['Visible landing outline', cropReturn(board.frame, preview, 1)] as const] : [])], palette)] : []),
    path, journey, ...(board ? [renderProjectedRoute(board.frame, palette, shown?.start ?? source.contactDiscoveries.currentActor, choice.steps, progress)] : []),
    why, contactEvidenceLink(panel, source, `View ${commands[source.command]} return and animation`), ...(!shown && alternatives.length ? [others] : []));
}

function renderProjectedRoute(frame: NativeRows, palette: readonly string[], start: NativeBox, steps: DiscoveryTrial['steps'], progress: number): HTMLElement {
  const figure = document.createElement('figure'), canvas = document.createElement('canvas'), caption = document.createElement('figcaption');
  figure.className = 'sic-projected-route';
  const scale = 4;
  canvas.width = (frame[0]?.length ?? 1) * scale;
  canvas.height = frame.length * scale;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Board with dashed arrows showing the remaining route');
  caption.textContent = 'Board route · dashed arrows are projected';
  figure.append(canvas, caption);
  const ctx = canvas.getContext('2d');
  if (!ctx) return figure;
  frame.forEach((row, y) => row.forEach((color, x) => {
    ctx.fillStyle = palette[color] ?? '#000';
    ctx.fillRect(x * scale, y * scale, scale, scale);
  }));
  const center = ([l, t, r, b]: NativeBox): NativePoint => [(l + r + 1) * scale / 2, (t + b + 1) * scale / 2];
  let from = center(start);
  for (const [index, step] of steps.entries()) {
    const to = center(step.position), dx = to[0] - from[0], dy = to[1] - from[1], length = Math.hypot(dx, dy);
    if (!length) continue;
    const ux = dx / length, uy = dy / length, tip = [to[0] - 2 * ux, to[1] - 2 * uy] as const;
    ctx.strokeStyle = index === progress ? '#ffe14a' : index < progress ? '#b3b3b3' : '#ffffff';
    ctx.lineWidth = index === progress ? 2.2 : 1.5;
    ctx.shadowColor = '#000'; ctx.shadowBlur = 2;
    ctx.setLineDash(index < progress ? [] : [3, 2]);
    ctx.beginPath(); ctx.moveTo(from[0] + ux * 2, from[1] + uy * 2); ctx.lineTo(...tip); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(tip[0] - ux * 4 + uy * 2, tip[1] - uy * 4 - ux * 2); ctx.lineTo(...tip);
    ctx.lineTo(tip[0] - ux * 4 - uy * 2, tip[1] - uy * 4 + ux * 2); ctx.stroke();
    from = to;
  }
  return figure;
}

function renderProjectedPaths({ destination, paths, connection }: NonNullable<ResolutionStep['projectedPaths']>): HTMLElement {
  const figure = document.createElement('figure'), canvas = document.createElement('canvas');
  const caption = document.createElement('figcaption');
  figure.className = 'sic-projected-route';
  const points = paths.flat(), xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
  const left = Math.min(...xs), top = Math.min(...ys);
  const width = Math.max(...xs) - left, height = Math.max(...ys) - top;
  const margin = 16, scale = 220 / Math.max(width, height, 1);
  canvas.width = Math.ceil(width * scale) + margin * 2;
  canvas.height = Math.ceil(height * scale) + margin * 2;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', `${paths.length} projected ${paths.length === 1 ? 'route' : 'routes'} to ${destination}.`);
  caption.textContent = connection ? 'The dashed line shows the passage predicted after the room moves. The circle marks the source and the square marks the exit.'
    : 'Routes considered before the move. Circles mark possible starts, arrows show the first move on each route, and dashes mark the remaining route.';
  figure.append(canvas, caption);
  const ctx = canvas.getContext('2d');
  if (!ctx) return figure;
  ctx.fillStyle = '#171b21';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const place = ([x, y]: NativePoint): NativePoint => [margin + (x - left) * scale, margin + (y - top) * scale];
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#a5b4c5';
  ctx.setLineDash([5, 4]);
  for (const path of paths) {
    ctx.beginPath();
    const start = connection ? 0 : 1;
    ctx.moveTo(...place(path[start]!));
    for (const point of path.slice(start + 1)) ctx.lineTo(...place(point));
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.strokeStyle = '#fff';
  for (const path of connection ? [] : paths) {
    const [x, y] = place(path[0]!), [toX, toY] = place(path[1]!);
    const dx = toX - x, dy = toY - y, length = Math.hypot(dx, dy);
    if (!length) continue;
    const ux = dx / length, uy = dy / length, tipX = x + dx * 0.65, tipY = y + dy * 0.65;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(toX, toY);
    ctx.moveTo(tipX - ux * 6 + uy * 4, tipY - uy * 6 - ux * 4);
    ctx.lineTo(tipX, tipY); ctx.lineTo(tipX - ux * 6 - uy * 4, tipY - uy * 6 + ux * 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#171b21';
  for (const path of paths) {
    const [x, y] = place(path[0]!);
    ctx.beginPath(); ctx.arc(x, y, 5, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  }
  const [goalX, goalY] = place(paths[0]!.at(-1)!);
  ctx.fillStyle = '#ffe14a';
  ctx.fillRect(goalX - 5, goalY - 5, 10, 10);
  return figure;
}

function explorationOutcome(reason: string | null | undefined): string | null {
  return reason === 'official_boundary' ? 'The game advanced beyond this level.' : recordedExplorationOutcome(reason);
}

function renderObjectives(panel: HTMLElement, progress: string, board: GameObservation | null,
  current: Pick<NativeResolution, 'objective' | 'objectiveSource' | 'question' | 'recoveryDecision' | 'frontierStrategy' | 'viewStrategy' | 'informationStrategy'>
    & Partial<Pick<NativeResolution, 'context' | 'strategyObjective' | 'frameContact' | 'pending' | 'explorationTrial'>> | null | undefined,
  entries: readonly PursuedObjective[], timeline: ReturnType<typeof strategyTimeline>, openNeed: ShadowView['openNeed'],
  evidence: { reviews: NonNullable<ShadowView['victoryReviews']>; returns: readonly DirectionalReturn[]; palette: readonly string[] }): void {
  panel.querySelector('[data-sic-objective-progress]')!.textContent = progress;
  const active = panel.querySelector('#sic-present')!;
  active.replaceChildren();
  active.append(paragraph(board?.state === 'WIN' ? 'The game reports victory.'
    : openNeed ? `${openNeed.label}. No plan is currently available.` : describePlanObjective(current) ?? 'No current native objective observed.'));
  const currentSubObjective = current?.recoveryDecision?.objective ?? current?.frontierStrategy?.objective
    ?? current?.viewStrategy?.objective ?? current?.informationStrategy?.objective;
  if (currentSubObjective && !openNeed) {
    active.append(paragraph(`SIC sub-objective: ${currentSubObjective.label}.`));
  }
  if (!openNeed && current?.objectiveSource === 'native' && current.question) {
    active.append(paragraph(`Immediate aim: ${nativeLabel(current.question).replace(/[.!?]$/, '')}.`));
  }
  if (board && current?.pending && current.frameContact) renderFrameContactTrial(active, current.frameContact, board.frame, evidence.palette);
  if (!openNeed && current?.strategyObjective) {
    active.append(paragraph(`Strategy that set this objective: ${nativeLabel(current.recoveryDecision?.strategy ?? current.frontierStrategy?.title
      ?? current.viewStrategy?.title ?? current.informationStrategy?.title ?? current.strategyObjective.strategy)}.`));
  }
  if (current && !openNeed) renderDecisionConfigurations(active, current, 'objective');
  const previous = evidence.reviews.at(-1);
  if (board && previous?.hypothesis && board.level === previous.level + 1 && board.levelsCompleted === previous.score) {
    active.append(paragraph(`Goal to recheck from level ${previous.level} · ${nativeLabel(previous.hypothesis.label)}`));
  }
  const past = panel.querySelector('#sic-past')!;
  const openReviews = new Map([...past.querySelectorAll<HTMLDetailsElement>('details[data-sic-victory-review]')]
    .map(detail => [detail.dataset.sicVictoryReview, detail.open]));
  past.replaceChildren();
  const previousContact = latestContactReturn(evidence.returns, board?.level);
  if (previousContact) past.append(contactEvidenceLink(panel, previousContact, `View ${commands[previousContact.command]} return and animation`));
  if (evidence.reviews.length) past.append(renderVictoryReviews(evidence.reviews, evidence.returns, evidence.palette, openReviews));
  if (!entries.length && !evidence.reviews.length) past.append(paragraph('No objective has been recorded in this session.'));
  else if (entries.length) {
    const list = document.createElement('ol');
    list.className = 'sic-objective-history';
    for (const entry of [...entries].reverse()) {
      const row = document.createElement('li');
      row.textContent = `Level ${entry.level} · ${entry.first === entry.last ? `action ${entry.first}` : `actions ${entry.first}–${entry.last}`} · `
        + (isLevelCompletion(entry.source.objective) ? `Complete level ${entry.level}`
          : nativeLabel(entry.source.objective ?? entry.source.question ?? 'Objective not retained'))
        + (entry.advanced ? ' · Level advanced' : entry.interrupted ? ' · Interrupted by restart' : '');
      if (entry.source.objectiveSource === 'native' && entry.source.question) {
        row.append(paragraph(`Immediate aim: ${nativeLabel(entry.source.question).replace(/[.!?]$/, '')}.`));
      }
      if (entry.sic) row.append(paragraph(`SIC sub-objective: ${entry.sic.label}.`));
      const method = timeline.find(item => item.first.fromLevel === entry.level
        && item.last.sequence >= entry.first && item.first.sequence <= entry.last
        && (item.rule || item.first.decision?.recoveryDecision || item.first.decision?.frontierStrategy
          || item.first.decision?.viewStrategy || item.first.decision?.informationStrategy)
        && panel.querySelector(`[data-sic-method="${item.first.sequence}"]`));
      const strategy = method?.first.decision?.recoveryDecision?.strategy ?? method?.first.decision?.frontierStrategy?.title
        ?? method?.first.decision?.viewStrategy?.title ?? method?.first.decision?.informationStrategy?.title ?? method?.rule?.title;
      if (method && strategy) row.append(perspectiveJump(panel, 'strategies', `[data-sic-method="${method.first.sequence}"]`, `Strategy: ${strategy}`));
      else if (entry.source.strategyObjective) row.append(paragraph(`Strategy: ${nativeLabel(entry.source.strategyObjective.strategy)}.`));
      list.append(row);
    }
    past.append(paragraph(`${entries.length} recorded episodes`), list);
  }
  const future = panel.querySelector('#sic-future')!;
  future.replaceChildren();
  const contact = latestContactReturn(evidence.returns, board?.level);
  if (contact?.contactDiscoveries?.agenda.length) {
    const title = document.createElement('h4'), list = document.createElement('ol'), tested = document.createElement('ol');
    title.textContent = 'Exploration agenda';
    for (const objective of contact.contactDiscoveries.agenda) {
      const trial = [...evidence.returns].reverse().find(item => item.explorationTrial?.id === objective.id
        && item.sequence > contact.sequence && explorationOutcome(item.nativeCheck?.reason));
      const outcome = explorationOutcome(trial?.nativeCheck?.reason);
      const needsNewApproach = trial?.nativeCheck?.reason === 'projected_floor_route_diverged';
      const row = document.createElement('li');
      const isCurrent = current?.pending && current.explorationTrial?.id === objective.id;
      row.append(Object.assign(document.createElement('strong'), { textContent: objective.label }));
      if (outcome && !needsNewApproach) {
        row.append(paragraph(`Tested · action ${trial?.sequence} · ${outcome}`));
        tested.append(row);
      } else {
        row.append(paragraph(`${isCurrent ? 'In progress' : needsNewApproach ? 'Waiting for another approach' : 'Pending'} · ${objective.reason}`));
        list.append(row);
      }
    }
    future.append(title, list.children.length ? list : paragraph('No pending exploration objectives on this level.'));
    if (tested.children.length) past.prepend(Object.assign(document.createElement('h4'), { textContent: 'Exploration results' }), tested);
  }
  const candidates = contact?.contactDiscoveries?.destinations ?? (board
    ? findVisibleDestinations(board.frame, evidence.palette, board.enginePerceptions?.grid) : []);
  for (const destination of candidates) {
    const candidate = document.createElement('section'), heading = document.createElement('h4');
    heading.textContent = `Reach the ${destination.label}`;
    candidate.append(heading, paragraph(`Level goal hypothesis · matching outlines, ${destination.distances.join(' and ')} cells from the actor when observed.`),
      paragraph('Establish a route and test whether occupying the marked cells advances the game.'));
    if (contact && 'proof' in destination && typeof destination.proof === 'number') {
      candidate.append(contactEvidenceLink(panel, contact, 'View destination evidence', destination.proof));
    } else if (board) {
      candidate.append(renderFrames(destination.boxes.map(box => ['Destination candidate', cropReturn(board.frame, box, 1)]), evidence.palette));
    }
    future.append(candidate);
  }
  if (board && contact?.contactDiscoveries) {
    const bridge = evaluateCrossingHypothesis(board.frame, evidence.palette, contact.contactDiscoveries,
      evidence.returns.filter(item => item.toLevel === board.level && item.sequence > contact.sequence));
    if (bridge) {
      const hypothesis = document.createElement('section'), heading = document.createElement('h4'), steps = document.createElement('ol');
      heading.textContent = 'Solving hypothesis · Find another way across the ' + bridge.surface + ' area';
      hypothesis.append(heading, paragraph(`With suspected walls treated as blocked and other untested sprites treated as passable, the route to the ${bridge.destination} still needs at least ${bridge.minimum} new footholds. Only ${bridge.loose} matching loose crates are visible.`),
        paragraph(`A crate in the ${bridge.surface} area became a foothold (action ${bridge.foothold}). The ${bridge.push.actor.label} pushed the patterned sprite (action ${bridge.push.action}), and the ${bridge.pull.actor.label} pulled a crate (action ${bridge.pull.action}).`),
        renderFrames([['Push observed', bridge.push.actor.before], ['Sprite to test', bridge.target], ['Pull observed', bridge.pull.actor.before]], evidence.palette));
      const checks = [
        [`Test the sprite’s ${bridge.sides.join(' and ')} openings`, 'Compare the effect of contact from each side. Look for a new movement or a remote change.'],
        [`Test the sprite at the ${bridge.surface} boundary`, `Try pushing it with the ${bridge.push.actor.label}. If a safe retreat is available, try pulling it with the ${bridge.pull.actor.label}. Check whether the sprite enters, changes, or affects another cell.`],
        [`Test vertical alignment near the ${bridge.destination}`, `If the sprite can be moved close enough, see whether two crates in the ${bridge.surface} area can provide a path to an alignment point below it. Align there and check for a route-opening effect.`],
      ];
      for (const [title, reason] of checks) {
        const step = document.createElement('li');
        step.append(Object.assign(document.createElement('strong'), { textContent: title }), paragraph(reason!));
        steps.append(step);
      }
      hypothesis.append(steps);
      future.append(hypothesis);
    }
  }
  const aligned = evidence.returns.filter(item => {
    const trial = item.explorationTrial, reason = item.nativeCheck?.reason;
    return trial?.alignment && item.explorationStep === trial.steps.length - 1
      && (['position', 'probe'].includes(trial.alignment.phase) || reason === 'crate_formed_crossing_foothold') && explorationOutcome(reason);
  });
  const pendingAlignment = current?.pending && current.explorationTrial?.alignment ? current.explorationTrial : null;
  const latestAlignment = [...evidence.returns].reverse().find(item => item.toLevel === board?.level && item.explorationTrial?.alignment);
  const plannedAlignment = pendingAlignment ?? latestAlignment?.explorationTrial;
  if (plannedAlignment?.alignment) {
    const section = document.createElement('section'), title = document.createElement('h4');
    const placed = aligned.filter(item => item.toLevel === board?.level && item.nativeCheck?.reason === 'crate_formed_crossing_foothold').length;
    title.textContent = `Selected approach · ${plannedAlignment.alignment.side}`;
    section.append(title, paragraph(plannedAlignment.question ?? plannedAlignment.label));
    if (placed) section.append(paragraph(`${placed} crate foothold${placed === 1 ? '' : 's'} verified so far.`));
    future.prepend(section);
  }
  if (aligned.length) {
    const results = document.createElement('ol');
    for (const item of aligned) {
      const row = document.createElement('li');
      row.textContent = `Action ${item.sequence} · ${item.explorationTrial?.label} · ${explorationOutcome(item.nativeCheck?.reason)}`;
      results.append(row);
    }
    past.prepend(Object.assign(document.createElement('h4'), { textContent: 'Alignment trial results' }), results);
  }
  if (board && board.level < board.levelCount && board.state !== 'WIN') {
    future.append(paragraph(`Reach and complete level ${board.level + 1}, if the current level is completed.`),
      paragraph('Suggested by public progression; the native engine has not selected it.'));
    if (board.level + 1 < board.levelCount) future.append(paragraph('Later possibility: finish the remaining levels after that.'));
  } else future.append(paragraph('No further objective supported by the current observations.'));
}

function renderVictoryReviews(reviews: NonNullable<ShadowView['victoryReviews']>, returns: readonly DirectionalReturn[],
  palette: readonly string[], openReviews: ReadonlyMap<string | undefined, boolean>): HTMLElement {
  const section = document.createElement('section');
  section.className = 'sic-observations';
  const title = document.createElement('h4');
  title.textContent = 'Victory reviews';
  section.append(title);
  for (const [index, review] of [...reviews].reverse().entries()) {
    const detail = document.createElement('details'), summary = document.createElement('summary'), hypothesis = document.createElement('p');
    detail.dataset.sicVictoryReview = `${review.level}:${review.winningAction}`;
    detail.open = openReviews.get(detail.dataset.sicVictoryReview) ?? index === 0;
    summary.textContent = `Level ${review.level} · score advanced on action ${review.winningAction}`;
    hypothesis.textContent = review.hypothesis ? `Goal hypothesis · ${nativeLabel(review.hypothesis.label)}`
      : 'The winning condition is still open.';
    detail.append(summary, hypothesis);
    if (review.checks.length) {
      const list = document.createElement('ul');
      for (const check of review.checks) {
        const row = document.createElement('li');
        row.textContent = `Action ${check.action} · ${check.matched === null ? 'Observed effect' : check.matched ? 'Prediction matched' : 'Prediction contradicted'}`
          + (check.reason ? ` · ${nativeLabel(check.reason)}` : '');
        list.append(row);
      }
      detail.append(list);
    }
    if (review.hypothesis) {
      const open = document.createElement('p');
      open.textContent = 'Which conditions are required remains open.';
      detail.append(open);
    }
    const winner = returns.find(item => item.sequence === review.winningAction && item.fromLevel === review.level);
    const sprites = winner?.decision?.sprites.filter(sprite => sprite.before).slice(0, 3) ?? [];
    if (sprites.length) detail.append(renderFrames(sprites.map(sprite => [`${sprite.label} before the win`, sprite.before] as const), palette));
    section.append(detail);
  }
  return section;
}

function renderRecovery(container: Element, returns: readonly DirectionalReturn[], currentLevel: number | undefined,
  palette: readonly string[]): void {
  const levels = [...new Set(returns.filter(item => item.restart).map(item => item.fromLevel))];
  const level = levels.find(item => item === currentLevel) ?? levels.at(-1);
  const review = level === undefined ? null : firstRecovery(returns, level);
  if (!review?.interrupted.restart) return;
  const { interrupted, following, route, retained } = review;
  const witness = interrupted.restart!;
  const section = document.createElement('section');
  section.className = 'sic-observations sic-recovery';
  const title = document.createElement('h4');
  title.textContent = `Level ${level} · First restart · Action ${interrupted.sequence}`;
  const why = document.createElement('p');
  const check = interrupted.nativeCheck;
  why.textContent = `${commands[interrupted.command]} returned a full yellow flash and restored the board. The old route cannot be continued from its previous position. `
    + (!check ? 'No native verdict was retained.'
      : check.matched === false ? 'The native return differed from the prediction.'
        : check.matched === true ? 'The native check still reported a match; the restart is a separate public observation.'
          : 'The engine had no verified prediction for this return.');
  section.append(title, why, renderFrames([
    ['Before the interruption', witness.before],
    ['Restart flash', witness.flash],
    ['Board after restart', witness.after],
  ], palette));
  if (interrupted.decision?.sprites.length) section.append(renderFrames(
    interrupted.decision.sprites.map(item => [item.label, item.before] as const), palette));
  const goal = document.createElement('p');
  goal.textContent = retained ? `Objective retained: ${isLevelCompletion(interrupted.decision?.objective) ? `complete level ${level}`
    : nativeLabel(interrupted.decision?.objective ?? '')}.`
    : 'The trace does not establish that the first post-restart proposal reused the same objective.';
  section.append(goal);
  if (interrupted.decision?.question) {
    const aim = document.createElement('p');
    aim.textContent = `Aim before restart: ${nativeLabel(interrupted.decision.question).replace(/[.!?]$/, '')}.`;
    section.append(aim);
  }
  if (following?.decision?.question) {
    const aim = document.createElement('p');
    aim.textContent = `First aim after restart (action ${following.sequence}): ${nativeLabel(following.decision.question).replace(/[.!?]$/, '')}.`;
    section.append(aim);
  }
  if (route?.decision) {
    const caption = document.createElement('p');
    const shown = route.decision.steps.map(step => step.action);
    caption.textContent = `New native route at action ${route.sequence} · ${route.decision.remainingSteps} proposed steps: ${shown.join(' → ')}${shown.length < route.decision.remainingSteps ? ' …' : '.'}`;
    section.append(caption);
    renderRecoveryComparison(section, route, returns, palette);
    section.append(renderFrames(route.decision.sprites.map(sprite => [sprite.label, sprite.before] as const), palette));
    renderRecoveryContinuation(section, route, returns, palette);
  } else {
    const pending = document.createElement('p');
    pending.textContent = 'No post-restart route with published coordinates has been captured yet.';
    section.append(pending);
  }
  container.append(section);
}

function renderDecisionConfigurations(container: Element, decision: Decision, kind?: 'strategy' | 'objective'): void {
  for (const configuration of explainDecision(decision)) {
    if ((kind && configuration.kind !== kind) || (kind === 'strategy' && configuration.title)) continue;
    const details = document.createElement('details');
    details.className = 'sic-details';
    const title = document.createElement('summary');
    title.textContent = 'Why this ' + configuration.kind + '?';
    const facts = document.createElement('dl');
    for (const [label, description] of [
      ['Need', configuration.need], ['Situation', configuration.situation], ['Choice', configuration.choice],
    ] as const) {
      const term = document.createElement('dt'), value = document.createElement('dd');
      term.textContent = label;
      value.textContent = description;
      facts.append(term, value);
    }
    details.append(title, facts);
    container.append(details);
  }
}

function selectTimelineEpisodes(timeline: ReturnType<typeof strategyTimeline>, level: number | undefined) {
  const previousLevel = timeline.filter(item => item.first.fromLevel !== level).at(-1)?.first.fromLevel;
  const visible = timeline.filter(item => item.first.fromLevel === level || item.first.fromLevel === previousLevel);
  const recent = visible.slice(-12);
  const highlights = visible.filter(item => item.status === 'contradicted' || followsContradiction(item)).slice(-6);
  return visible.filter(item => recent.includes(item) || highlights.includes(item));
}

function followsContradiction(item: ReturnType<typeof strategyTimeline>[number]) {
  return item.facts.has('previousPredictionFailed') && item.facts.has('differentPlan');
}

function renderSituationCards(container: Element, returns: readonly DirectionalReturn[], pending: NativeResolution | null | undefined,
  palette: readonly string[], openRankings: ReadonlySet<string | undefined>) {
  const labels = { ...conditionalStrategies, ...orderedContactStrategies, ...cavityStrategies, ...publicInputStrategies, ...compareAvailableControlsStrategies, ...framedContactStrategies,
    ...transportContactStrategies, ...bandAlignmentStrategies, ...sharedArrivalStrategies, ...outlineServiceStrategies,
    ...labeledSequenceStrategies, ...markedCollectionStrategies, ...slotTransferStrategies, ...remoteSupportRouteStrategies,
    ...occurrenceRecallStrategies, ...slotPermutationStrategies, ...surfaceCopyStrategies, ...codeRouteStrategies, ...profileTransferStrategies,
    ...orderedReplenishmentStrategies, ...programOriginStrategies, ...previewPlacementStrategies, ...symbolContributionStrategies, ...markedLatticeStrategies,
    ...queuedPlacementStrategies, ...legendRecolorStrategies, ...visualPatternStrategies, ...facetGrowthStrategies, ...chartRouteStrategies, ...populationPlacementStrategies, ...carryToFrameStrategies, ...portPairingStrategies, ...displayCouplingStrategies, ...framedSearchStrategies, ...glyphEditingStrategies, ...fieldIsolationStrategies, ...directionalReceptionStrategies, ...windowCoverageStrategies, ...panelMatchingStrategies, ...crossingRowsStrategies, ...traceCoverageStrategies, ...radialConnectionStrategies, ...invitedCaptureStrategies, ...branchAlignmentStrategies, ...feedbackTrialStrategies, ...catalogueComparisonStrategies, ...receptionAccessStrategies, ...markerCoverageStrategies, ...framedReceptionStrategies, ...windowRelationStrategies, ...animationContactStrategies, ...reflectedPlacementStrategies, ...materialAssemblyStrategies, ...coupledMotionStrategies, ...materialRouteStrategies, ...inventoryAccessStrategies, ...learnCorrespondenceStrategies };
  const cards = new Map<string, DirectionalReturn>();
  for (const item of returns) {
    const card = item.decision?.situationCard;
    if (!card) continue;
    const key = `${item.fromLevel}:${card.strategy}`;
    const retained = cards.get(key);
    if (retained?.nativeCheck?.matched === false) continue;
    if (!retained || item.nativeCheck?.matched === false) cards.set(key, item);
  }
  if (!cards.size && !pending?.situationCard) return;
  const section = document.createElement('section');
  section.className = 'sic-situation-cards';
  const heading = document.createElement('h5');
  heading.textContent = 'Situation cards';
  section.append(heading);
  const render = (card: NonNullable<NativeResolution['situationCard']>, stamp: string, item?: DirectionalReturn) => {
    const article = document.createElement('article');
    article.className = 'sic-situation-card';
    const header = document.createElement('header'), mode = document.createElement('span'), title = document.createElement('h6');
    mode.textContent = `${stamp} · ${card.mode}`;
    title.textContent = card.triggerCard ? card.strategy + ' · ' + labels[card.strategy] : labels[card.strategy];
    header.append(mode, title);
    const situation = document.createElement('p');
    situation.textContent = card.situation;
    const need = document.createElement('p');
    const evidence = card.evidenceActions.filter(action => action > 0);
    need.textContent = evidence.length ? `${card.need} · evidence from action ${evidence.at(-1)}` : card.need;
    article.append(header, situation, need);
    if (card.predictionSupport) {
      const proof = document.createElement('p');
      const { actions, compatibleRelations } = card.predictionSupport;
      const returns = actions.length ? ` · actions ${actions.join(', ')}` : '';
      proof.textContent = `${actions.length} supporting returns${returns} · ${compatibleRelations} compatible relations`;
      article.append(proof);
    }
    if (item) {
      const command = commands[item.command] ?? item.decision?.steps[0]?.action ?? 'Command';
      const result = document.createElement('p');
      result.textContent = `${command} · ${item.toLevel > item.fromLevel ? 'Level completed'
        : item.nativeCheck?.matched === true ? 'Prediction matched'
          : item.nativeCheck?.matched === false ? 'Prediction contradicted' : 'Return observed'}`;
      article.append(result, ...strategyEvidenceFrames(item, palette, 'Action ' + item.sequence));
    }
    const ranking = document.createElement('details'), summary = document.createElement('summary');
    summary.textContent = 'Strategy order';
    ranking.append(summary, renderAgenda('Strategy order', labels, card.agenda));
    ranking.dataset.sicSituationOrder = stamp;
    ranking.open = openRankings.has(stamp);
    article.append(ranking);
    section.append(article);
  };
  if (pending?.situationCard && pending.pending) render(pending.situationCard, 'Next action');
  for (const item of cards.values()) render(item.decision!.situationCard!, `Level ${item.fromLevel} · action ${item.sequence}`, item);
  container.append(section);
}

function renderGenericTimeline(panel: HTMLElement, container: Element, selected: ReturnType<typeof strategyTimeline>,
  palette: readonly string[], expanded: ReadonlyMap<string | undefined, boolean>): void {
  const lastContradiction = selected.filter(item => item.status === 'contradicted').at(-1);
  const section = document.createElement('section');
  section.className = 'sic-strategy-configurations';
  const heading = document.createElement('h5');
  heading.textContent = 'Strategy timeline';
  section.append(heading);
  if (!selected.length) {
    const note = document.createElement('p');
    note.textContent = 'No native plan and return recorded in this session yet.';
    section.append(note);
  }
  const statuses = { contradicted: 'Prediction contradicted', advanced: 'Level advanced', replaced: 'Plan replaced',
    confirmed: 'Prediction matched', unverified: 'No confirmed prediction' };
  const nav = document.createElement('nav'), list = document.createElement('ol');
  nav.className = 'sic-strategy-chain';
  nav.setAttribute('aria-label', 'Strategy timeline by action');
  const key = (n: number) => `method:${n}`;
  for (const episode of selected) {
    const { first, last, previous, next, rule, status } = episode;
    const action = (item: DirectionalReturn) => item.decision?.steps[0]?.action ?? commands[item.command] ?? 'Action';
    const actions = first.sequence === last.sequence ? String(first.sequence) : `${first.sequence}–${last.sequence}`;
    const operation = compositionOperations.find(item => item.key === first.decision?.operation);
    const searchOperation = compositionOperations.find(item => item.key === first.decision?.searchOperation);
    const operations = [searchOperation?.key, operation?.key].filter(Boolean).join(' → ');
    const badge = operations ? ` · ${operations}` : '';
    const row = document.createElement('li');
    row.append(strategyJump(section, key(first.sequence), `${actions} · ${statuses[status]}${badge}`));
    list.append(row);
    const details = document.createElement('details'), title = document.createElement('summary');
    details.className = 'sic-details';
    details.dataset.sicMethod = String(first.sequence);
    details.dataset.strategyChoice = key(first.sequence);
    details.open = expanded.get(details.dataset.sicMethod) ?? episode === lastContradiction;
    const viewStrategy = first.decision?.viewStrategy;
    const informationStrategy = first.decision?.informationStrategy;
    const chosen = first.decision?.recoveryDecision?.strategy ?? first.decision?.frontierStrategy?.title ?? viewStrategy?.title ?? informationStrategy?.title;
    const method = chosen ?? rule?.title;
    const subject = method ?? (first.decision?.question ? nativeLabel(first.decision.question) : 'Observe an action return');
    title.textContent = `L${first.fromLevel} · ${actions} · ${subject} · ${statuses[status]}${badge}`;
    details.append(title);
    const facts = document.createElement('dl');
    const planText = (item: DirectionalReturn) => (item.decision?.steps.slice(0, 5).map(step => step.action).join(' → ') || action(item))
      + ((item.decision?.remainingSteps ?? 0) > 5 ? ' → …' : '');
    const expected = last.decision?.steps[0]?.expected;
    const check = last.nativeCheck?.reason;
    const factsList: [string, string][] = [];
    const missingControl = first.decision?.missingControl;
    if (missingControl) factsList.push(['Sub-strategy', missingControlLabel],
      ['Command under study', commands[Number(missingControl.action.slice(6))] ?? missingControl.action]);
    if (missingControl?.agenda) factsList.push(['Why this test applies', missingControl.agenda.reason]);
    if (missingControl?.trigger) factsList.push(['Trigger card', `${nativeLabel(missingControl.trigger.mode)} · ${missingControl.trigger.reason}`]);
    if (operation && rule) factsList.push(['SIC strategy rule', rule.title]);
    if (rule) factsList.push(['Need', rule.need], ['Situation', rule.situation]);
    if (searchOperation) factsList.push(['Access search', `${searchOperation.key} · ${searchOperation.description}`]);
    if (operation) factsList.push(['Native composition operation', `${operation.key} · ${operation.description}`]);
    const frontierStrategy = first.decision?.frontierStrategy;
    if (frontierStrategy) {
      factsList.push(['Frontier strategy', frontierStrategy.title], ['Information objective', frontierStrategy.objective.label]);
      if (frontierStrategy.viewContinuity) factsList.push(['Situation', 'An obstruction or a newly revealed portion of the board left a question about how to continue.']);
      const opening = frontierStrategy.opening;
      if (opening) factsList.push(['Opening curiosity', `${opening.mode === 'active' ? 'Selected' : 'Shadow candidate'} ${opening.command}. ${opening.relations} distinct neighboring relations. Native order selected ${opening.baseline}.`]);
      const learned = last.nativeCheck?.frontierOutcome;
      if (learned?.objective === frontierStrategy.objective.id) factsList.push(['Information outcome', learned.status === 'observed'
        ? 'The untried input was executed and its public return was acquired.'
        : 'The observed route was interrupted before the untried input.']);
      if (frontierStrategy.inputOrder) factsList.push(['Experiment priority', frontierInputOrders[frontierStrategy.inputOrder]]);
      const localRule = frontierStrategy.localRule;
      if (localRule) factsList.push([localRule.title, `${localRule.matched ? localRule.mode === 'active' ? 'Applied' : 'Matched in shadow' : 'Did not match'}. ${localRule.reason}`]);
      if (frontierStrategy.choices && frontierStrategy.choices.least_tried !== frontierStrategy.choices.command_order) {
        const { least_tried, command_order } = frontierStrategy.choices;
        factsList.push(['Choice on this board', `Least-used: ${least_tried} · Stable order: ${command_order}`]);
      }
    }
    if (viewStrategy) {
      factsList.push(['Need', 'Observe access to more of the board'], ['Information objective', viewStrategy.objective.label]);
      if (viewStrategy.expectedPixels !== null) factsList.push(['Potential new screen area', `${viewStrategy.expectedPixels} pixels if the forecast screen shift occurs.`]);
      const returned = last.nativeCheck?.viewOutcome;
      if (returned?.objective === viewStrategy.objective.id) factsList.push(['Observed screen return', returned.status === 'unregistered'
        ? 'The two views could not be aligned reliably.' : returned.status === 'expanded' ? `${returned.newPixels} newly visible pixels.` : 'No new area was measured.']);
    }
    if (informationStrategy) {
      factsList.push(['Need', 'Tell apart explanations consistent with earlier observations'], ['Information objective', informationStrategy.objective.label]);
      if (informationStrategy.distinctOutcomes !== null) factsList.push(['Distinct predicted returns', String(informationStrategy.distinctOutcomes)]);
      const preference = informationStrategy.preference;
      if (preference) factsList.push(['Information priority', `${informationStrategies[preference.strategy]} · at least ${preference.minimumOutcomes} distinct predicted returns.
        ${preference.preferred
          ? `${preference.mode === 'shadow' ? 'Shadow comparison' : 'Active comparison'} · usual order ${preference.baseline} · preferred ${preference.preferred} (${preference.preferredOutcomes} predicted returns).`
          : 'No candidate matching this preference reached the same preservation tier.'}`]);
      if (informationStrategy.openingComplexity !== undefined) factsList.push(['Opening curiosity', `${informationStrategy.openingComplexity} distinct relations tested.`]);
      if (informationStrategy.openingShadow) factsList.push(['Opening curiosity in shadow',
        `${informationStrategy.openingShadow.command} tests ${informationStrategy.openingShadow.relations} distinct relations.`]);
      const returned = last.nativeCheck?.informationOutcome;
      if (returned?.objective === informationStrategy.objective.id) factsList.push(['Prediction checks',
        `${returned.matched} matched · ${returned.contradicted} contradicted · ${returned.unknown} unresolved`]);
    }
    if (!operation && first.decision?.question) factsList.push(['What the engine is trying', nativeLabel(first.decision.question)]);
    factsList.push(['Plan', planText(first)], ['Return', `${last.sequence} · ${action(last)} · ${statuses[status]}${expected ? ` · Expected: ${expected}` : ''}.`]);
    if (check && status === 'contradicted') factsList.push(['Native check', nativeLabel(check)]);
    if (status === 'contradicted' && last.toLevel > last.fromLevel) {
      factsList.push(['Progress', `The game still advanced to level ${last.toLevel}.`]);
    }
    if ((status === 'contradicted' || status === 'replaced') && next) {
      factsList.push(['Next plan', `Action ${next.sequence} · ${planText(next)}.`]);
      if (isLevelCompletion(last.decision?.objective) && isLevelCompletion(next.decision?.objective)) {
        factsList.push(['Objective', 'The objective of completing the level stayed the same.']);
      }
    }
    if (status === 'contradicted' || status === 'replaced') {
      factsList.push(['Still uncertain', status === 'contradicted'
        ? 'The return invalidates the prediction for this step. It does not establish why the prediction failed.'
        : 'The next plan was different; the engine did not report that this return refuted the previous plan.']);
    }
    const recoveryDecision = first.decision?.recoveryDecision;
    if (recoveryDecision) {
      factsList.push(['SIC need', recoveryDecision.need], ['Active strategy', recoveryDecision.strategy],
        ['Configured search limits', `${recoveryDecision.maxDepth} moves · ${recoveryDecision.maxNodes} states`]);
      if (recoveryDecision.objective) factsList.push(['Recovery objective', recoveryDecision.objective.label]);
      if (recoveryDecision.packDigest) factsList.push(['Pack revision', recoveryDecision.packDigest.slice(0, 12)]);
      const recoveryNeed = last.nativeCheck?.recoveryNeed;
      if (recoveryNeed?.status === 'assigned') factsList.push(['Need status', 'Assigned · the engine checked this step and continues the search.']);
      if (recoveryNeed?.status === 'satisfied') factsList.push(['Need status', 'Satisfied · the game confirmed progression.']);
      if (recoveryNeed?.status === 'refuted') factsList.push(['Need status', 'Refuted · the revised projection disagreed with the return.']);
      if (recoveryNeed?.status === 'expired') factsList.push(['Need status', 'Expired · the current evidence can no longer authorize recovery.']);
    }
    for (const [name, description] of factsList) {
      const term = document.createElement('dt'), value = document.createElement('dd');
      term.textContent = name; value.textContent = description; facts.append(term, value);
    }
    details.append(facts);
    if (recoveryDecision?.agenda?.length) {
      const context = document.createElement('p');
      context.textContent = recoveryDecision.situationAction === undefined ? 'Judged from the current board.'
        : `Judged from the board after action ${recoveryDecision.situationAction}.`;
      details.append(context, renderAgenda('Contact recovery priority', contactRecoveryStrategies, recoveryDecision.agenda, recoveryDecision.agendaEvidence));
    }
    if (frontierStrategy?.agenda.length) details.append(renderAgenda('Exploration strategy priority', frontierStrategies, frontierStrategy.agenda));
    if (viewStrategy?.agenda.length) details.append(renderAgenda('View access strategies', viewStrategies, viewStrategy.agenda, viewStrategy.agendaEvidence));
    if (informationStrategy?.agenda.length) details.append(renderAgenda('Information experiments', informationStrategies, informationStrategy.agenda));
    const recoveryOperations = first.decision?.recoveryOperations;
    if (recoveryOperations?.length) {
      const recovery = document.createElement('ol');
      recovery.className = 'sic-recovery-timeline';
      recovery.setAttribute('aria-label', 'How the blocked plan recovered');
      for (const { key: op, finding } of recoveryOperations) {
        const step = document.createElement('li');
        step.textContent = `${op} · ${finding}`;
        recovery.append(step);
      }
      details.append(recovery);
      const action = first.decision?.recoveryAction;
      const source = selected.find(item => action === item.last.sequence && item.first.sessionId === first.sessionId);
      if (source) details.append(strategyJump(section, key(source.first.sequence), `See the counterexample at action ${action}`));
    }
    const source = status === 'contradicted' || status === 'replaced' ? last : followsContradiction(episode) ? previous : last;
    const addSprites = () => {
      if (!details.open || details.querySelector('[data-return-sprites]') || !source) return;
      const samples = document.createElement('div');
      samples.dataset.returnSprites = '';
      samples.append(...strategyEvidenceFrames(source, palette, `Action ${source.sequence}`));
      if (status === 'contradicted' && next) samples.append(...strategyEvidenceFrames(next, palette, `New plan · action ${next.sequence}`));
      if (!samples.querySelector('canvas')) {
        const note = document.createElement('p');
        note.textContent = 'No localized sprite retained for this return.';
        samples.append(note);
      }
      details.append(samples);
    };
    details.addEventListener('toggle', addSprites);
    section.append(details);
    addSprites();
  }
  if (selected.length) {
    nav.append(list);
    heading.after(nav);
  }
  container.append(section);
}

function strategyEvidenceFrames(item: DirectionalReturn, palette: readonly string[], prefix: string): HTMLElement[] {
  const frames: (readonly [string, NativeRows | null])[] = [];
  const subject = item.decision?.sprites.find(sprite => sprite.label === 'Clicked area')
    ?? item.decision?.sprites.find(sprite => sprite.label.startsWith('Controlled footprint'));
  if (subject) frames.push([`${prefix} · ${subject.label} before`, subject.before], [`${prefix} · same area after`, subject.after]);
  for (const sprite of item.decision?.sprites ?? []) {
    if (sprite.label === 'Controlled root' || sprite.label.startsWith('Material ') || sprite.label === 'Composition investigated'
      || sprite.label === 'Curiosity candidate in shadow' || sprite.label === 'Related visible element') {
      frames.push([`${prefix} · ${sprite.label} before`, sprite.before], [`${prefix} · same area after`, sprite.after]);
    }
  }
  const destination = item.decision?.sprites.find(sprite => sprite.label === 'Predicted destination');
  if (destination) frames.push([`${prefix} · predicted destination before`, destination.before],
    [`${prefix} · what returned there`, destination.after]);
  if (item.translation) frames.push([`${prefix} · moved sprite`, item.translation.sprite], [`${prefix} · destination before`, item.translation.targetBefore]);
  else if (item.stationary) frames.push([`${prefix} · stationary sprite`, item.stationary.sprite], [`${prefix} · area ahead`, item.stationary.ahead]);
  for (const [index, changed] of (item.changes?.samples ?? []).slice(0, item.nativeCheck?.matched === false ? 3 : 1).entries()) {
    frames.push([`${prefix} · change ${index + 1} before`, changed.before], [`${prefix} · change ${index + 1} after`, changed.after]);
  }
  if (!frames.length && item.decision?.strategyTarget) frames.push([`${prefix} · planned area`, item.decision.strategyTarget.before]);
  return frames.length ? [renderFrames(frames, palette)] : [];
}

function renderStrategyEpisodes(panel: HTMLElement, container: Element, returns: readonly DirectionalReturn[], timeline: ReturnType<typeof strategyTimeline>, pending: NativeResolution | null,
  level: number | undefined, palette: readonly string[], expanded: ReadonlyMap<string | undefined, boolean>): void {
  const last = returns.at(-1);
  const episodes = last ? strategyEpisodes(returns, last.sessionId) : [];
  const current = pending ? explainDecision(pending).filter(rule => rule.title) : [];
  const priorLevel = episodes.filter(item => item.first.fromLevel !== level).at(-1)?.first.fromLevel;
  const visible = episodes.filter(item => item.first.fromLevel === level || item.first.fromLevel === priorLevel).slice(-16);
  if (!visible.length && !current.length) return;
  const section = document.createElement('section');
  section.className = 'sic-strategy-configurations';
  const heading = document.createElement('h5');
  heading.textContent = 'Immediate aims and their evidence';
  const intro = document.createElement('p');
  intro.textContent = 'What the engine tried to find out or achieve, and what the game returned.';
  section.append(heading, intro);
  const important = new Set(['colorContact', 'reserveContact', 'reserveAndColor', 'targetContact']);
  const cardId = (first: DirectionalReturn, when: string) => `${first.sessionId}:${first.sequence}:${when}`;
  const chainLevel = visible.filter(item => item.configuration.when === 'colorContact'
    || item.configuration.when === 'reserveAndColor').at(-1)?.first.fromLevel;
  const chain = visible.filter(({ configuration, first, last: end }) => first.fromLevel === chainLevel
    && (important.has(configuration.when) || (configuration.when === 'reserveRoute' && end.decision?.context?.effect === 'modifier')));
  if (chain.length > 1) {
    const nav = document.createElement('nav'), list = document.createElement('ol');
    nav.setAttribute('aria-label', `Level ${chainLevel} strategy sequence`);
    nav.className = 'sic-strategy-chain';
    const title = document.createElement('h6');
    title.textContent = `Level ${chainLevel} · Sequence of immediate aims`;
    for (const { configuration, first, last: end } of chain) {
      const row = document.createElement('li');
      const label = configuration.when === 'reserveRoute' ? 'Test orientation'
        : configuration.when === 'reserveContact' ? 'Recharge' : configuration.when === 'colorContact' ? 'Test color'
          : configuration.when === 'reserveAndColor' ? 'Color and reserve' : 'Try the target';
      row.append(strategyJump(section, cardId(first, configuration.when), `${end.sequence} · ${label}`));
      list.append(row);
    }
    nav.append(title, list);
    section.append(nav);
  }
  for (const configuration of current) {
    if (visible.some(item => item.configuration.when === configuration.when && item.last.decision?.proposalRef === pending?.proposalRef)) continue;
    const active = document.createElement('p');
    active.textContent = `Proposed · ${configuration.title}: ${configuration.need}. ${configuration.choice}`;
    section.append(active);
  }
  for (const { configuration, first, last: end } of visible) {
    const start = first.decision!, decision = end.decision!;
    const strategy = start.context?.strategy;
    const details = document.createElement('details'), title = document.createElement('summary');
    details.className = 'sic-details';
    details.dataset.strategyChoice = cardId(first, configuration.when);
    details.open = expanded.get(details.dataset.strategyChoice) ?? (important.has(configuration.when)
      && !visible.some(other => other.configuration.when === configuration.when && other.first.sequence > first.sequence));
    const actions = first.sequence === end.sequence ? `action ${first.sequence}` : `actions ${first.sequence}–${end.sequence}`;
    const orientation = configuration.when === 'reserveRoute' && decision.context?.effect === 'modifier';
    title.textContent = `L${first.fromLevel} · ${actions} · ${orientation ? 'Test orientation within the reserve' : configuration.title}`;
    const facts = document.createElement('dl');
    const evidence = [
      strategy?.color === 'different' && (configuration.when === 'colorContact' || configuration.when === 'reserveAndColor')
        ? 'The compared motifs had different colors.' : null,
      strategy?.meter ? `At selection: about ${strategy.meter.steps} moves before the gauge ran out at the observed rate.` : null,
      strategy?.directCost != null && strategy.capacityNeeded
        ? `The direct route needed at least ${strategy.directCost} moves.` : null,
      strategy?.totalCost != null && strategy.plannedCharges > 0
        ? `The engine projected ${strategy.totalCost} moves with ${strategy.plannedCharges} recharge ${strategy.plannedCharges === 1 ? 'stop' : 'stops'}.` : null,
      strategy?.colorWitness != null ? `The engine reused the color effect seen at action ${strategy.colorWitness}.` : null,
    ].filter(Boolean).join(' ');
    const meter = decision.strategyMeter;
    const measured = meter?.unitsAfter != null ? ` Gauge length: ${meter.unitsBefore} → ${meter.unitsAfter} pixels.` : '';
    const poseAfter = orientation ? orientationAfter(end, returns) : null;
    const pose = poseAfter === 'aligned' ? ' Before the next action, the engine measured aligned motifs.'
      : poseAfter === 'different' ? ' Before the next action, the engine still measured an orientation difference.' : '';
    const factsList = [
      ['Need', configuration.need],
      ['Situation', [configuration.situation, evidence].filter(Boolean).join(' ')],
      ['Choice', orientation ? 'Reach the orientation contact while keeping enough reserve to continue.' : configuration.choice],
      ['Return', strategyOutcome(configuration, end) + pose + measured],
    ] as const;
    for (const [name, description] of factsList) {
      const term = document.createElement('dt'), value = document.createElement('dd');
      term.textContent = name; value.textContent = description;
      facts.append(term, value);
    }
    details.append(title, facts);
    const method = timeline.find(episode => first.sequence >= episode.first.sequence && first.sequence <= episode.last.sequence);
    if (method?.rule && panel.querySelector(`[data-sic-method="${method.first.sequence}"]`)) {
      details.append(perspectiveJump(panel, 'strategies', `[data-sic-method="${method.first.sequence}"]`, `Strategy: ${method.rule.title}`));
      const methodCard = panel.querySelector(`[data-sic-method="${method.first.sequence}"]`)!;
      methodCard.append(perspectiveJump(panel, 'objectives', `[id="sic-aim-${first.sequence}-${configuration.when}"]`, 'See the immediate aim'));
    }
    details.id = `sic-aim-${first.sequence}-${configuration.when}`;
    const links = strategyLinks({ configuration, first, last: end }, episodes, returns);
    const uncertainty = configuration.when === 'reserveContact'
      ? 'A gauge rise confirms this return; it does not establish that every similar tile refills it.'
      : configuration.when === 'colorContact'
        ? 'This contact tests one color transition. Other colors or repeat contacts may behave differently.'
        : configuration.when === 'targetContact'
          ? 'The successful contact shows which conditions held together. It does not isolate which of them are necessary.'
          : orientation ? 'A pose measurement can justify the next step. It does not establish that every approach produces the same rotation.'
            : null;
    if (uncertainty) {
      const note = document.createElement('p');
      note.textContent = `Still uncertain: ${uncertainty}`;
      details.append(note);
    }
    const frames = () => {
      if (!details.open || details.querySelector('.sic-sprites')) return;
      const target = decision.strategyTarget ?? start.strategyTarget;
      const terminal = decision.remainingSteps === 1 && decision.stepIndex != null;
      if (target) details.append(renderFrames([['Planned tile · before', target.before],
        ['Planned tile · after the last step', terminal ? target.after : null]], palette));
      if (configuration.when === 'colorContact' || configuration.when === 'reserveAndColor' || configuration.when === 'targetContact' || orientation) {
        for (const [index, sprite] of decision.sprites.filter(sprite => sprite.label.startsWith('Pattern compared')).entries()) {
          details.append(renderFrames([[`Motif ${index + 1} · before`, sprite.before],
            [`Motif ${index + 1} · after`, sprite.after]], palette));
        }
      }
      if (meter || start.strategyMeter) {
        details.append(renderStrategyGauge(meter ? [['Gauge · before the last step', meter.before],
          ['Gauge · after the last step', meter.after]] : [['Gauge · at selection', start.strategyMeter!.before]], palette));
      }
      if (links.length) {
        const reused = document.createElement('details');
        reused.className = 'sic-details sic-strategy-reuse';
        const summary = document.createElement('summary');
        summary.textContent = 'What the engine used';
        reused.append(summary);
        for (const link of links) {
          const sourceCard = visible.find(item => item.first.sequence <= link.source.sequence && item.last.sequence === link.source.sequence);
          const jump = sourceCard ? strategyJump(section, cardId(sourceCard.first, sourceCard.configuration.when), `See action ${link.source.sequence}`) : null;
          renderStrategyLink(reused, link, first, palette, jump);
        }
        details.append(reused);
      }
    };
    details.addEventListener('toggle', frames);
    section.append(details);
    frames();
  }
  container.append(section);
}

function perspectiveJump(panel: HTMLElement, tab: 'strategies' | 'objectives', selector: string, label: string) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'sic-evidence-link';
  button.textContent = label;
  button.addEventListener('click', () => {
    const target = panel.querySelector<HTMLElement>(selector);
    if (!target) return;
    selectPerspective(panel, panel.querySelector<HTMLButtonElement>(`#sic-${tab}-tab`)!);
    const subpane = target.closest('[id="sic-past-pane"], [id="sic-present-pane"], [id="sic-future-pane"]');
    if (subpane) selectPerspective(panel, panel.querySelector<HTMLButtonElement>(`[aria-controls="${subpane.id}"]`)!);
    const parent = target.parentElement?.closest('details');
    if (parent) parent.open = true;
    if (target instanceof HTMLDetailsElement) target.open = true;
    (target.querySelector('summary') ?? target).focus();
    target.scrollIntoView({ block: 'nearest' });
  });
  return button;
}

function strategyJump(section: HTMLElement, id: string, label: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'sic-evidence-link';
  button.textContent = label;
  button.addEventListener('click', () => {
    const target = [...section.querySelectorAll<HTMLDetailsElement>('details[data-strategy-choice]')]
      .find(details => details.dataset.strategyChoice === id);
    if (!target) return;
    target.open = true;
    target.querySelector('summary')?.focus();
    target.scrollIntoView({ block: 'nearest' });
  });
  return button;
}

function renderStrategyGauge(frames: readonly (readonly [string, NativeRows | null])[], palette: readonly string[]): HTMLElement {
  const group = renderFrames(frames, palette);
  group.classList.add('sic-strategy-gauge');
  for (const canvas of group.querySelectorAll('canvas')) {
    const scale = Math.min(3, 168 / canvas.width, 72 / canvas.height);
    canvas.style.width = `${canvas.width * scale}px`;
    canvas.style.height = `${canvas.height * scale}px`;
  }
  return group;
}

function renderStrategyLink(container: Element, link: StrategyLink, first: DirectionalReturn, palette: readonly string[],
  jump: HTMLButtonElement | null): void {
  const section = document.createElement('div'), text = document.createElement('p');
  const action = link.source.sequence, source = link.source.decision, current = first.decision;
  if (link.kind === 'gauge') {
    const a = source?.strategyMeter, b = current?.strategyMeter;
    text.textContent = `Measured again: the same gauge refilled at action ${action}. This choice used its current reading (${b?.unitsBefore} pixels).`;
    section.append(text);
    if (a?.after && b) section.append(renderStrategyGauge([[`After action ${action}`, a.after], ['Gauge at this choice', b.before]], palette));
  } else {
    text.textContent = link.kind === 'color' ? `Measured again: the motifs that matched after action ${action} still matched when this choice was made.`
      : link.kind === 'nativeColor' ? `Cited by 0.68: the earlier color effect at action ${action}.`
        : link.kind === 'nativePattern' ? `Cited by 0.68: the change to one motif at action ${action}.`
          : `Cited by 0.68: the earlier contact used to plan the approach at action ${action}.`;
    section.append(text);
    const sourceMotifs = source?.sprites.filter(sprite => sprite.label.startsWith('Pattern compared')) ?? [];
    const currentMotifs = current?.sprites.filter(sprite => sprite.label.startsWith('Pattern compared')) ?? [];
    for (const [index, sprite] of sourceMotifs.entries()) {
      section.append(renderFrames([
        [`Motif ${index + 1} · before action ${action}`, sprite.before],
        [`Motif ${index + 1} · after action ${action}`, sprite.after],
        [`Motif ${index + 1} · this choice`, currentMotifs[index]?.before ?? null],
      ], palette));
    }
  }
  if (jump) section.append(jump);
  container.append(section);
}

function renderRecoveryContinuation(section: HTMLElement, first: DirectionalReturn,
  returns: readonly DirectionalReturn[], palette: readonly string[]): void {
  const plans = recoveryContinuation(first, returns);
  if (!plans.length) return;
  const heading = document.createElement('h5');
  heading.textContent = 'From the first contact to the exit';
  const timeline = document.createElement('ol');
  timeline.className = 'sic-recovery-timeline';
  for (const start of plans) {
    const comparison = compareRecoveryRoute(start, returns)!;
    const end = comparison.executed.at(-1) ?? start;
    const plan = start.decision!;
    const context = plan.context;
    const row = document.createElement('li'), details = document.createElement('details');
    const title = document.createElement('summary');
    const contact = context?.access === 'contact' && comparison.completed;
    const range = start.sequence === end.sequence ? `Action ${start.sequence}` : `Actions ${start.sequence}–${end.sequence}`;
    const label = end.toLevel > end.fromLevel ? `Exit · Level ${end.toLevel}`
      : contact && context.effect === 'modifier' ? 'Orientation contact'
        : contact && context.effect === 'capacity_probe' ? 'Reserve contact'
          : contact && context.effect === 'peer' ? 'Target contact'
            : comparison.abandoned ? 'Route replaced' : 'Approach';
    title.textContent = `${range} · ${label}`;
    row.dataset.sicPlanAction = String(start.sequence);
    details.append(title);
    details.addEventListener('toggle', () => {
      if (!details.open || details.childElementCount > 1) return;
      const note = document.createElement('p');
      note.textContent = plan.question ? nativeLabel(plan.question).replace(/[.!?]$/, '') + '.' : 'The proposal has no recorded question.';
      details.append(note);
      if (context?.entryActions.length && context.entryDelta !== null) {
        const evidence = document.createElement('p');
        const gap = context.residual === 0 ? 'The motifs are aligned.' : context.residual === null ? ''
          : `The motifs are ${context.residual} quarter turns apart.`;
        evidence.textContent = `The plan uses a rotation of ${context.entryDelta} quarter turn(s) per contact. ${gap}`;
        details.append(evidence);
        const links = document.createElement('div');
        links.className = 'sic-animation-controls';
        for (const action of context.entryActions) {
          const source = plans.find(item => item.sequence <= action
            && (compareRecoveryRoute(item, returns)?.executed.at(-1)?.sequence ?? item.sequence) >= action);
          if (!source || source.sequence >= start.sequence) continue;
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = `Contact at action ${action}`;
          button.addEventListener('click', () => {
            const target = timeline.querySelector<HTMLDetailsElement>(`[data-sic-plan-action="${source.sequence}"] > details`);
            if (!target) return;
            target.open = true;
            target.querySelector('summary')?.focus();
          });
          links.append(button);
        }
        if (links.childElementCount) details.append(links);
      } else if (context?.orientation === 'aligned' || context?.orientation === 'different') {
        const orientation = document.createElement('p');
        orientation.textContent = context.orientation === 'aligned' ? 'The engine measures the two motifs as aligned.' : 'The engine measures different orientations for the two motifs.';
        details.append(orientation);
      }
      if (contact) {
        if (end.rotation) details.append(renderFrames([
          ['Tile entered', end.rotation.tile],
          ['Orientation before', end.rotation.before],
          ['Orientation after', end.rotation.after],
        ], palette));
        const sprites = end.decision?.sprites.filter(sprite => sprite.label.startsWith('Pattern compared')) ?? [];
        for (const sprite of sprites) details.append(renderFrames([
          [`${sprite.label} · before contact`, sprite.before],
          ['After contact', sprite.after],
        ], palette));
        if (end.toLevel > end.fromLevel) {
          const boundary = document.createElement('p');
          boundary.textContent = `The return advances to level ${end.toLevel}.`;
          details.append(boundary, renderFrames((end.animation ?? []).map(item => [`Return frame ${item.index}`, item.rows] as const), palette));
        }
      }
      renderDecisionConfigurations(details, plan);
      renderRecoveryComparison(details, start, returns, palette);
    });
    row.append(details);
    timeline.append(row);
  }
  section.append(heading, timeline);
}

function renderRecoveryComparison(section: HTMLElement, start: DirectionalReturn, returns: readonly DirectionalReturn[],
  palette: readonly string[]): void {
  const plan = start.decision!;
  const comparison = compareRecoveryRoute(start, returns)!;
  const { executed, replacement, interruption, completed, abandoned } = comparison;
  const confirmed = executed.filter(item => item.nativeCheck?.matched === true).length;
  const differed = executed.filter(item => item.nativeCheck?.matched === false).length;
  const summary = document.createElement('p');
  summary.textContent = `${executed.length}/${plan.remainingSteps} steps executed · ${confirmed} confirmed · ${differed} differed · ${executed.length - confirmed - differed} without a verified prediction.`;
  section.append(summary);
  if (replacement || interruption || completed) {
    const event = document.createElement('p');
    if (replacement) {
      event.textContent = abandoned
        ? `Replanned at action ${replacement.sequence}. The remaining ${plan.remainingSteps - executed.length} steps of the old route were left unexecuted.`
        : `Route completed. The engine proposed a new plan at action ${replacement.sequence}.`;
    } else if (interruption) {
      event.textContent = `Action ${interruption.sequence} ${interruption.restart ? 'restarted the board' : 'changed the level'}.`
        + (abandoned ? ' The rest of this route was left unexecuted.' : '');
    } else event.textContent = 'All steps in this proposal were executed.';
    section.append(event);
  }
  const choices = document.createElement('select');
  choices.setAttribute('aria-label', 'Compare recovery steps');
  for (const [index, step] of plan.steps.entries()) {
    const item = executed[index];
    const status = item?.nativeCheck?.matched === true ? 'Confirmed' : item?.nativeCheck?.matched === false ? 'Prediction differed'
      : item ? 'Executed · no verified prediction' : abandoned ? 'Left unexecuted' : 'Pending or unavailable';
    choices.add(new Option(`Step ${index + 1} · ${step.action} · ${status}`, String(index)));
  }
  if (replacement) choices.add(new Option(`Action ${replacement.sequence} · New proposal`, 'replacement'));
  const content = document.createElement('div');
  const update = () => {
    const index = Number(choices.value);
    const item = choices.value === 'replacement' ? replacement : executed[index];
    content.replaceChildren();
    const planned = plan.route[index + 1];
    if (!item && !planned) return;
    const position = document.createElement('p');
    const movement = item?.translation;
    if (planned) {
      position.textContent = `Planned position (${planned.join(', ')})`
        + (movement ? ` · Observed position (${movement.to.slice(0, 2).join(', ')})` : '.');
      content.append(position);
    }
    if (!item) return;
    const decision = item.decision;
    const evidence = document.createElement('p');
    evidence.textContent = choices.value === 'replacement'
      ? `Action ${item.sequence} · ${decision?.steps[0]?.action ?? commands[item.command]} starts the new proposal.`
      : `Action ${item.sequence} · ${item.nativeCheck?.reason ? nativeLabel(item.nativeCheck.reason) : 'No native check retained'}.`;
    content.append(evidence, renderFrames([
      ['Controlled sprite before', decision?.sprites.find(sprite => sprite.label === 'Controlled footprint before the step')?.before ?? null],
      ['Returned pixels at planned position', decision?.destinationSprite ?? null],
      ['Observed moving sprite', item.translation?.sprite ?? null],
    ], palette));
  };
  choices.addEventListener('change', update);
  if (start.routeBoard) {
    const executedSegments = executed.flatMap(item => {
      const movement = item.translation;
      if (movement) return [[[movement.from[0], movement.from[1]], [movement.to[0], movement.to[1]]] as const];
      const route = item.decision?.route;
      return item.nativeCheck?.matched === true && route?.[0] && route[1] ? [[route[0], route[1]] as const] : [];
    });
    section.append(renderRoute(start.routeBoard, plan.route, executedSegments, palette));
  }
  section.append(choices, content);
  update();
}

function renderRoute(rows: NativeRows, points: readonly (readonly [number, number])[],
  executed: readonly (readonly [readonly [number, number], readonly [number, number]])[],
  palette: readonly string[]): HTMLElement {
  const figure = document.createElement('figure');
  figure.className = 'sic-route';
  const width = rows[0]?.length ?? 0, height = rows.length;
  const canvas = document.createElement('canvas');
  canvas.width = width * 3;
  canvas.height = height * 3;
  const ctx = canvas.getContext('2d');
  if (!ctx) return figure;
  rows.forEach((row, y) => row.forEach((color, x) => {
    ctx.fillStyle = palette[color] ?? '#000';
    ctx.fillRect(x * 3, y * 3, 3, 3);
  }));
  const draw = (color: string, line: number) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x * 3 + 1.5, y * 3 + 1.5) : ctx.moveTo(x * 3 + 1.5, y * 3 + 1.5));
    ctx.strokeStyle = color;
    ctx.lineWidth = line;
    ctx.stroke();
  };
  draw('#111', 4);
  draw('#fff', 2);
  ctx.beginPath();
  for (const [[x, y], [toX, toY]] of executed) {
    ctx.moveTo(x * 3 + 1.5, y * 3 + 1.5);
    ctx.lineTo(toX * 3 + 1.5, toY * 3 + 1.5);
  }
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#64e9e2';
  ctx.stroke();
  for (const [index, [x, y]] of points.entries()) {
    ctx.fillStyle = index === 0 ? '#64e9e2' : index === points.length - 1 ? '#ffd15a' : '#fff';
    ctx.fillRect(x * 3, y * 3, 3, 3);
  }
  const caption = document.createElement('figcaption');
  caption.textContent = 'White shows the proposed route. Turquoise shows observed movements and positions confirmed by the engine.';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', `Proposed and executed route on the restored board. ${executed.length} movement segments shown.`);
  figure.append(canvas, caption);
  return figure;
}

function describePlanObjective(source: Pick<NativeResolution, 'objective' | 'objectiveSource'> | null | undefined) {
  if (source?.objectiveSource === 'native' && isLevelCompletion(source.objective)) return 'Native plan objective: complete the current level.';
  if (source?.objectiveSource === 'native' && source.objective) return `Native plan objective: ${nativeLabel(source.objective)}.`;
  if (source?.objectiveSource === 'question' && source.objective) return `Immediate aim from the native proposal: ${nativeLabel(source.objective).replace(/[.!?]$/, '')}.`;
  return source?.objectiveSource === 'unpublished' ? 'A plan exists, but its objective was not retained in the native trace.' : null;
}

function nativeLabel(value: string): string {
  const labels: Readonly<Record<string, string>> = {
    morphology: 'Compare shapes and test a route',
    acquire_control_for_target: 'Find which element the controls move',
    test_peer_contact_after_measured_selective_alignment: 'Test contact with the target after measuring alignment',
    current_geometry_bound: 'The measured geometry still supports this step',
    compare_predicted_position: 'Compare the returned position with the planned position',
    compare_frozen_slide_endpoint_and_static_support: 'Check the expected stopping position and whether the rest of the board stayed as predicted',
    complete_forecast_board_comparison: 'Compare the returned board with the full forecast',
    compare_selective_entry_prediction: 'Check what happens when entering the selected area',
    compare_chart_scene_inventory_and_returned_boundary: 'Compare the returned room, inventory and passage with the chart',
    measure_terminal_contact_or_boundary: 'Check whether contact changes the level or state',
    test_next_dependency_of_a_capacity_feasible_composition: 'Test the next step of a route that fits the available reserve',
  };
  return labels[value] ?? value.replace(/_/g, ' ');
}

export function renderResolutionSummary(panel: HTMLElement, levels: readonly ResolutionLevel[],
  palette: readonly string[], gameCode?: string, reviewRevision?: string): void {
  const reviewLink = (url: string): string => reviewRevision && /^[a-f0-9]{40}$/.test(reviewRevision)
    ? url.replace('https://github.com/yannick-fontan-1981/sra-playground/blob/codex/sic-choice-rationale-109/',
      `https://github.com/yannick-fontan-1981/sra-playground/blob/${reviewRevision}/`) : url;
  const host = panel.querySelector<HTMLElement>('#sic-summary-pane')!;
  const summary = host.querySelector<HTMLElement>('[data-sic-summary-content]')!;
  const selected = host.dataset.reviewLevel;
  const ratingOpen = summary.querySelector<HTMLDetailsElement>('[data-sic-explanation-rating]')?.open ?? false;
  const expanded = new Map([...host.querySelectorAll<HTMLDetailsElement>('details[data-sic-phase]')]
    .map(item => [item.dataset.sicPhase, item.open]));
  summary.replaceChildren();
  const quality = gameCode ? selectExplanationQuality(explainabilityProgress, gameCode) : undefined;
  const rating = quality?.rating;
  if (rating && quality) {
    const detail = document.createElement('details'), caption = document.createElement('summary');
    detail.dataset.sicExplanationRating = gameCode;
    detail.dataset.sicQualityCandidate = quality.candidate;
    detail.dataset.sicQualitySource = rating.sourceSha;
    detail.open = ratingOpen;
    caption.textContent = `Dynamic explanation quality · ${rating.score.toFixed(1)}/5${rating.provisional ? ' · provisional' : ''} · candidate ${quality.candidate}`;
    detail.append(caption, paragraph(`${quality.kind === 'historical' ? 'Historical' : quality.kind === 'earlier_native' ? 'Earlier native' : 'Native'} review of composed wording · ${rating.sourceSha.slice(0, 8)} · `
      + `${rating.reviewCoverage.reviewedSamples} of ${rating.reviewCoverage.totalOperations} operations read. `
      + 'Session migration is counted separately below.'));
    if (quality.kind !== 'current_native') detail.append(paragraph(`This game has no quality review on the current candidate ${quality.currentCandidate} source yet. `
      + `The candidate ${quality.candidate} score remains attached to ${rating.sourceSha.slice(0, 8)} and its reviewed operations.`));
    for (const earlier of quality.earlier) {
      const line = document.createElement('p'), link = document.createElement('a');
      link.href = reviewLink(earlier.rating.detailUrl); link.target = '_blank'; link.rel = 'noopener noreferrer';
      link.textContent = `Earlier candidate ${earlier.candidate} review: ${earlier.rating.score.toFixed(1)}/5 · ${earlier.rating.sourceSha.slice(0, 8)}`;
      line.append(link, ` · ${earlier.rating.reviewCoverage.reviewedSamples} of ${earlier.rating.reviewCoverage.totalOperations} operations read. The samples may differ.`);
      detail.append(line);
    }
    const table = document.createElement('table'), head = document.createElement('thead'), header = document.createElement('tr');
    table.className = 'sic-correspondence-table';
    for (const title of ['Dimension', 'Score / 5', 'Review']) {
      const cell = document.createElement('th'); cell.scope = 'col'; cell.textContent = title; header.append(cell);
    }
    head.append(header); table.append(head);
    const body = document.createElement('tbody');
    for (const [key, label] of [['clarity', 'Clarity'], ['fidelity', 'Fidelity to the decision'], ['continuity', 'Reasoning across actions'],
      ['evidence', 'Evidence'], ['decisiveCoverage', 'Decisive moments']] as const) {
      const dimension = rating.dimensions[key], row = document.createElement('tr');
      for (const text of [label, dimension.score.toFixed(1), dimension.reason]) {
        const cell = document.createElement('td'); cell.textContent = text; row.append(cell);
      }
      body.append(row);
    }
    table.append(body);
    const link = document.createElement('a'); link.href = reviewLink(rating.detailUrl);
    link.textContent = 'Open the calculation, reviewed actions and limitations'; link.target = '_blank'; link.rel = 'noopener noreferrer';
    detail.append(table, paragraph(rating.calculation), paragraph(rating.limitations), link);
    summary.append(detail);
  }
  if (!levels.length) {
    summary.append(paragraph('No recorded actions'));
    return;
  }
  const select = document.createElement('select'), label = document.createElement('label'), content = document.createElement('div');
  label.textContent = 'Review level ';
  select.className = 'sic-resolution-level';
  for (const { level, completedAt, stop } of levels) {
    const option = document.createElement('option');
    option.value = String(level);
    option.textContent = `Level ${level} · ${completedAt ? 'completed' : stop ? 'stopped' : 'in progress'}`;
    select.append(option);
  }
  const recent = [...levels].reverse();
  select.value = levels.some(item => String(item.level) === selected) ? selected!
    : String((recent[0]?.stop ? recent[0] : recent.find(item => item.completedAt) ?? recent[0])!.level);
  label.append(select);
  const view = document.createElement('select'), viewLabel = document.createElement('label');
  viewLabel.textContent = 'Show ';
  view.add(new Option('Key decisions', 'key'));
  view.add(new Option('Full timeline', 'full'));
  view.value = host.dataset.summaryView === 'full' ? 'full' : 'key';
  viewLabel.append(view);
  const controls = document.createElement('div');
  controls.className = 'sic-resolution-controls';
  const jump = document.createElement('form'), jumpLabel = document.createElement('label');
  const actionNumber = document.createElement('input'), jumpButton = document.createElement('button');
  jump.className = 'sic-resolution-jump';
  jumpLabel.textContent = 'Action number ';
  actionNumber.type = 'number';
  actionNumber.step = '1';
  actionNumber.required = true;
  actionNumber.addEventListener('input', () => actionNumber.setCustomValidity(''));
  jumpLabel.append(actionNumber);
  jumpButton.type = 'submit';
  jumpButton.textContent = 'Go to action';
  jump.append(jumpLabel, jumpButton);
  jump.addEventListener('submit', event => {
    event.preventDefault();
    const level = levels.find(item => String(item.level) === select.value);
    const action = actionNumber.valueAsNumber;
    if (level?.timeline.some(step => step.action === action)) openAction(action, level.level);
    else {
      actionNumber.setCustomValidity('Action outside the selected level');
      actionNumber.reportValidity();
    }
  });
  controls.append(label, viewLabel, jump);
  summary.append(controls, content);
  const pageSize = 40;
  const openAction = (number: number, levelNumber: number) => {
    const target = levels.find(entry => entry.level === levelNumber);
    const index = target?.timeline.findIndex(item => item.action === number) ?? -1;
    if (index < 0) return;
    host.dataset.reviewLevel = select.value = String(levelNumber);
    host.dataset.summaryView = view.value = 'full';
    host.dataset.summaryPage = String(Math.floor(index / pageSize));
    render();
    const row = content.querySelector<HTMLElement>('[data-sic-resolution-action="' + number + '"]');
    if (row) {
      row.tabIndex = -1;
      row.focus();
    }
  };
  const readings = new Map<NonNullable<ResolutionStep['choice']>, ResolutionStep['reading']>();
  const knownExplanationEvidence = new Set<string>();
  for (const entry of levels) for (const step of entry.timeline) {
    if (step.choice && step.reading) readings.set(step.choice, step.reading);
    if (step.decisionBoard && step.choice) knownExplanationEvidence.add(step.choice.capturedAt.observationRef);
    if (step.reasoning?.evidenceRef) knownExplanationEvidence.add(step.reasoning.evidenceRef);
    for (const recovery of step.recoveryEvents ?? []) if (recovery.choice && recovery.board)
      knownExplanationEvidence.add(recovery.choice.capturedAt.observationRef);
    for (const source of [...step.evidence ?? [], ...step.recoveryEvents?.flatMap(event => event.evidence ?? []) ?? []]) {
      const action = source.beforeAction ?? source.action;
      if (source.observationRef && action !== null && levels.some(level => level.level === source.level
        && level.timeline.some(candidate => candidate.action === action))) knownExplanationEvidence.add(source.observationRef);
    }
  }
  const engineKey = (value: string) => value.replace(/_/g, ' ');
  const utterance = (clause: Clause | undefined) => resolutionSentence(clause, palette);
  const wording = (text: string) => {
    const span = document.createElement('span');
    span.textContent = text;
    span.dataset.sicComposition = 'clause';
    return span;
  };
  const showMetadata = (row: HTMLElement, caption: string, value: string) => appendField(row, caption, value);
  const showField = (row: HTMLElement, caption: string, clause: Clause | undefined, choice?: ResolutionStep['choice']) => {
    const text = resolutionSentence(clause, palette, choice);
    if (text) appendField(row, caption, wording(text));
    return text;
  };
  const appendField = (row: HTMLElement, caption: string, value: string | Node) => {
    const line = document.createElement('p'), name = document.createElement('span');
    name.className = 'sic-resolution-field';
    name.textContent = caption;
    line.append(name, ' ', value);
    row.append(line);
  };
  const explain = (field: ExplanationField, clause: Clause | undefined, legacy: string | undefined, choice?: ResolutionStep['choice'], returnedRef?: string,
    projectedPaths?: ResolutionStep['projectedPaths']) =>
    reviewRevision ? explanationPresentation({ field, projectedPaths, clause, legacy, choice, palette, knownEvidence: knownExplanationEvidence, gameCode, returnedRef })
      : ordinaryPresentation({ field, projectedPaths, clause, legacy, choice, palette, knownEvidence: knownExplanationEvidence, gameCode, returnedRef },
        choice && readings.get(choice));
  const appendExplanation = (row: HTMLElement, caption: string, value: ReturnType<typeof explain>, field: ExplanationField) => {
    const span = document.createElement('span');
    span.dataset.sicExplanation = value.status;
    span.dataset.sicExplanationField = field;
    if (value.variant) span.dataset.sicReviewVariant = value.variant;
    if (value.status === 'prewritten') {
      span.className = 'sic-prewritten-explanation';
      const label = document.createElement('strong');
      label.className = 'sic-explanation-status';
      label.textContent = 'Prewritten explanation';
      span.append(label, ' · ', value.text);
    } else {
      const lead = field === 'reason' && value.status === 'composed_qualified'
        ? /^(.*?[.!?])\s+([\s\S]+)$/.exec(value.text ?? '') : null;
      if (lead && (value.text?.length ?? 0) > 160) {
        const idea = document.createElement('strong');
        idea.className = 'sic-explanation-lead';
        idea.textContent = lead[1]!;
        span.append(idea, ' ', lead[2]!);
      } else span.textContent = value.text;
      if (value.status === 'composed_qualified') span.dataset.sicComposition = 'clause';
    }
    appendField(row, caption, span);
    return value.text;
  };
  const showExplanation = (row: HTMLElement, caption: string, field: ExplanationField, clause: Clause | undefined,
    legacy: string | undefined, choice?: ResolutionStep['choice'], projectedPaths?: ResolutionStep['projectedPaths']) =>
    appendExplanation(row, caption, explain(field, clause, legacy, choice, undefined, projectedPaths), field);
  const findingPresentation = (step: ResolutionStep) => {
    const candidates = step.controlHoldingClaim
      ? [controlHoldingClause(step.controlHoldingClaim), ...resultClauses(step)] : resultClauses(step);
    const presentations = candidates.map(clause => explain('result', clause, step.result, step.choice, step.reasoning?.evidenceRef));
    return presentations.find(item => item.status === 'composed_qualified')
      ?? presentations[0] ?? explain('result', undefined, step.result, step.choice);
  };
  const showFinding = (row: HTMLElement, caption: string, step: ResolutionStep) =>
    appendExplanation(row, caption, findingPresentation(step), 'result');
  const coverage = document.createElement('details'), coverageCaption = document.createElement('summary');
  const coverageTable = document.createElement('table'), coverageHead = document.createElement('tr');
  const counts = Object.fromEntries(['reason', 'expectation', 'result'].map(field => [field,
    { composed_qualified: 0, prewritten: 0, absent: 0 }])) as Record<ExplanationField, Record<ReturnType<typeof explain>['status'], number>>;
  let actionCount = 0, recoveryCount = 0;
  for (const level of levels) for (const step of level.timeline) {
    actionCount++;
    counts.reason[explain('reason', step.reasoning?.why, step.rationale, step.choice).status]++;
    counts.expectation[explain('expectation', step.reasoning?.expected, step.expected, step.choice, undefined, step.projectedPaths).status]++;
    counts.result[findingPresentation(step).status]++;
    for (const recovery of step.recoveryEvents ?? []) {
      recoveryCount++;
      counts.reason[explain('reason', recovery.choice?.clause, recovery.rationale ?? step.recovery, recovery.choice).status]++;
      counts.expectation[explain('expectation', recovery.choice?.expected, undefined, recovery.choice).status]++;
      counts.result[explain('result', recovery.resultClause, undefined, recovery.choice).status]++;
    }
  }
  coverage.dataset.sicExplanationCoverage = 'session';
  coverageCaption.textContent = `Session explanation coverage · ${actionCount} actions · ${recoveryCount} recoveries`;
  coverage.append(coverageCaption);
  coverageTable.className = 'sic-correspondence-table';
  for (const title of ['Channel', 'Composed and qualified', 'Prewritten (orange)', 'Absent']) {
    const cell = document.createElement('th'); cell.scope = 'col'; cell.textContent = title; coverageHead.append(cell);
  }
  const coverageBody = document.createElement('tbody'), coverageHeader = document.createElement('thead');
  coverageHeader.append(coverageHead); coverageTable.append(coverageHeader, coverageBody);
  for (const [field, label] of [['reason', 'Why'], ['expectation', 'Check'], ['result', 'Observed']] as const) {
    const line = document.createElement('tr'); line.dataset.sicCoverageField = field;
    for (const value of [label, counts[field].composed_qualified, counts[field].prewritten, counts[field].absent]) {
      const cell = document.createElement('td'); cell.textContent = String(value); line.append(cell);
    }
    coverageBody.append(line);
  }
  coverage.append(coverageTable, paragraph('Orange explanations remain migration gaps. Each channel is reviewed separately.'));
  summary.insertBefore(coverage, controls);
  voiceCoverage(coverage, levels);
  const showControlClaim = (row: HTMLElement, step: ResolutionStep) => {
    const claim = step.controlHoldingClaim!;
    const detail = document.createElement('details'), label = document.createElement('summary');
    label.textContent = 'Sprites and sentence structure';
    detail.append(label);
    showMetadata(detail, 'DRM predicate', claim.predicate);
    const phrase = controlHoldingSentence(claim, palette);
    showMetadata(detail, 'Subject', phrase.subject);
    showMetadata(detail, 'Verb', phrase.verb);
    showMetadata(detail, 'Direct object', phrase.object);
    showMetadata(detail, 'State of the object', phrase.result);
    showMetadata(detail, 'Time clause', phrase.circumstance);
    if (step.controlSprites?.length) detail.append(renderFrames(step.controlSprites, palette));
    row.append(detail);
    return detail;
  };
  const render = () => {
    content.querySelectorAll<HTMLDetailsElement>('details[data-sic-phase]').forEach(detail => {
      expanded.set(detail.dataset.sicPhase, detail.open);
    });
    const level = levels.find(item => String(item.level) === select.value)!;
    jump.hidden = !level.timeline.length;
    if (level.timeline.length) {
      const min = level.timeline[0]!.action, max = level.timeline.at(-1)!.action;
      actionNumber.min = String(min);
      actionNumber.max = String(max);
      if (actionNumber.valueAsNumber < min || actionNumber.valueAsNumber > max) actionNumber.value = '';
      actionNumber.setCustomValidity('');
    }
    const title = document.createElement('h4'), list = document.createElement('ol');
    const controls = level.timeline.flatMap(step => step.recoveryEvents ?? []).filter(event => event.returnClause);
    const total = level.actions + controls.length;
    title.textContent = `Level ${level.level} · ${level.completedAt ? 'Completed' : level.stop ? 'Stopped' : 'In progress'} · ${total} action${total === 1 ? '' : 's'}`;
    if (controls.length) {
      const undo = controls.filter(event => event.method === 'undo').length;
      const reset = controls.length - undo;
      title.textContent += ' · ' + [`${level.actions} command${level.actions === 1 ? '' : 's'}`,
        undo && `${undo} Undo`, reset && `${reset} Reset`].filter(Boolean).join(' + ');
    }
    list.className = 'sic-discovery-list sic-resolution-actions';
    const composed = level.timeline.filter(step => step.reasoning).length;
    content.replaceChildren(title);
    const experiments = view.value === 'key' ? resolutionExperiments(level.timeline) : [];
    if (experiments.length) {
      const heading = document.createElement('h4'), trials = document.createElement('ol');
      heading.textContent = 'Experiments';
      trials.className = 'sic-discovery-list';
      for (const { first, last, steps, prepared, verdict } of experiments) {
        const trial = document.createElement('li'), name = document.createElement('strong');
        const intent = first.reasoning;
        const title = utterance(intent?.goal);
        if (title) name.append(wording(title));
        else name.textContent = `Experiment · action ${first.action}`;
        trial.append(name);
        const reuseLabels = { push: 'Pushing capability', pull: 'Pulling capability', transfer: 'Transfer command',
          weighted_access: 'Opening a passage by holding a mark' };
        const reused = first.experiment?.transferred ?? [];
        if (reused.length) {
          const previous = document.createElement('ul');
          for (const fact of reused) {
            const item = document.createElement('li');
            item.append(reuseLabels[fact.kind]);
            const source = fact.source;
            if (source) {
              const action = source.action;
              const link = document.createElement('button');
              link.type = 'button';
              link.className = 'sic-resolution-evidence-link';
              link.textContent = `Level ${source.level}, action ${action}`;
              link.addEventListener('click', () => openAction(action, source.level));
              item.append(' · ', link);
            }
            previous.append(item);
          }
          const detail = document.createElement('details'), summary = document.createElement('summary');
          summary.textContent = 'Earlier evidence';
          detail.append(summary, previous);
          trial.append(detail);
        }
        showExplanation(trial, 'Why it started', 'reason', intent?.why, first.rationale, first.choice);
        showExplanation(trial, 'Test', 'expectation', intent?.expected, first.expected, first.choice, first.projectedPaths);
        const start = first.evidence?.find(item => item.primary && item.level === level.level && item.action !== null);
        if (start?.action != null) {
          const action = start.action, link = document.createElement('button');
          link.type = 'button';
          link.className = 'sic-resolution-evidence-link';
          link.textContent = `Starting evidence · ${action}`;
          link.addEventListener('click', () => openAction(action, level.level));
          trial.append(link);
        }
        if (prepared) showField(trial, 'Preparation', preparationClause(prepared));
        const checked = steps.filter(step => step.experimentReturn);
        showFinding(trial, verdict ? 'Outcome' : 'Latest return', last);
        const evidence = document.createElement('button');
        evidence.type = 'button';
        evidence.className = 'sic-resolution-evidence-link';
        evidence.textContent = last.experimentReturn || last.controlHoldingClaim ? `View proof · action ${last.action}` : `Review action ${last.action}`;
        evidence.addEventListener('click', () => openAction(last.action, level.level));
        trial.append(evidence);
        if (last.controlHoldingClaim) showControlClaim(trial, last);
        if (checked.length > 1) {
          const detail = document.createElement('details'), label = document.createElement('summary'), list = document.createElement('ol');
          label.textContent = `Decisions and evidence · ${checked.length} actions`;
          for (const step of checked) {
            const item = document.createElement('li'), link = document.createElement('button');
            link.type = 'button';
            link.className = 'sic-resolution-evidence-link';
            link.textContent = `Action ${step.action} · ${publicActionLabels[`ACTION${step.command}`] ?? 'Command'}`;
            link.addEventListener('click', () => openAction(step.action, level.level));
            item.append(link);
            showFinding(item, 'Observed', step);
            list.append(item);
          }
          detail.append(label, list);
          trial.append(detail);
        }
        trials.append(trial);
      }
      content.append(heading, trials);
    }
    if (level.stop && !showField(content, 'Stop', stoppedClause(level))) {
      const labels: Readonly<Record<string, string>> = {
        level_active_time_budget: 'Active reasoning time limit',
        session_action_budget: 'Session action limit',
        no_admissible_prefix: 'No admissible command',
        no_applicable_transferred_family: 'No applicable transferred strategy',
        observed_fatal_choices_exhausted: 'Previously fatal commands exhausted',
      };
      showMetadata(content, 'Stop condition', labels[level.stopCode ?? ''] ?? engineKey(level.stopCode ?? 'unavailable'));
    }
    if (level.stop) showDialogue(content, 'pause', level.suspension);
    const stopEvidenceAction = level.stopEvidenceAction;
    if (stopEvidenceAction !== undefined) {
      const priorLoss = document.createElement('button');
      priorLoss.type = 'button';
      priorLoss.className = 'sic-resolution-evidence-link';
      priorLoss.textContent = `Review the earlier game over · action ${stopEvidenceAction}`;
      priorLoss.addEventListener('click', () => openAction(stopEvidenceAction, level.level));
      content.append(priorLoss);
    }
    if (level.stoppedAt) {
      const { action, plannedTest } = level.stoppedAt;
      const last = level.timeline.find(step => step.action === action);
      if (last) showFinding(content, `Last return · action ${action}`, last);
      if (plannedTest && last) {
        showExplanation(content, 'Test still open', 'expectation', last.reasoning?.expected, last.expected, last.choice, last.projectedPaths);
        if (plannedTest.setupCommands > 0) showField(content, 'Pending setup', preparationClause(plannedTest.setupCommands, true));
      }
      const lastAction = document.createElement('button');
      lastAction.type = 'button';
      lastAction.className = 'sic-resolution-evidence-link';
      lastAction.textContent = `Review action ${action}`;
      lastAction.addEventListener('click', () => openAction(action, level.level));
      content.append(lastAction);
    }
    if (level.repeatedReturns) {
      const { firstAction, setupInputs } = level.repeatedReturns;
      showField(content, 'Repeated returns', repeatedReturnsClause(level.repeatedReturns));
      if (setupInputs?.length) {
        showMetadata(content, 'Preparation commands', setupInputs.map(input => publicActionLabels[`ACTION${input}`] ?? `Action ${input}`).join(' · '));
        const first = document.createElement('button');
        first.type = 'button';
        first.className = 'sic-resolution-evidence-link';
        first.textContent = `Review setup · action ${firstAction}`;
        first.addEventListener('click', () => openAction(firstAction, level.level));
        content.append(first);
      }
    }
    if (level.contradictions) showField(content, 'Contradictions', action('contradict', {
      subject: noun('return', { plural: true }), object: count('prediction', level.contradictions), tense: 'past',
    }));
    const full = view.value === 'full';
    const groupedExperiments = new Set(experiments.filter(({ first }) => first.reasoning).map(({ first }) => first.experiment?.id));
    const steps = full ? level.timeline : level.phases.filter(phase => !phase.experiment || !groupedExperiments.has(phase.experiment.id));
    const actionsByNumber = new Map(level.timeline.map(action => [action.action, action]));
    if (!full && composed !== level.actions && steps.length < level.timeline.length) {
      const shown = steps.reduce((sum, phase) => sum + phase.count, 0);
      showMetadata(content, 'Commands shown', `${shown} of ${level.actions}`);
    }
    const pages = full ? Math.ceil(steps.length / pageSize) : 1;
    const page = Math.max(0, Math.min(pages - 1, Number(host.dataset.summaryPage) || 0));
    const displayed = full ? steps.slice(page * pageSize, (page + 1) * pageSize) : steps;
    if (pages > 1) {
      const navigation = document.createElement('div');
      navigation.className = 'sic-resolution-controls';
      const range = document.createElement('select'), rangeLabel = document.createElement('label');
      rangeLabel.textContent = 'Action range ';
      for (let i = 0; i < pages; i++) {
        const first = steps[i * pageSize]!, last = steps[Math.min(steps.length - 1, (i + 1) * pageSize - 1)]!;
        range.add(new Option(`${first.action}–${last.action}`, String(i)));
      }
      range.value = String(page);
      range.addEventListener('change', () => { host.dataset.summaryPage = range.value; render(); });
      rangeLabel.append(range);
      const pageButton = (text: string, offset: number) => {
        const button = document.createElement('button'), target = steps[(page + offset) * pageSize];
        button.type = 'button';
        button.textContent = text;
        button.disabled = !target;
        if (target) button.addEventListener('click', () => openAction(target.action, level.level));
        return button;
      };
      navigation.append(pageButton('Previous actions', -1), rangeLabel, pageButton('Next actions', 1));
      content.append(navigation);
    }
    for (const phase of displayed) {
      const row = document.createElement('li'), heading = document.createElement('strong');
      row.dataset.sicResolutionAction = String(phase.action);
      const command = commands[phase.command] ?? `Action ${phase.command}`;
      const reasoning = phase.reasoning;
      const action = phase.count === 1 ? `Action ${phase.action} · ${command}` : `Actions ${phase.action}–${phase.latest}`;
      if (reasoning) row.dataset.sicStructuredReasoning = 'true';
      heading.textContent = action;
      row.append(heading);
      const execution = phase.execution;
      const startAction = execution && execution.index > 0 ? phase.action - execution.index : undefined;
      if (startAction !== undefined && level.timeline.some(step => step.action === startAction
        && step.execution?.id === execution?.id && step.execution?.index === 0)) {
        const start = document.createElement('button');
        start.type = 'button';
        start.className = 'sic-resolution-evidence-link';
        start.textContent = `See where this plan began · action ${startAction}`;
        start.addEventListener('click', () => openAction(startAction, level.level));
        const line = document.createElement('p');
        line.append(start);
        row.append(line);
      }
      showField(row, 'Plan', reasoning?.goal, phase.choice);
      const context = phase.choice && fieldExplanationContext({ ...phase.choice.facts,
        evidence: phase.choice.evidence } as unknown as FieldChoiceFacts);
      const origin = context && level.timeline.find(step => step.action < phase.action
        && step.choice?.capturedAt.observationRef === context.sourceRef);
      if (origin) {
        const link = document.createElement('button');
        link.type = 'button';
        link.className = 'sic-resolution-evidence-link';
        link.dataset.sicOriginalExplanation = String(origin.action);
        link.textContent = `Read the original ${context?.binary ? 'repair plan' : 'alignment'} explanation · action ${origin.action}`;
        link.addEventListener('click', () => openAction(origin.action, level.level));
        const line = document.createElement('p');
        line.append(link);
        row.append(line);
      }
      showExplanation(row, 'Why', 'reason', reasoning?.why, phase.rationale, phase.choice);
      const voice = full || phase.count === 1 ? phase.voice : undefined;
      showVoiceLink(row, 'source', voice?.source, openAction);
      showDialogue(row, 'before', voice?.before);
      if (full || phase.expected || reasoning?.expected) showExplanation(row, 'Check', 'expectation', reasoning?.expected, phase.expected, phase.choice, phase.projectedPaths);
      showFinding(row, reasoning?.decision === 'continue' ? 'Continue' : reasoning?.decision === 'revise' ? 'Revise'
        : reasoning?.decision === 'end' || phase.completed ? 'Outcome' : 'Observed', phase);
      showDialogue(row, 'after', voice?.after);
      for (const target of voice?.usedAt ?? []) showVoiceLink(row, 'used', target, openAction);
      if (voice && (voice.why !== phase.rationale || voice.check !== phase.expected))
        selectedWording(row,voice);
      if (phase.reading?.comparison) {
        const { before, after } = phase.reading.comparison;
        const detail = document.createElement('details'), caption = document.createElement('summary');
        detail.dataset.sicPhase = `${level.level}:${phase.action}:comparison`;
        detail.open = expanded.get(detail.dataset.sicPhase) ?? false;
        caption.textContent = phase.reading.comparison.spatial ? `Compare the boards · action ${phase.action}`
          : `Compare tool and piece · action ${phase.action}`;
        detail.append(caption, renderFrames([['Before', before], ['After', after]], palette));
        row.append(detail);
        const next = level.timeline.find(step => step.action === phase.action + 1);
        if (next?.reading?.comparison && phase.reasoning?.evidenceRef === next.choice?.capturedAt.observationRef) {
          const link = document.createElement('button');
          link.type = 'button';
          link.className = 'sic-resolution-evidence-link';
          link.textContent = next.reading.comparison.spatial ? `Compare the next change · action ${next.action}`
            : `See the movement test · action ${next.action}`;
          link.addEventListener('click', () => {
            openAction(next.action, level.level);
            const target = content.querySelector<HTMLDetailsElement>(`[data-sic-phase="${level.level}:${next.action}:comparison"]`);
            if (target) target.open = true;
          });
          row.append(link);
        }
      }
      if (phase.controlHoldingClaim) showControlClaim(row, phase);
      if (phase.completed) row.dataset.sicResolutionStatus = 'completed';
      else if (phase.check?.experimentVerdict === 'refuted' || phase.check?.matched === false && phase.check.experimentVerdict !== 'undecided') {
        row.dataset.sicResolutionStatus = 'contradicted';
      }
      if (phase.recoveryEvents?.length) {
        for (const [index, event] of phase.recoveryEvents.entries()) {
          const recovery = document.createElement('section');
          recovery.dataset.sicResolutionRecovery = [event.method, phase.action, index + 1].join(':');
          recovery.setAttribute('aria-label', (event.method === 'undo' ? 'Undo' : 'Reset') + ' after action ' + phase.action);
          row.append(recovery);
          showMetadata(recovery, 'Recovery', event.method === 'undo' ? 'Undo' : 'Reset level');
          showField(recovery, 'Recovery plan', event.choice?.goal, event.choice);
          if (event.returnClause) showField(recovery, 'Recovery why', event.returnClause);
          else showExplanation(recovery, 'Recovery why', 'reason', event.choice?.clause, event.rationale ?? phase.recovery, event.choice);
          if (event.returnReview) {
            const labels = {continue:'Continue',inverse:'Inverse',route:'Physical route',undo:'Undo',reset:'Reset and replay'};
            for(const option of event.returnReview.options) {
              if(option.cost!==null&&!option.missing.length)showMetadata(recovery,labels[option.method],String(option.cost));
            }
          }
          if (event.returnClause) {
            showField(recovery, 'Recovery check', event.returnExpected);
            showField(recovery, 'Recovery observed', event.resultClause);
          } else {
            showExplanation(recovery, 'Recovery check', 'expectation', event.choice?.expected, undefined, event.choice);
            showExplanation(recovery, 'Recovery observed', 'result', event.resultClause, undefined, event.choice);
          }
          if (full && event.board) {
            const focus = recoveryBoardFocus(event.choice, event.board, knownExplanationEvidence);
            if (focus.length) {
              const locations = document.createElement('details'), heading = document.createElement('summary');
              locations.dataset.sicRecoveryLocations = String(phase.action);
              heading.textContent = 'Locate the retained recovery evidence';
              locations.append(heading, renderFocusedFrames([['Board before recovery', event.board]], focus, palette));
              recovery.append(locations);
            }
            const details = document.createElement('details'), caption = document.createElement('summary');
            caption.textContent = 'Compare the recovery with its expected arrangement';
            details.append(caption, renderFrames([
              [event.method === 'reset' ? 'Initial arrangement' : 'Earlier arrangement', event.targetBoard ?? null],
              ['Before recovery', event.board], ['After recovery', event.afterBoard ?? null]], palette));
            if (event.targetAction !== undefined && level.timeline.some(step => step.action === event.targetAction)) {
              const link = document.createElement('button');
              link.type = 'button'; link.className = 'sic-resolution-evidence-link';
              link.textContent = `See the expected arrangement before action ${event.targetAction}`;
              link.addEventListener('click', () => openAction(event.targetAction!, level.level));
              details.append(link);
            }
            recovery.append(details);
          }
          if (full && event.evidence?.length) {
            const line = document.createElement('p');
            line.append('Recovery evidence: ');
            event.evidence.forEach((source, index) => {
              if (index) line.append(' · ');
              const action = source.beforeAction ?? source.action;
              const label = source.beforeAction !== undefined ? 'Board before action ' + action : 'Return of action ' + action;
              if (action !== null && levels.some(item => item.level === source.level && item.timeline.some(step => step.action === action))) {
                const link = document.createElement('button'); link.type = 'button'; link.className = 'sic-resolution-evidence-link';
                link.textContent = label; link.title = source.observationRef ?? '';
                link.addEventListener('click', () => openAction(action, source.level)); line.append(link);
              } else line.append(source.observationRef ?? 'Unresolved recovery evidence');
            });
            recovery.append(line);
          }
        }
      } else if (phase.recovery) showExplanation(row, 'Recovery', 'reason', phase.recoveryClause, phase.recovery);
      if (!full && (phase.proof || phase.reasoning)) {
        const evidenceAction = phase.proof?.action ?? phase.latest;
        const link = document.createElement('button');
        link.type = 'button';
        link.className = 'sic-resolution-evidence-link';
        link.textContent = `View proof · action ${evidenceAction}`;
        link.addEventListener('click', () => openAction(evidenceAction, level.level));
        row.append(link);
      }
      if (phase.projectedPaths) {
        const detail = document.createElement('details'), caption = document.createElement('summary');
        detail.dataset.sicPhase = `${level.level}:${phase.action}:projection`;
        detail.open = expanded.get(detail.dataset.sicPhase) ?? (phase.completed === true);
        caption.textContent = phase.projectedPaths.connection ? 'Projected passage after moving the rooms' : 'Route considered before this move';
        detail.append(caption, renderProjectedPaths(phase.projectedPaths));
        row.append(detail);
      }
      if (phase.decisionBoard) {
        const detail = document.createElement('details'), caption = document.createElement('summary');
        detail.dataset.sicPhase = `${level.level}:${phase.action}:decision-board`;
        detail.open = expanded.get(detail.dataset.sicPhase) ?? !phase.proof;
        caption.textContent = 'Board used to choose this move';
        detail.append(caption, renderFocusedFrames([['Board before the command', phase.decisionBoard.rows]], phase.decisionBoard.focus, palette));
        row.append(detail);
      }
      const correspondences = phase.choice?.facts.correspondences;
      if (Array.isArray(correspondences) && correspondences.length && phase.decisionBoard) {
        const votes = correspondences as readonly FieldCorrespondence[];
        const detail = document.createElement('details'), caption = document.createElement('summary');
        detail.dataset.sicPhase = `${level.level}:${phase.action}:correspondences`;
        detail.open = expanded.get(detail.dataset.sicPhase) ?? false;
        caption.textContent = 'Pattern, anchor and correspondences';
        detail.append(caption);
        const alignment = phase.choice?.facts.alignment as { recalled?: boolean; shape?: unknown; anchor?: unknown;
          orientation?: unknown; roles?: unknown;
          proof?: { sourceRef: string; sourceLevel: number; windowCount: number; correct: number; checks: number;
            perfectPatterns: number; baselineCorrect: number; equivalentFits: number } } | undefined;
        if (alignment) {
          const proofLinks = document.createElement('div');
          proofLinks.className = 'sic-pattern-proof-links';
          detail.append(paragraph(alignment.recalled
            ? 'The earlier fitted alignment is reused here. The highlighted reference supplies the color that each symbol requires or excludes.'
            : 'The alignment is fitted from the observed patterns. The highlighted reference supplies the color that each symbol requires or excludes.'));
          const proof = alignment.proof;
          if (proof && knownExplanationEvidence.has(proof.sourceRef)
            && [proof.sourceLevel, proof.windowCount, proof.correct, proof.checks, proof.perfectPatterns,
              proof.baselineCorrect, proof.equivalentFits].every(Number.isSafeInteger)) {
            detail.append(paragraph(`In level ${proof.sourceLevel}, SIC compared ${proof.windowCount} small patterns. Rules learned from the other patterns explained ${proof.correct} of ${proof.checks} relationships in a pattern left out of that learning step, including every tested relationship in ${proof.perfectPatterns} patterns.`));
            detail.append(paragraph(`Always predicting the more common relation (same colour or different colour) would explain ${proof.baselineCorrect} relationships. ${proof.equivalentFits === 1 ? 'One alignment achieved the best score.' : `${proof.equivalentFits} alignments achieved the best score and predicted the same requirements.`}`));
          }
          const review = reviewedExplanationChoice(phase.choice, knownExplanationEvidence);
          if (review?.reviewDocument && /^docs\/[a-zA-Z0-9_./-]+\.md$/.test(review.reviewDocument)
            && !review.reviewDocument.includes('..')) {
            const link = document.createElement('a');
            const sourceRef = reviewRevision && /^[a-f0-9]{40}$/.test(reviewRevision)
              ? reviewRevision : 'codex/sic-choice-rationale-109';
            link.href = `https://github.com/yannick-fontan-1981/sra-playground/blob/${sourceRef}/` + review.reviewDocument;
            link.textContent = 'Why this reference was selected · source and counterexample review';
            link.target = '_blank'; link.rel = 'noopener noreferrer'; proofLinks.append(link);
          }
          if (alignment.recalled) {
            const sameRule = (other: typeof alignment) => other && ['shape', 'anchor', 'orientation', 'roles'].every(key =>
              JSON.stringify(other[key as keyof typeof other]) === JSON.stringify(alignment[key as keyof typeof alignment]));
            const earlier = levels.flatMap(entry => entry.timeline.map(step => ({ level: entry.level, step })))
              .find(({ step }) => step.action < phase.action && step.choice?.facts.alignment
                && (proof ? step.choice.capturedAt.observationRef === proof.sourceRef
                  : !(step.choice.facts.alignment as typeof alignment)?.recalled
                    && sameRule(step.choice.facts.alignment as typeof alignment)));
            if (earlier) {
              const link = document.createElement('button'); link.type = 'button'; link.className = 'sic-resolution-evidence-link';
              link.textContent = `Open the earlier fitted alignment · action ${earlier.step.action}`;
              link.addEventListener('click', () => openAction(earlier.step.action, earlier.level)); proofLinks.append(link);
            }
          }
          if (proofLinks.childElementCount) detail.append(proofLinks);
        }
        const patterns = new Map<string, FieldCorrespondence>();
        const centre = (box: NativeBox) => `(${Math.floor((box[0] + box[2] + 1) / 2) + 1}, ${Math.floor((box[1] + box[3] + 1) / 2) + 1})`;
        detail.append(paragraph('Board coordinates identify the centres of cells and patterns, in pixels from the upper-left corner starting at (1, 1). Symbol coordinates identify a square inside its small pattern.'));
        for (const vote of votes) patterns.set(vote.sourceBox.join(','), vote);
        for (const vote of patterns.values()) {
          detail.append(renderFocusedFrames([[`Reference pattern centred at pixel ${centre(vote.sourceBox)}`, vote.glyph]],
            [{ label: `Anchor · ${colorName(vote.referenceColor, palette)}`, box: [...vote.anchorCell, ...vote.anchorCell] }], palette));
        }
        const table = document.createElement('table'), header = document.createElement('tr');
        table.className = 'sic-correspondence-table';
        for (const title of ['Pattern centre', 'Symbol in the pattern', 'Relation to reference colour', 'Field cell centre', 'Before action']) {
          const cell = document.createElement('th'); cell.scope = 'col'; cell.textContent = title; header.append(cell);
        }
        const head = document.createElement('thead'), body = document.createElement('tbody');
        head.append(header); table.append(head, body);
        for (const vote of votes) {
          const row = document.createElement('tr');
          const values = [centre(vote.sourceBox),
            `${colorName(vote.symbolColor, palette)} · (${vote.sampleCell[0] + 1}, ${vote.sampleCell[1] + 1})`,
            `${vote.sameAsReference ? 'Same as' : 'Different from'} ${colorName(vote.referenceColor, palette)}`,
            centre(vote.targetBox),
            `${colorName(vote.actual, palette)} · ${vote.satisfied ? 'matched' : 'mismatched'}`];
          for (const value of values) { const cell = document.createElement('td'); cell.textContent = value; row.append(cell); }
          body.append(row);
        }
        detail.append(table);
        const origin = phase.decisionBoard.origin;
        if (origin) {
          const translate = (box: NativeBox): NativeBox => [box[0] - origin[0], box[1] - origin[1], box[2] - origin[0], box[3] - origin[1]];
          const focused = votes.flatMap((vote, index) => [
            { label: `Anchor ${index + 1}`, box: translate(vote.anchorBox) },
            { label: `Symbol ${index + 1}`, box: translate(vote.sampleBox) },
            { label: `Field cell ${index + 1}`, box: translate(vote.targetBox) },
          ]);
          detail.append(renderFocusedFrames([['Correspondences before the command', phase.decisionBoard.rows]], focused, palette));
        }
        const inspect = document.createElement('button');
        inspect.type = 'button'; inspect.className = 'sic-resolution-evidence-link';
        inspect.dataset.sicPatternProofAction = String(phase.action);
        inspect.textContent = `View pattern proof · action ${phase.action}`;
        inspect.addEventListener('click', () => {
          detail.open = true;
          const observation = row.querySelector<HTMLDetailsElement>(`[data-sic-phase="${level.level}:${phase.action}:observation"]`);
          if (observation) observation.open = true;
          detail.tabIndex = -1; detail.focus();
        });
        row.append(inspect, detail);
      }
      const revision = phase.revision;
      const linkedRevision = revision && revision.action !== null && levels.some(item =>
        item.level === revision.level && item.timeline.some(step => step.action === revision.action)) ? revision : undefined;
      if (revision) {
        const { action: source, level: sourceLevel } = revision;
        const prior = source !== null ? levels.find(entry => entry.level === sourceLevel)?.timeline.find(step => step.action === source) : undefined;
        if (prior) showField(row, 'Why the plan changed', revisionClause(prior));
        if (source !== null && linkedRevision) {
          const revised = document.createElement('button');
          revised.type = 'button';
          revised.className = 'sic-resolution-evidence-link';
          revised.textContent = 'See the return that changed this plan · action ' + source;
          revised.addEventListener('click', () => openAction(source, sourceLevel));
          const line = document.createElement('p');
          line.append(revised);
          row.append(line);
        }
      }
      if (phase.returnedToStart || phase.check?.matched === false || phase.check?.experimentVerdict === 'refuted' || phase.recovery) {
        const next = level.timeline.find(item => item.action > phase.latest);
        if (next) {
          const nextDecision = document.createElement('button');
          nextDecision.type = 'button';
          nextDecision.className = 'sic-resolution-evidence-link';
          nextDecision.textContent = 'See what SIC tried next';
          nextDecision.addEventListener('click', () => openAction(next.action, level.level));
          const line = document.createElement('p');
          line.append(nextDecision);
          row.append(line);
        }
      }
      if (phase.evidence?.length) {
        const cited = phase.evidence.filter(ref => !linkedRevision || ref.action !== linkedRevision.action || ref.level !== linkedRevision.level);
        const preceding = actionsByNumber.get(phase.action - 1);
        const lastCheck = preceding?.check;
        const refuted = lastCheck?.experimentVerdict === 'refuted'
          || (lastCheck?.experimentVerdict === undefined && lastCheck?.matched === false);
        const precedingRefutation = refuted && preceding?.execution && phase.execution && preceding.execution.id !== phase.execution.id
          ? cited.find(ref => ref.level === level.level && ref.action === preceding.action && !ref.primary && !ref.supportsReturn)
          : undefined;
        const decisionEvidence = cited.filter(ref => !ref.supportsReturn);
        const primary = decisionEvidence.filter(ref => ref.primary && ref.action !== null);
        const showEvidence = (name: string, refs: NonNullable<typeof phase.evidence>) => {
          if (!refs.length) return;
          const line = document.createElement('p'), caption = document.createElement('span');
          caption.className = 'sic-resolution-field';
          caption.textContent = name;
          line.append(caption, ' ');
          refs.forEach(({ action, level: sourceLevel, beforeAction, observationRef }, index) => {
            if (index) line.append(' · ');
            const label = beforeAction !== undefined ? 'Board before action ' + beforeAction + (sourceLevel !== level.level ? ' · level ' + sourceLevel : '')
              : action === null ? 'Board observation in level ' + sourceLevel
              : sourceLevel === level.level ? 'Action ' + action : 'Level ' + sourceLevel + ', action ' + action;
            const targetAction = beforeAction ?? action;
            if (targetAction !== null && levels.some(item => item.level === sourceLevel && item.timeline.some(step => step.action === targetAction))) {
              const link = document.createElement('button');
              link.type = 'button';
              link.className = 'sic-resolution-evidence-link';
              link.textContent = label;
              link.addEventListener('click', () => openAction(targetAction, sourceLevel));
              if (observationRef) link.title = observationRef;
              line.append(link);
            } else line.append(label);
          });
          row.append(line);
        };
        showEvidence('Earlier evidence for this result', cited.filter(ref => ref.supportsReturn));
        if (precedingRefutation) showEvidence('Previous result that refuted a prediction', [precedingRefutation]);
        showEvidence(primary.length === 1 ? 'Key earlier observation' : 'Key earlier observations', primary);
        showEvidence(primary.length ? 'Other cited observations' : 'Earlier observations cited',
          decisionEvidence.filter(ref => !primary.includes(ref) && ref !== precedingRefutation));
      }
      if (phase.contactFindings?.length) {
        const contact = document.createElement('details'), caption = document.createElement('summary');
        caption.textContent = 'Contact and animation evidence';
        contact.dataset.sicPhase = `${level.level}:${phase.action}:contact`;
        contact.open = expanded.get(contact.dataset.sicPhase) ?? false;
        contact.append(caption);
        for (const finding of phase.contactFindings) {
          const clauses = finding.meaning && contactFindingClauses(finding.meaning);
          if (clauses) {
            showField(contact, 'Observed', clauses.observed);
            showField(contact, 'Hypothesis', clauses.hypothesis);
          }
          contact.append(renderFrames(finding.evidence.map(frame => [frame.label, frame.pixels]), palette));
        }
        row.append(contact);
      }
      if (phase.count === 1 && phase.passageProof?.length && phase.reasoning?.observation) {
        const measured = explain('result', phase.reasoning.observation, phase.result, phase.choice, phase.reasoning.evidenceRef);
        const displayed = findingPresentation(phase);
        if (measured.status === 'composed_qualified' && displayed.status === measured.status
          && measured.variant === displayed.variant && measured.text === displayed.text) {
          const detail = document.createElement('details'), caption = document.createElement('summary');
          detail.dataset.sicPhase = `${level.level}:${phase.action}:passages`;
          detail.dataset.sicPassages = String(phase.action);
          detail.open = expanded.get(detail.dataset.sicPhase) ?? true;
          caption.textContent = phase.passageProof.length === 1 ? 'Passage that opened' : 'Passages that opened';
          detail.append(caption);
          for (const { cell: [x, y], box, before, after } of phase.passageProof) {
            const label = `Passage at row ${y + 1}, column ${x + 1}`;
            detail.append(renderFocusedFrames([['Before', before], ['After', after]], [{ label, box }], palette));
          }
          row.append(detail);
        }
      }
      const proof = phase.proof;
      const proofFrames = proof ? [
        [proof.beforeLabel ?? `${proof.label} before action ${proof.action}`, proof.before],
        [proof.afterLabel ?? `${proof.label} after action ${proof.action}`, proof.after],
      ] as const : null;
      const figures = proofFrames && (proof?.focus?.length || proof?.projectedMove
        ? renderFocusedFrames(proofFrames, proof.focus ?? [], palette, proof.projectedMove) : renderFrames(proofFrames, palette));
      const completesVisibly = phase.completed && isCompletionProof(proof?.label);
      const dedicatedProof = proof && figures && (proof.label === 'Observed animation' || proof.label === 'Level transition'
        || (proof.focus?.length && proof.after) || completesVisibly || phase.completed && proof.label === 'Last observed arrangement');
      if (dedicatedProof) {
        const detail = document.createElement('details'), caption = document.createElement('summary');
        detail.dataset.sicPhase = `${level.level}:${phase.action}:observation`;
        detail.open = expanded.get(detail.dataset.sicPhase) ?? (phase.completed === true);
        if (completesVisibly) detail.className = 'sic-resolution-completion';
        caption.textContent = proof.label;
        detail.append(caption, figures);
        if (proof.label === 'Submitted arrangement' && proof.focus && proof.focus.length > 1) {
          const closeups = document.createElement('details'), label = document.createElement('summary');
          closeups.dataset.sicPhase = `${level.level}:${phase.action}:submission-sites`;
          closeups.open = expanded.get(closeups.dataset.sicPhase) ?? false;
          label.textContent = 'Inspect the marked sites';
          closeups.append(label, renderFrames(proof.focus.map(({ label, box }) => [label, cropReturn(proof.before, box, 1)]), palette));
          detail.append(closeups);
        }
        row.append(detail);
      }
      const otherProof = dedicatedProof ? null : proof;
      if (phase.alternatives?.length || otherProof || phase.check?.reason) {
        const detail = document.createElement('details'), summary = document.createElement('summary');
        detail.dataset.sicPhase = `${level.level}:${phase.action}`;
        detail.open = expanded.get(detail.dataset.sicPhase) ?? false;
        summary.textContent = phase.alternatives?.length ? (dedicatedProof ? 'Alternatives' : 'Alternatives and evidence')
          : otherProof ? (otherProof.label === 'Door' ? 'Door evidence' : 'Board evidence') : 'Engine check';
        detail.append(summary);
        for (const option of phase.alternatives ?? []) {
          const status = { lower_priority: 'Lower priority', no_plan: 'No usable plan', skipped: 'Skipped', shadow: 'Compared in shadow mode', selected: 'Selected' }[option.status];
          showMetadata(detail, engineKey(option.name), status);
        }
        if (otherProof && figures) detail.append(figures);
        if (phase.check?.reason && phase.count === 1) showMetadata(detail, 'Engine check', engineKey(phase.check.reason));
        row.append(detail);
      }
      if (panel.querySelector(`[data-sic-method="${phase.action}"]`)) {
        row.append(perspectiveJump(panel, 'strategies', `[data-sic-method="${phase.action}"]`, 'View decision'));
      }
      list.append(row);
    }
    content.append(list);
  };
  select.addEventListener('change', () => {
    host.dataset.reviewLevel = select.value;
    host.dataset.summaryPage = '0';
    render();
  });
  view.addEventListener('change', () => {
    host.dataset.summaryView = view.value;
    host.dataset.summaryPage = '0';
    render();
  });
  render();
}

export function renderSicPanel(panel: HTMLElement, view: ShadowView | null, palette: readonly string[],
  space: readonly SpaceReturn[], ranks: readonly StckRankTrial[], board: GameObservation | null, mode: 'manual' | 'agent',
  needsRestart: boolean, returns: readonly DirectionalReturn[], objectives: readonly PursuedObjective[], resolution: readonly ResolutionLevel[]): void {
  panel.querySelector<HTMLElement>('[data-sic-context]')!.textContent = view
    ? `${view.gameCode} · Level ${view.frame.scope.level} · Last settled board` : '';
  panel.querySelector<HTMLElement>('[data-sic-summary]')!.textContent = view ? summaries[view.resolution.outcome] : 'Waiting for the board.';
  panel.querySelector<HTMLElement>('[data-sic-commands]')!.textContent = view?.commands.length
    ? view.commands.map(id => commands[id]).join(', ')
    : view ? 'No command available.' : 'Waiting for the board.';
  panel.querySelector<HTMLElement>('[data-sic-next]')!.textContent = view?.nextAction
    ? actionLabel(view.nextAction) : 'No pending action to show.';
  panel.querySelector<HTMLElement>('[data-sic-plan-next]')!.textContent = panel.querySelector('[data-sic-next]')!.textContent;
  panel.querySelector<HTMLElement>('[data-sic-returns-empty]')!.textContent = view?.commands.includes(6)
    ? 'No click return recorded by V6 yet. Perceptions also shows public command returns.'
    : 'Click is not among the commands available on this board.';
  renderClickReturns(panel, view?.clickEvidence?.returns ?? (view?.clickReturn ? [view.clickReturn] : []), palette);
  renderClickComparisons(panel, view?.clickEvidence ?? null, palette);
  renderSpaceReturns(panel, space, palette, view?.gameCode === 'STCK');
  const groups = summarizeDirections(returns);
  renderBoardAndDirection(panel, board, palette, needsRestart, returns);
  renderDiscoveryPerspectives(panel, view, board, mode, returns, groups, palette, objectives);
  renderResolutionSummary(panel, resolution, palette, view?.gameCode);
  renderGameInformation(panel, view?.gameCode === 'STCK', ranks, view, groups, returns);
  renderContactObservations(panel, returns, board?.level, palette);
  renderMechanisms(panel, groups, returns, palette, board?.level);
  renderFrameRoleHypotheses(panel, board, palette, returns);
  renderRoles(panel, returns, palette, board?.level);
  markDiscoveryTabs(panel, board, returns);
  renderOfflineReview(panel, view?.gameCode === 'LS20' ? view.frame.scope.level : null, palette);
  renderCardComparisons(panel, palette, view?.gameCode === 'STCK');
  renderTowerEffects(panel, palette, view?.gameCode === 'STCK');
  const check = view?.returnCheck;
  panel.querySelector<HTMLElement>('[data-sic-return]')!.textContent = !check ? 'No checked return for this board.'
    : check.matched === true ? 'The return matched the V6 plan’s expectation.'
    : check.matched === false ? 'The return differed from the V6 plan’s expectation.'
    : 'V6 could not verify the expected result.';
  const missing = view?.resolution.missing ?? [];
  panel.querySelector<HTMLElement>('[data-sic-evidence]')!.textContent = view?.resolution.candidate?.label
    ?? (missing[0] ? nextEvidence[missing[0]]
      : view?.resolution.outcome === 'closed' ? 'Continue from a playable board to evaluate another situation.'
      : 'SIC uses public observations and verified returns from V6.');
  const details = panel.querySelector<HTMLDetailsElement>('[data-sic-details]')!;
  details.hidden = !view?.resolution.branches.length;
  const methods = panel.querySelector<HTMLUListElement>('[data-sic-methods]')!;
  methods.replaceChildren(...(view?.resolution.branches ?? []).map(branch => {
    const row = document.createElement('li');
    const label = document.createElement('strong');
    label.textContent = branch.label;
    const status = document.createElement('span');
    status.dataset.applicability = branch.status;
    status.textContent = statusLabels[branch.status];
    row.append(label, status);
    const keys = branch.status === 'not_applicable' ? branch.excludedBy : branch.missing;
    if (keys.length) {
      const reason = document.createElement('p');
      const prefix = branch.status === 'not_applicable' ? 'Contradicted by current evidence about ' : 'Still to establish ';
      reason.textContent = prefix + new Intl.ListFormat('en').format(keys.map(key => discriminants[key])) + '.';
      row.append(reason);
    }
    return row;
  }));
}
function renderAgenda<Id extends string>(label: string, labels: Readonly<Record<Id, string>>, agenda: readonly AgendaEntry<Id>[],
  evidence?: Readonly<Partial<Record<Id, readonly number[]>>>): HTMLOListElement {
  const ranking = document.createElement('ol');
  ranking.className = 'sic-recovery-timeline';
  ranking.setAttribute('aria-label', label);
  const outcomes = { selected: 'Selected', no_plan: 'No plan found within limits', lower_priority: 'Lower priority',
    skipped: 'Conditions not met', shadow: 'Applicable in shadow' };
  for (const entry of agenda) {
    if (!Object.hasOwn(labels, entry.id)) continue;
    const candidate = document.createElement('li');
    const outcome = entry.applicability === 'undetermined' ? 'Applicability uncertain' : outcomes[entry.result];
    const actions = evidence?.[entry.id];
    const sources = actions?.length ? ` Evidence from ${actions.length === 1 ? 'action' : 'actions'} ${actions.join(', ')}.` : '';
    candidate.textContent = `${labels[entry.id]} · ${outcome}. ${entry.reason}${sources}`;
    ranking.append(candidate);
  }
  return ranking;
}
