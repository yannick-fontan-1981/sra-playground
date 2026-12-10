import './styles.css';
import './sra-agent.css';
import './sic-g-review.css';
import { renderResolutionSummary } from './sic/panel.ts';
import type { ResolutionLevel } from './sic/resolution-summary.ts';

type GameCode = 'FT09' | 'SPOR' | 'ESCT';
type Field = 'reason' | 'expectation' | 'result';
interface FieldComparison {
  readonly id: string;
  readonly legacy: string | null;
  readonly candidate: string | null;
  readonly verdict: 'approved' | 'rejected';
  readonly reviewNotes: string;
}
interface ReviewAction {
  readonly sequence: number;
  readonly level: number;
  readonly summarySha256: string;
  readonly archiveLine: number;
  readonly fields: Readonly<Record<Field, FieldComparison>>;
}
interface SourceLink { readonly path: string; readonly sha256: string; readonly url: string; }
interface RetainedGame {
  readonly schema: 'sic.retained-native-review-viewer.v1';
  readonly candidate: 'G';
  readonly sourceSha: string;
  readonly admissionSha: string;
  readonly code: GameCode;
  readonly palette: readonly string[];
  readonly nativeReplay: false;
  readonly totals: { readonly levels: number; readonly actions: number; readonly fields: number };
  readonly priorities: readonly number[];
  readonly timelinePolicy: string;
  readonly levels: readonly ResolutionLevel[];
  readonly actions: readonly ReviewAction[];
  readonly provenance: {
    readonly checkpoint: SourceLink; readonly receipt: SourceLink; readonly trace: SourceLink;
    readonly proof: SourceLink; readonly comparisons: SourceLink; readonly reviewUrl: string;
  };
}

const sourceSha = '81e97572a31cb2b1592d21ab0f71e86de0d32066';
const admissionSha = '0c827bf5528733f7d86d3bb5b19717768cae1de3';
const sourceBase = 'https://github.com/yannick-fontan-1981/sra-playground';
const games: readonly GameCode[] = ['FT09', 'SPOR', 'ESCT'];
const priorities: Record<GameCode, readonly number[]> = { FT09: [63, 64, 75], SPOR: [23, 31, 48], ESCT: [40, 81, 82, 83, 84, 115] };
const fieldNames: Record<Field, string> = { reason: 'Why', expectation: 'Check', result: 'Observed' };
const application = document.querySelector<HTMLDivElement>('#app')!;
application.innerHTML = `
  <a class="skip-link" href="#review-content">Skip to the selected action</a>
  <main class="g-review-wrap">
    <header class="g-review-header">
      <a href="/" class="brand">SRA Playground</a>
      <a href="${sourceBase}/tree/${admissionSha}" target="_blank" rel="noopener noreferrer">Source and review</a>
    </header>
    <section class="g-review-intro" aria-labelledby="review-title">
      <p class="eyebrow">Recorded sessions · FT09, SPOR and ESCT</p>
      <h1 id="review-title">Follow the reasoning</h1>
      <p>Read why SIC chose an action, inspect the board it used and follow the observation into the next decision.</p>
      <p class="g-review-scope">These are the existing native sessions, retained from level 1. Opening this page does not run the agent.</p>
    </section>
    <section class="g-review-navigation" aria-label="Choose a recorded action">
      <form id="review-action-form">
        <label>Game <select id="review-game"><option>FT09</option><option>SPOR</option><option>ESCT</option></select></label>
        <label>Action <input id="review-action" type="number" min="1" step="1" required /></label>
        <button type="submit">Open action</button>
        <span id="review-position" aria-live="polite"></span>
      </form>
      <nav id="review-priorities" aria-label="Actions selected for review"></nav>
      <div class="g-review-modes" role="group" aria-label="Reading mode">
        <button id="review-summary-mode" type="button" aria-pressed="true">Resolution Summary</button>
        <button id="review-compare-mode" type="button" aria-pressed="false">Before / candidate comparison</button>
        <a id="review-permalink" href="/sic-g-review.html">Link to this action</a>
      </div>
    </section>
    <p id="review-status" role="status">Loading the retained session…</p>
    <section id="review-content" tabindex="-1">
      <section id="review-native-panel" class="sic-panel" aria-label="Retained Resolution Summary">
        <div id="sic-summary-pane" data-summary-view="full"><div data-sic-summary-content></div></div>
      </section>
      <section id="review-comparison" class="g-review-comparison" aria-label="Compare the inherited and candidate wording" hidden></section>
    </section>
    <details id="review-provenance" class="g-review-provenance">
      <summary>Session provenance and review scope</summary>
      <div id="review-provenance-content"></div>
    </details>
  </main>`;

const element = <T extends HTMLElement>(selector: string): T => document.querySelector<T>(selector)!;
const gameSelect = element<HTMLSelectElement>('#review-game');
const actionInput = element<HTMLInputElement>('#review-action');
const form = element<HTMLFormElement>('#review-action-form');
const panel = element<HTMLElement>('#review-native-panel');
const host = element<HTMLElement>('#sic-summary-pane');
const status = element<HTMLParagraphElement>('#review-status');
const comparisonPane = element<HTMLElement>('#review-comparison');
const summaryMode = element<HTMLButtonElement>('#review-summary-mode');
const comparisonMode = element<HTMLButtonElement>('#review-compare-mode');
const permalink = element<HTMLAnchorElement>('#review-permalink');
const cache = new Map<GameCode, Promise<RetainedGame>>();
let active: RetainedGame | undefined;
let selectedAction = 0;
let comparing = new URL(location.href).searchParams.get('view') === 'compare';
let loadNumber = 0;
let navigating = false;

function paragraph(text: string, className?: string): HTMLParagraphElement {
  const p = document.createElement('p'); p.textContent = text;
  if (className) p.className = className;
  return p;
}

function externalLink(label: string, url: string): HTMLAnchorElement {
  const link = document.createElement('a'); link.textContent = label; link.href = url;
  link.target = '_blank'; link.rel = 'noopener noreferrer'; return link;
}

function actionUrl(game: GameCode, sequence: number): string {
  const url = new URL('/sic-g-review.html', location.origin);
  url.searchParams.set('game', game); url.searchParams.set('action', String(sequence));
  if (comparing) url.searchParams.set('view', 'compare');
  return url.pathname + url.search;
}

function syncUrl(): void {
  if (!active || !selectedAction) return;
  const url = actionUrl(active.code, selectedAction);
  history.replaceState({ game: active.code, action: selectedAction }, '', url);
  permalink.href = url;
}

function setMode(compare: boolean): void {
  comparing = compare;
  panel.hidden = compare; comparisonPane.hidden = !compare;
  summaryMode.setAttribute('aria-pressed', String(!compare));
  comparisonMode.setAttribute('aria-pressed', String(compare));
  syncUrl();
}

function renderComparison(action: ReviewAction): void {
  comparisonPane.replaceChildren();
  const heading = document.createElement('h2');
  heading.textContent = `${active!.code} · Level ${action.level} · Action ${action.sequence}`;
  comparisonPane.append(heading, paragraph('The candidate wording is shown for comparison, including fields held for further work. Its review decision and its current display status are separate.'));
  const nativeRow = panel.querySelector<HTMLElement>(`[data-sic-resolution-action="${action.sequence}"]`);
  for (const field of ['reason', 'expectation', 'result'] as const) {
    const item = action.fields[field], card = document.createElement('article');
    card.className = 'g-review-field-comparison'; card.dataset.reviewComparisonField = field;
    const title = document.createElement('h3'); title.textContent = fieldNames[field]; card.append(title);
    const currentStatus = nativeRow?.querySelector<HTMLElement>(`[data-sic-explanation-field="${field}"]`)?.dataset.sicExplanation;
    const visible = currentStatus === 'composed_qualified' ? 'Composed and qualified · white'
      : currentStatus === 'prewritten' ? 'Prewritten explanation · orange' : 'No qualified field';
    card.append(paragraph(`Current display: ${visible}. Candidate review: ${item.verdict === 'approved' ? 'accepted' : 'held'}.`, 'g-review-comparison-status'));
    const columns = document.createElement('div'); columns.className = 'g-review-comparison-columns';
    for (const [label, text, legacy] of [['Before · inherited explanation', item.legacy, true], ['Candidate G · exact reviewed wording', item.candidate, false]] as const) {
      const column = document.createElement('section'), caption = document.createElement('h4');
      caption.textContent = label; column.append(caption, paragraph(text ?? 'No composed wording was recorded for this field.', legacy ? 'sic-prewritten-explanation' : currentStatus === 'composed_qualified' ? 'g-review-candidate-text' : 'g-review-held-text'));
      columns.append(column);
    }
    card.append(columns);
    const notes = document.createElement('details'), label = document.createElement('summary');
    label.textContent = 'Read the field review'; notes.append(label, paragraph(item.reviewNotes)); card.append(notes);
    comparisonPane.append(card);
  }
  const evidence = document.createElement('button'); evidence.type = 'button';
  evidence.textContent = 'Open the recorded board and evidence';
  evidence.addEventListener('click', () => { setMode(false); focusAction(action.sequence, true); });
  comparisonPane.append(evidence);
}

function selectAction(sequence: number): void {
  const action = active?.actions.find(item => item.sequence === sequence);
  if (!action || !active) return;
  selectedAction = sequence; actionInput.value = String(sequence);
  const level = active.levels.find(item => item.level === action.level)!;
  const within = level.timeline.findIndex(item => item.action === sequence) + 1;
  element<HTMLElement>('#review-position').textContent = `Level ${action.level} · action ${within} of ${level.actions} in this level`;
  renderComparison(action); syncUrl();
}

function focusAction(sequence: number, openEvidence = false): void {
  const row = panel.querySelector<HTMLElement>(`[data-sic-resolution-action="${sequence}"]`);
  if (!row) return;
  row.tabIndex = -1;
  if (openEvidence) for (const details of row.querySelectorAll<HTMLDetailsElement>('details[data-sic-phase]')) details.open = true;
  if (!comparing) {
    row.focus({ preventScroll: true });
    requestAnimationFrame(() => row.scrollIntoView({ block: 'start', behavior: 'instant' }));
  }
}

function navigateToAction(sequence: number, focus = true): void {
  const action = active?.actions.find(item => item.sequence === sequence);
  if (!action || !active) throw new Error(`Choose an action from 1 to ${active?.totals.actions ?? 1}.`);
  navigating = true;
  try {
    const levelSelect = panel.querySelector<HTMLSelectElement>('.sic-resolution-level')!;
    if (levelSelect.value !== String(action.level)) {
      levelSelect.value = String(action.level); levelSelect.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const jump = panel.querySelector<HTMLFormElement>('.sic-resolution-jump')!;
    jump.querySelector<HTMLInputElement>('input')!.value = String(sequence); jump.requestSubmit();
    selectAction(sequence);
    if (focus) focusAction(sequence);
  } finally { navigating = false; }
}

async function readRetainedGame(game: GameCode): Promise<RetainedGame> {
  const response = await fetch(`/sic-g-review/${game.toLowerCase()}.json.gz`);
  if (!response.ok) throw new Error(`The retained ${game} session could not be loaded (${response.status}).`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const compressed = bytes[0] === 0x1f && bytes[1] === 0x8b;
  if (compressed && typeof DecompressionStream === 'undefined') throw new Error('This browser cannot open the compressed retained session. Please use a current browser.');
  const text = compressed
    ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
    : new TextDecoder().decode(bytes);
  const data = JSON.parse(text) as RetainedGame;
  if (data.schema !== 'sic.retained-native-review-viewer.v1' || data.sourceSha !== sourceSha
    || data.candidate !== 'G' || data.admissionSha !== admissionSha || data.code !== game || data.nativeReplay !== false
    || data.actions.length !== data.totals.actions || data.levels.length !== 6)
    throw new Error('The retained session does not match the verified G source.');
  return data;
}

function renderProvenance(data: RetainedGame): void {
  const box = element<HTMLDivElement>('#review-provenance-content'); box.replaceChildren();
  box.append(paragraph(`${data.code} · ${data.totals.levels} completed levels · ${data.totals.actions} retained actions · ${data.totals.fields} fields reviewed independently. The session started at level 1 with one worker.`));
  box.append(paragraph('Every action and its recorded boards are preserved. The full timeline is shown by default. This page is a reading of the retained record, not a newly executed run.'));
  box.append(externalLink('Open frozen source G · 81e97572', `${sourceBase}/tree/${sourceSha}`));
  box.append(paragraph(`Explanation admission is frozen at ${data.admissionSha}. Each Why, Check and Observed is qualified independently.`));
  box.append(externalLink('Open frozen admission registry · 0c827bf5', `${sourceBase}/blob/${data.admissionSha}/src/sic/choice-rationale-reviewed.json`));
  const list = document.createElement('ul');
  for (const [name, source] of [['Native receipt', data.provenance.receipt], ['Native action archive', data.provenance.trace],
    ['Source proof', data.provenance.proof], ['Independent field comparisons', data.provenance.comparisons],
    ['Native checkpoint', data.provenance.checkpoint]] as const) {
    const item = document.createElement('li'), digest = document.createElement('code');
    digest.textContent = source.sha256;
    item.append(externalLink(name, source.url), paragraph('SHA-256'), digest); list.append(item);
  }
  box.append(list, externalLink('Read the final review and remaining questions', data.provenance.reviewUrl));
  box.append(paragraph(data.timelinePolicy, 'g-review-scope'));
}

function renderPriorities(): void {
  const nav = element<HTMLElement>('#review-priorities'); nav.replaceChildren();
  for (const game of games) {
    const group = document.createElement('span'), name = document.createElement('strong'); name.textContent = game;
    group.append(name);
    for (const action of priorities[game]) {
      const link = document.createElement('a'); link.href = actionUrl(game, action); link.textContent = String(action);
      link.setAttribute('aria-label', `${game}, action ${action}`);
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault(); void loadGame(game, action);
      });
      group.append(link);
    }
    nav.append(group);
  }
}

async function loadGame(game: GameCode, sequence: number): Promise<void> {
  const request = ++loadNumber;
  status.textContent = `Loading the retained ${game} session…`; status.classList.remove('g-review-error');
  try {
    if (active?.code === game) {
      navigateToAction(sequence); status.textContent = `${active.totals.actions} actions retained · source G 81e97572`; return;
    }
    if (!cache.has(game)) cache.set(game, readRetainedGame(game).catch(error => { cache.delete(game); throw error; }));
    const data = await cache.get(game)!;
    if (request !== loadNumber) return;
    const action = data.actions.find(item => item.sequence === sequence);
    if (!action) throw new Error(`${game} has actions 1–${data.totals.actions}; action ${sequence} is outside that record.`);
    active = data; gameSelect.value = game; actionInput.max = String(data.totals.actions);
    host.dataset.reviewLevel = String(action.level); host.dataset.summaryView = 'full';
    const level = data.levels.find(item => item.level === action.level)!;
    host.dataset.summaryPage = String(Math.floor(level.timeline.findIndex(item => item.action === sequence) / 40));
    renderResolutionSummary(panel, data.levels, data.palette, game, data.admissionSha);
    renderProvenance(data); selectAction(sequence); setMode(comparing);
    status.textContent = `${data.totals.actions} actions retained · ${data.totals.levels} levels · source G 81e97572`;
    focusAction(sequence);
  } catch (error) {
    if (request !== loadNumber) return;
    status.classList.add('g-review-error'); status.textContent = error instanceof Error ? error.message : 'The retained session could not be opened.';
  }
}

form.addEventListener('submit', event => { event.preventDefault(); void loadGame(gameSelect.value as GameCode, actionInput.valueAsNumber); });
gameSelect.addEventListener('change', () => { const game = gameSelect.value as GameCode; void loadGame(game, priorities[game][0]!); });
summaryMode.addEventListener('click', () => setMode(false));
comparisonMode.addEventListener('click', () => setMode(true));
panel.addEventListener('focusin', event => {
  const row = (event.target as HTMLElement).closest<HTMLElement>('[data-sic-resolution-action]');
  if (row && !navigating) selectAction(Number(row.dataset.sicResolutionAction));
});
panel.addEventListener('change', event => {
  if (navigating || !(event.target instanceof HTMLSelectElement) || !event.target.matches('.sic-resolution-level')) return;
  const level = active?.levels.find(item => item.level === Number((event.target as HTMLSelectElement).value));
  if (level?.timeline[0]) selectAction(level.timeline[0].action);
});
const query = new URL(location.href).searchParams;
const requestedGame = query.get('game')?.toUpperCase();
const initialGame: GameCode = games.includes(requestedGame as GameCode) ? requestedGame as GameCode : 'FT09';
const initialAction = query.has('action') ? Number(query.get('action')) : priorities[initialGame][0]!;
renderPriorities(); setMode(comparing); void loadGame(initialGame, initialAction);
