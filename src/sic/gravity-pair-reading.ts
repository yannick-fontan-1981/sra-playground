import type { NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import type { CoupledClarityFacts } from './choice-coupled-clarity.ts';
import type { CapturedChoiceRationale as Choice } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { isolatedReading } from './isolated-readings.ts';
import { publicActionLabels } from './public-command-label.ts';
import { action, count, noun, sentences, site, type Clause } from './reasoning-english.ts';

type Boards = {before:Rows; after:Rows; frames?:readonly Rows[]};
type Palette = readonly string[];
const same = (a:unknown,b:unknown) => JSON.stringify(a)===JSON.stringify(b);
const xy = ([x,y]:Point) => `(${x+1}, ${y+1})`;

// Reuse the native comparison and evidence checks from the two-square reader.
// For consecutive negative probes the meeting remains a question.
function probes(c:Choice, field:'reason'|'expectation', palette:Palette) {
  if (c.criterion!=='coupled_clarity.measure_direction' || !isolatedReading(c,field,palette)) return;
  const f=c.facts as unknown as CoupledClarityFacts;
  if (!Array.isArray(f.previous) || !Array.isArray(f.samples) || f.samples.length<2 || !f.untested) return;
  const [a,b]=f.sites.pieces, size=f.previous[0]![2]-a[1]+1;
  if (!f.retained) return;
  const command=publicActionLabels[f.input]!;
  if (field==='expectation')
    return `Track the top left corners of the two ${size}×${size} squares at pixels ${xy(a)} and ${xy(b)}. Does ${command} move either corner or change the gap between them?`;
  const tested=f.samples.map(s=>publicActionLabels[s.input]!);
  const list=tested.slice(0,-1).join(', ')+' and '+tested.at(-1);
  const next=f.untested.length===1 ? `${command} is the last untested direction.` : `${command} comes next in the test order.`;
  return `Both squares stayed put after ${list}. ${next} SIC is checking whether a direction can bring them closer together.`;
}

export function pairReading(c:Choice, field:'reason'|'expectation', palette:Palette=[]):string|undefined {
  return probes(c,field,palette);
}

export function pairReturn(c:Choice, r:DirectionalReturn, b:Boards):Clause|undefined { return; }
export function pairResultText(c:Choice,clause:Clause,palette:Palette=[]):string|undefined { return; }
