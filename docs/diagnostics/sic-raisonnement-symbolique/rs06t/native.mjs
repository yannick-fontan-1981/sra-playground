import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import '../rs05o/native.mjs';

// Counterfactuals see the same fields, untried commands, projected prefix
// and protection policy. They never send a second action to the game.
const audit = globalThis.experimentAudit;
const corrections = [];
const progress = new Map();
globalThis.noteProgress = (ref, held) => progress.set(ref, held);
globalThis.experimentAudit = () => ({ ...audit(), corrections });
globalThis.auditCorrection = (before, proposal, index, command) => {
  const d = proposal.comparisons[index];
  assert.deepEqual(d.full, command.data);
  corrections.push({
    ...d,
    source: before.observation_ref,
    projected: index,
    masked: index ? progress.get(before.observation_ref) : null,
    level: before.levels_completed + 1,
  });
};
registerHooks({
  load(url, context, nextLoad) {
    const mod = nextLoad(url, context);
    if (!url.endsWith('/src/sic/field-repair.ts')) return mod;
    let source = String(mod.source).replaceAll('\r', '');
    function add(at, to) {
      assert.equal(source.split(at).length, 2, at);
      source = source.replace(at, () => to);
    }
    add("without?: 'C03' | 'C27') {", "without?: 'C03' | 'C27', log?: any[]) {");
    add(
      'const undominated = correctionModels(models, without);',
      `const undominated = correctionModels(models, without);
   log?.push({axes:opened.map(q=>q.axis),reflections:undominated.filter(m=>m.axes.length).length,
    mixed:models.filter(m=>m.preserve).length,models:models.length,kept:undominated.length});`,
    );
    add(
      'const candidates = repairs(fields, policy, ref);',
      `const comparisons:any[]=[];
 const compare=(scene:any[],prefix:any[])=>{
   const log:any[]=[];
   const select=(without?:'C03'|'C27')=>{
     const list=repairs(scene,policy,ref,without,without?undefined:log);
     const option=list.find(m=>!attempted.includes(trialKey(m))&&findCommand(m));
     if(!option)return null;
     if(prefix.length&&(option.before!==prefix[0].before||!option.sources.length||
       prefix.some(p=>p.point.join(',')===option.point.join(',')||option.sources.some(s=>s.point.join(',')===p.point.join(',')))))return null;
     return findCommand(option)?.data??null;
   };
   return {full:select(),noMirror:select('C03'),noMinimum:select('C27'),log};
 };
 const candidates = repairs(fields, policy, ref);`,
    );
    add(
      'const route = [repair], actions',
      'comparisons.push(compare(fields,[])); const route = [repair], actions',
    );
    add('route.push(next);', 'comparisons.push(compare([projected],route));route.push(next);');
    add('kind: fieldRepairId, repair, actions,', 'kind: fieldRepairId, repair, actions, comparisons,');
    add(
      'const repair = proposal.route?.[index] ?? proposal.repair;\n      const { point, before: value, expected }',
      'globalThis.auditCorrection(before,proposal,index,_command); const repair = proposal.route?.[index] ?? proposal.repair;\n      const { point, before: value, expected }',
    );
    add(
      "return { admitted, reason: admitted ? 'current_repair_target_bound'",
      `if(admitted&&index)globalThis.noteProgress(observation.observation_ref,retainedProgress(observation.observation_ref,proposal.sicLocalDecision.need.id,
      proposal.route.slice(0,index).map((done,k)=>({key:done.point.join(','),met:k?hasValue(packet.frame_rows,done.point,done.size,done.expected):null})),
      {key:cell.point.join(','),met:false}));
      return { admitted, reason: admitted ? 'current_repair_target_bound'`,
    );
    return { ...mod, source };
  },
});
