import { anticipateUse, type Link } from './inner-voice-prerequisite.ts';
type SettingFact = { scope: string; ref: string; value: string };
export type SettingChange = {
  scope: string;
  start: string;
  writer: string;
  reader: string;
  current: SettingFact;
  produced: SettingFact;
  required: SettingFact;
};

// Two operations share an exclusive setting. The reader uses its value
// without writing it. Nothing is inferred about other independent effects.
export function orderSettingChange(q: SettingChange, links: readonly Link[], withdraw?: string) {
  const { scope, start, writer, reader, current, required, produced } = q;
  if (!scope || !start || start === withdraw || !writer || !reader || writer === reader) return;
  const facts = [current, required, produced];
  if (facts.some((f) => f.scope !== scope || !f.value || !f.ref || f.ref === withdraw)) return;
  const ready = current.value === required.value;
  if (ready === (produced.value === required.value)) return;
  const sources = [...new Set([start, ...facts.map((f) => f.ref)])];
  if (!ready) {
    const promise = anticipateUse(
      { scope, start, condition: required.value, producer: writer, consumer: reader },
      links,
      withdraw,
    );
    if (!promise?.priorMissing || !facts.every((f) => promise.sources.includes(f.ref))) return;
    return { order: [writer, reader], reason: 'enable', links: promise.links, sources };
  }
  const match = links
    .filter(
      (l) =>
        l.id === 'C25' &&
        l.contexte === scope &&
        l.roles.C === required.value &&
        l.roles.P === 'ready/' + reader &&
        l.attendu[0] === 'désactivation' &&
        l.attendu[1] === 'ready/' + reader,
    )
    .flatMap((l) => l.sources)
    .find(
      (refs) =>
        refs.length === 4 &&
        facts.every((f) => refs.includes(f.ref)) &&
        refs.every((r) => r && r !== withdraw),
    );
  if (!match) return;
  return {
    order: [reader, writer],
    reason: 'preserve',
    links: ['C25'],
    sources: [...new Set([...sources, ...match])],
  };
}
