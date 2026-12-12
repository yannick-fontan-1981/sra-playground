import type { Dialogue } from './inner-voice-common.ts';
import type { VoiceEntry, VoiceLocation } from './inner-voice.ts';
import type { ResolutionLevel } from './resolution-summary.ts';

const labels = {question:'Question',answer:'Answer',revision:'Proposed revision',usedAt:'Used at'};
const fields = ['question','answer','revision'] as const;
function valid(text?:string) {
  return !!text?.trim() && !/\b(undefined|NaN|\[object Object\])/.test(text);
}

function mark(node:HTMLElement, field:keyof typeof labels) {
  node.dataset.voiceField = field;
  node.dataset.status = 'prewritten';
  node.className = 'sic-prewritten-explanation';
  const label = document.createElement('strong');
  label.className = 'sic-explanation-status';
  label.textContent = 'Prewritten explanation';
  node.append(label, ' · ');
}

export function showDialogue(row:Element, phase:'before'|'after'|'pause', dialogue?:Dialogue) {
  if (!dialogue) return;
  const block = document.createElement(dialogue.onRequest ? 'details' : 'section');
  block.dataset.innerVoice = phase;
  const heading = document.createElement(dialogue.onRequest ? 'summary' : 'strong');
  heading.textContent = (phase === 'before' ? 'Before the action' : phase === 'after' ? 'After the return' : 'No action issued')
    + (dialogue.suspended ? ' · Conclusion suspended' : ' · Inner voice');
  block.append(heading);
  for (const field of fields) {
    const text = dialogue[field];
    if (!valid(text)) continue;
    const line = document.createElement('p'), tag = document.createElement('b'), value = document.createElement('span');
    tag.textContent = labels[field];
    mark(value,field);
    value.append(text!);
    line.append(tag, ' · ', value);
    block.append(line);
  }
  if (block.childElementCount > 1) row.append(block);
}

export function showVoiceLink(row:HTMLElement, phase:'source'|'used', target:VoiceLocation | undefined,
  open:(action:number,level:number)=>void) {
  if (!target) return;
  const line = document.createElement('p'), button = document.createElement('button');
  line.dataset.innerVoice = phase;
  button.type = 'button';
  if (phase === 'used') mark(line,'usedAt');
  button.textContent = (phase === 'source' ? 'Evidence · A' : 'Used at A') + target.action;
  button.addEventListener('click', () => open(target.action,target.level));
  line.append(button);
  row.append(line);
}

export function voiceCoverage(host:HTMLElement, levels:readonly ResolutionLevel[]) {
  const actions = levels.flatMap(l => l.timeline.map(s => s.voice));
  if (!actions.some(Boolean)) return;
  const details = document.createElement('details'), title = document.createElement('summary');
  details.dataset.voiceCoverage = 'session';
  title.textContent = 'Inner voice · field coverage';
  details.append(title);
  const count = (key:keyof typeof labels, test:(v:VoiceEntry)=>boolean) => {
    const n = actions.filter(v => v && test(v)).length;
    const line = document.createElement('p');
    line.dataset.voiceCount = key;
    line.textContent = labels[key] + ' · ' + n + ' prewritten · ' + (actions.length - n) + ' absent';
    details.append(line);
  };
  for (const field of fields) count(field, v => valid(v.before?.[field]) || valid(v.after?.[field]));
  count('usedAt', v => !!v.usedAt?.length);
  const note = document.createElement('p');
  note.textContent = 'Each action counts once per field, including optional details. A proposed revision is a suggestion. A link shows which later comparison read this evidence.';
  details.append(note);
  host.after(details);
}
