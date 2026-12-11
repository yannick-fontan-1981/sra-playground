import tenthSeals from './sic-lot-1-tenth-seals.json';
import ninthSeals from './sic-lot-1-ninth-seals.json';
import eighthSeals from './sic-lot-1-eighth-seals.json';
import seventhSeals from './sic-lot-1-seventh-seals.json';
import sixthSeals from './sic-lot-1-sixth-seals.json';
import fifthSeals from './sic-lot-1-fifth-seals.json';
import {applyReading,type ReadingPatch} from './sic-lot-1-projection.ts';
import seals from './sic-lot-1-seals.json';
import fourthSeals from './sic-lot-1-fourth-seals.json';
import './styles.css';
import './sra-agent.css';
import './sic-g-review.css';
import { matchesRetainedSummary, validRetainedOrder } from './sic-lot-1-summary.ts';
import { renderResolutionSummary } from './sic/panel.ts';
import { addressedCommandLabel } from './sic/public-command-label.ts';
import type { AgentAction } from './runtime/contracts.ts';
import type { ResolutionLevel } from './sic/resolution-summary.ts';

type Field = 'reason' | 'expectation' | 'result';
type Verdict = 'pending' | 'approved' | 'rejected';
interface Comparison { readonly id: string; readonly legacy: string | null; readonly candidate: string | null; readonly verdict: Verdict; readonly reviewNotes: string; }
interface ReviewAction {
  readonly coordinateGuide?: string;
  readonly sequence: number; readonly level: number; readonly fields: Readonly<Record<Field, Comparison>>;
  readonly before: readonly (readonly number[])[]; readonly after: readonly (readonly number[])[];
  readonly facts: unknown; readonly evidence: readonly string[]; readonly locations: unknown;
  readonly recoveries?: readonly ReviewRecovery[];
}
interface ReviewRecovery extends Omit<ReviewAction, 'recoveries'> { readonly operation: 'reset' | 'undo'; readonly occurrence: number; readonly operationIndex: number; }
interface RetainedGame {
  readonly schema: 'sic.clarity-lot-1-viewer.v1'; readonly sourceSha: string; readonly code: string;
  readonly nativeReplay: false; readonly routeVerified: boolean; readonly palette: readonly string[];
  readonly totals: { readonly levels: number; readonly actions: number; readonly operations?: number; readonly recoveries?: number; readonly fields: number };
  readonly levels: readonly ResolutionLevel[]; readonly actions: readonly (ReviewAction & { readonly command: AgentAction })[];
  readonly scope: string; readonly artifacts: Readonly<Record<string, string>>;
}
const fields: readonly Field[] = ['reason', 'expectation', 'result'];
const names: Record<Field, string> = { reason: 'Why', expectation: 'Check', result: 'Observed' };
const allowed = ['KLOT','GORI','REGN','CD82','DC22','ETAG','EVAS','FITE','FUIT','G50T','GIGO','HOLE','ISOS','KEYD','SB26','SP80','SS03','SS04','SWCH','THER','TU93'];
const campaign = new URL(location.href).searchParams.get('campaign');
// The patches are complete projections from the same archived C2 viewer.
const projection = campaign === '10' ? { directory: 'tenth', seals: tenthSeals } as const
  : campaign === '9' ? { directory: 'ninth', seals: ninthSeals } as const
  : campaign === '8' ? { directory: 'eighth', seals: eighthSeals } as const
  : campaign === '7' ? { directory: 'seventh', seals: seventhSeals } as const
  : campaign === '6' ? { directory: 'sixth', seals: sixthSeals } as const
  : campaign === '5' ? { directory: 'fifth', seals: fifthSeals } as const
  : campaign === '4' ? { directory: 'fourth', seals: fourthSeals } as const
  : campaign === '3' ? { directory: 'third', seals } as const : undefined;
const secondCampaign = campaign === '2' || !!projection;
const dataRoot = '/sic-lot-1-review/' + (secondCampaign ? 'campaign-2/' : '');
const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = '<main class="g-review-wrap"><header class="g-review-header"><a class="brand" href="/">SRA Playground</a></header>'
  + '<section class="g-review-intro"><p class="eyebrow">Lot 1 · ' + (projection ? 'Campaign ' + campaign + ' · ' : '') + 'retained native sessions</p><h1>Read each choice in order</h1>'
  + '<p>Read the reviewed text to follow each move, or compare both versions with the boards before and after the command.</p>'
  + '<p class="g-review-scope">White marks an approved explanation. Orange marks the original wording. Opening this page does not run SIC.</p></section>'
  + '<form id="lot-form" class="g-review-navigation"><label>Game <select id="lot-game"></select></label>'
  + '<label>Action <input id="lot-action" type="number" min="1" step="1" required></label><button>Open action</button>'
  + '<button id="lot-previous" type="button">Previous</button><button id="lot-next" type="button">Next</button></form>'
  + '<p id="lot-status" role="status"></p><div class="g-review-modes"><button id="lot-comparison" type="button">Before / candidate</button>'
  + '<button id="lot-reading" type="button">Read reviewed text</button>'
  + '<button id="lot-summary" type="button">Resolution Summary</button><a id="lot-link">Link to this action</a></div>'
  + '<section id="lot-content" class="g-review-comparison"></section>'
  + '<section id="lot-panel" class="sic-panel" hidden><div id="sic-summary-pane" data-summary-view="full"><div data-sic-summary-content></div></div></section>'
  + '<details class="g-review-provenance"><summary>Session provenance and captured evidence</summary><div id="lot-proof"></div></details></main>';
const el = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const select = el<HTMLSelectElement>('#lot-game'), input = el<HTMLInputElement>('#lot-action');
const status = el<HTMLElement>('#lot-status'), content = el<HTMLElement>('#lot-content'), panel = el<HTMLElement>('#lot-panel');
const query = new URL(location.href).searchParams;
let active: RetainedGame | undefined, selected = 1, loading = 0, reading = query.get('view') === 'reading';
const cache = new Map<string, Promise<RetainedGame>>();
const paragraph = (value: string) => { const node = document.createElement('p'); node.textContent = value; return node; };
function actionUrl(game: string, action: number): string {
  const url = new URL('/sic-lot-1-review.html', location.origin);
  url.searchParams.set('game', game); url.searchParams.set('action', String(action));
  if (reading) url.searchParams.set('view', 'reading');
  if (secondCampaign && campaign) url.searchParams.set('campaign', campaign);
  return url.pathname + url.search;
}
function link(label: string, href: string): HTMLAnchorElement {
  const node = document.createElement('a'); node.textContent = label; node.href = href; return node;
}
function board(rows: readonly (readonly number[])[], palette: readonly string[], title: string): HTMLElement {
  const box = document.createElement('figure'), canvas = document.createElement('canvas'), caption = document.createElement('figcaption');
  canvas.width = rows[0]?.length ?? 64; canvas.height = rows.length;
  canvas.style.width = 'min(100%, 384px)'; canvas.style.height = 'auto'; canvas.style.imageRendering = 'pixelated';
  canvas.setAttribute('aria-label', title); const ctx = canvas.getContext('2d')!;
  rows.forEach((row, y) => row.forEach((color, x) => { ctx.fillStyle = palette[color] ?? '#777'; ctx.fillRect(x, y, 1, 1); }));
  caption.textContent = title + ' · pixel coordinates begin at the upper left'; box.append(canvas, caption); return box;
}
function compare(action: RetainedGame['actions'][number]): void {
  content.replaceChildren();
  const cmd = action.command;
  const command = addressedCommandLabel('ACTION' + cmd.id + (cmd.id === 6 ? ':' + cmd.data.x + ',' + cmd.data.y : ''));
  const heading = document.createElement('h2');
  heading.textContent = active!.code + ' · Level ' + action.level + ' · Action ' + action.sequence + (command ? ' · ' + command : '');
  content.append(heading);
  if (action.coordinateGuide) content.append(paragraph(action.coordinateGuide));
  const showFields = (record: ReviewAction) => { for (const field of fields) {
    const value = record.fields[field], section = document.createElement('section'), title = document.createElement('h3');
    title.textContent = names[field]; section.append(title);
    const approved = value.verdict === 'approved' && !!value.candidate?.trim();
    if (!reading || !approved) {
      const inherited = paragraph('Prewritten explanation: ' + (value.legacy ?? 'No inherited explanation is available.'));
      inherited.style.color = '#ffb56b'; section.append(inherited);
    }
    if (!reading || approved) {
      const candidate = paragraph((reading ? '' : 'Candidate (' + value.verdict + '): ') + (value.candidate ?? 'No composed explanation is available.'));
      candidate.style.color = approved ? '#f5f5f5' : '#c3c6cf'; section.append(candidate);
    }
    if (!reading && value.reviewNotes) section.append(paragraph(value.reviewNotes));
    content.append(section);
  } };
  showFields(action);
  const boards = document.createElement('div'); boards.style.display = 'flex'; boards.style.flexWrap = 'wrap'; boards.style.gap = '1rem';
  boards.append(board(action.before, active!.palette, 'Before the command'), board(action.after, active!.palette, 'After the command'));
  content.append(boards);
  for (const recovery of action.recoveries ?? []) {
    const title = document.createElement('h2'); title.id = recovery.operation + '-' + recovery.occurrence;
    title.textContent = (recovery.operation === 'reset' ? 'Reset' : 'Undo') + ' after action ' + action.sequence;
    content.append(title, paragraph('This is a separate recovery operation. The next command remains action ' + (action.sequence + 1) + '.'));
    showFields(recovery);
    const frames = document.createElement('div'); frames.style.display = 'flex'; frames.style.flexWrap = 'wrap'; frames.style.gap = '1rem';
    frames.append(board(recovery.before, active!.palette, 'Before recovery'), board(recovery.after, active!.palette, 'After recovery'));
    content.append(frames);
  }
  const proof = el<HTMLElement>('#lot-proof'); proof.replaceChildren();
  proof.append(paragraph(active!.scope), paragraph('Source: ' + active!.sourceSha),
    paragraph('Route comparison with F: ' + (active!.routeVerified ? 'verified' : 'not verified')),
    link('Open frozen source', 'https://github.com/yannick-fontan-1981/sra-playground/tree/' + active!.sourceSha));
  const artifacts = document.createElement('ul');
  for (const [label, path] of Object.entries(active!.artifacts)) { const item = document.createElement('li'); item.append(link(label, dataRoot + path)); artifacts.append(item); }
  proof.append(artifacts);
  const details = document.createElement('pre'); details.textContent = JSON.stringify({ facts: action.facts, knownEvidence: action.evidence, locations: action.locations,
    recoveries: action.recoveries?.map(row => ({ operation: row.operation, occurrence: row.occurrence, facts: row.facts, evidence: row.evidence, locations: row.locations })) }, null, 2);
  details.style.whiteSpace = 'pre-wrap'; proof.append(details);
}
function markView(mode: 'reading' | 'comparison' | 'summary'): void {
  for (const name of ['reading', 'comparison', 'summary'])
    el('#lot-' + name).setAttribute('aria-pressed', String(name === mode));
}
function showComparison(): void {
  panel.hidden = true; content.hidden = false; markView(reading ? 'reading' : 'comparison');
}
function nativeFieldsMatchReview(): boolean {
  if (!active) return false;
  const full = panel.querySelector<HTMLElement>('#sic-summary-pane')?.dataset.summaryView === 'full';
  for (const row of panel.querySelectorAll<HTMLElement>('[data-sic-resolution-action]')) {
    const sequence = Number(row.dataset.sicResolutionAction);
    const action = active.actions[sequence - 1];
    if (!action || action.sequence !== sequence) return false;
    const displayed = Array.from(row.querySelectorAll<HTMLElement>('[data-sic-explanation-field]'), span => ({
      field: span.dataset.sicExplanationField, status: span.dataset.sicExplanation, text: span.textContent,
      recovery: span.closest<HTMLElement>('[data-sic-resolution-recovery]')?.dataset.sicResolutionRecovery,
    }));
    if (!matchesRetainedSummary(active.code, action, displayed, full)) return false;
  }
  return true;
}
function rejectUnreviewedNative(): void {
  showComparison();
  status.textContent = 'Some fields in this summary page cannot be matched to reviewed text for the exact operation. Use the reviewed text or compare both versions below.';
}
function renderNative(): void {
  if (!active) return;
  const action = active.actions.find(row => row.sequence === selected)!;
  const host = panel.querySelector<HTMLElement>('#sic-summary-pane')!;
  const level = active.levels.find(row => row.level === action.level)!;
  host.dataset.reviewLevel = String(action.level); host.dataset.summaryView = 'full';
  host.dataset.summaryPage = String(Math.floor(level.timeline.findIndex(row => row.action === selected) / 40));
  renderResolutionSummary(panel, active.levels, active.palette, active.code, active.sourceSha);
  // The common renderer's gate cannot replace the exact lot-specific review.
  if (!nativeFieldsMatchReview()) { rejectUnreviewedNative(); return; }
  content.hidden = true; panel.hidden = false; markView('summary');
  panel.querySelector<HTMLElement>('[data-sic-resolution-action="' + selected + '"]')?.scrollIntoView({ block: 'center' });
}
new MutationObserver(() => {
  if (!panel.hidden && !nativeFieldsMatchReview()) rejectUnreviewedNative();
}).observe(panel, { childList: true, subtree: true, characterData: true,
  attributeFilter: ['data-sic-resolution-action', 'data-sic-resolution-recovery', 'data-sic-explanation', 'data-sic-explanation-field'] });
function navigate(sequence: number): void {
  const action = active?.actions.find(row => row.sequence === sequence);
  if (!action || !active) return;
  selected = sequence; input.value = String(sequence); input.max = String(active.totals.actions);
  select.value = active.code; compare(action); showComparison();
  const url = actionUrl(active.code, sequence); history.replaceState(null, '', url);
  el<HTMLAnchorElement>('#lot-link').href = url;
  status.textContent = active.code + ' · ' + active.totals.actions + ' retained actions'
    + (active.totals.recoveries ? ' + ' + active.totals.recoveries + ' recovery operations' : '')
    + ' · Level ' + action.level + ' · source ' + active.sourceSha.slice(0, 8);
}
async function sha256(text:string) {
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
}
async function fetchGame(code: string): Promise<RetainedGame> {
  const response = await fetch(dataRoot + 'viewer/' + code.toLowerCase() + '.json.gz');
  if (!response.ok) throw new Error('No retained session is installed for ' + code + '.');
  const bytes = new Uint8Array(await response.arrayBuffer());
  const text = bytes[0] === 0x1f && bytes[1] === 0x8b
    ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(bytes);
  const data = JSON.parse(text) as RetainedGame;
  if (data.schema !== 'sic.clarity-lot-1-viewer.v1' || data.nativeReplay !== false || data.code !== code
      || !/^[a-f0-9]{40}$/.test(data.sourceSha) || data.actions.length !== data.totals.actions)
    throw new Error('The retained session has an inconsistent source or action count.');
  const recoveries = data.actions.flatMap(action => action.recoveries ?? []);
  if (!validRetainedOrder(data.actions) || recoveries.length !== (data.totals.recoveries ?? 0)
      || data.totals.operations !== undefined && data.totals.operations !== data.totals.actions + recoveries.length)
    throw new Error('The retained session has an inconsistent recovery count.');
  if(projection) {
    const response=await fetch(dataRoot+projection.directory+'/'+code+'.json.gz');
    if(!response.ok) throw Error('Missing reviewed changes.');
    const bytes=new Uint8Array(await response.arrayBuffer());
    const patch=bytes[0]===31 && bytes[1]===139 ?
      await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(bytes);
    if(await sha256(patch)!==(projection.seals as Record<string,string>)[code]) throw Error('The field review changed.');
    return applyReading(data, JSON.parse(patch) as ReadingPatch, await sha256(text), projection.directory);
  }
  return data;
}
async function loadGame(code: string, sequence: number): Promise<void> {
  const request = ++loading; status.textContent = 'Loading ' + code + '…';
  try {
    if (!allowed.includes(code)) throw new Error('This game is outside lot 1.');
    if (!cache.has(code)) cache.set(code, fetchGame(code).catch(error => { cache.delete(code); throw error; }));
    const data = await cache.get(code)!; if (request !== loading) return;
    if (!data.actions.some(row => row.sequence === sequence)) throw new Error('This action is outside the retained session.');
    active = data; navigate(sequence);
  } catch (error) { status.textContent = String(error); }
}
for (const code of allowed) { const option = document.createElement('option'); option.value = code; option.textContent = code; select.append(option); }
el<HTMLFormElement>('#lot-form').addEventListener('submit', event => { event.preventDefault(); void loadGame(select.value, input.valueAsNumber); });
el<HTMLButtonElement>('#lot-previous').addEventListener('click', () => navigate(selected - 1));
el<HTMLButtonElement>('#lot-next').addEventListener('click', () => navigate(selected + 1));
el<HTMLButtonElement>('#lot-comparison').addEventListener('click', () => { reading = false; navigate(selected); });
el<HTMLButtonElement>('#lot-reading').addEventListener('click', () => { reading = true; navigate(selected); });
el<HTMLButtonElement>('#lot-summary').addEventListener('click', renderNative);
void loadGame(query.get('game')?.toUpperCase() ?? 'KLOT', Number(query.get('action') ?? 1));
