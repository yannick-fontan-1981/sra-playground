// A chat turn can only project the current observation, or an explicitly unlocked return.
import assert from 'node:assert/strict';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { digest, source, receipt } from './episode.mjs';
import { reviewPrefix, projection, collectionQuestion, legendReview, gateQuestion, trackActor, passageQuestion } from './geometry.mjs';
import { consolidate, compareTransfer } from './consolidation.mjs';
import { accessReview } from '../../src/gsa/mode-gates.mjs';

export function openDialogue(root, journal, oracles = process.env.HID_ORACLES) {
  const index = JSON.parse(readFileSync(join(root, 'verified.json')));
  assert.equal(index.source, source);
  assert.equal(index.receipt, receipt);
  const audit = JSON.parse(readFileSync('docs/hid/parity.json'));
  const ids = Object.keys(index.projections);
  const paths = new Map();
  for (const g of audit.games) {
    const path = g.levels.flatMap(l => Array.from({length:l.steps}, (_,i) => [g.code,l.level,i+1].join('/')));
    assert.deepEqual(ids.filter(id => id.startsWith(g.code + '/')), path);
    paths.set(g.code, path);
  }
  for (const test of audit.cases) {
    assert.equal(index.projections[test.id].before, test.projection);
    assert.equal(index.projections[test.id].after, test.returnProjection);
  }
  const events = existsSync(journal) ? readFileSync(journal,'utf8').trim().split('\n').filter(Boolean).map(JSON.parse) : [];
  const exposed = new Set(), read = new Set(), seen = new Set(), revealed = new Set();
  const pathOf = id => paths.get(id.split('/')[0]);
  function apply(e) {
    assert(e.source === source && e.before === index.projections[e.id].before);
    if (e.type === 'show' || e.type==='retrospect') {
      const path = pathOf(e.id);
      for (const prior of path.slice(0, path.indexOf(e.id))) exposed.add(prior);
      seen.add(e.id);
      if (!e.free) read.add(e.id);
    }
    if (e.type === 'reveal' || e.type==='retrospect') {
      exposed.add(e.id);
      revealed.add(e.id);
    }
  }
  events.forEach(apply);
  function record(id, type, fields = {}) {
    const e = { schema: 'HID-02/1', seq: events.length + 1, at: new Date().toISOString(),
      source, receipt, id, before: index.projections[id].before, type,
      priorExposure: exposed.has(id), priorReading: read.has(id), ...fields };
    appendFileSync(journal, JSON.stringify(e) + '\n', { flush:true });
    events.push(e);
    apply(e);
    return e.seq;
  }
  const cache=new Map();
  function packet(id, side) {
    const [code] = id.split('/');
    const offset = pathOf(id).indexOf(id);
    const key=code+'/'+side;
    if (!cache.has(key)) cache.set(key,gunzipSync(readFileSync(join(root,code,side+'.jsonl.gz'))).toString().split('\n'));
    const line = cache.get(key)[offset];
    assert.equal(digest(line),index.projections[id][side], 'Projection altérée');
    const data = JSON.parse(line);
    assert.equal(data.id,id);
    return data;
  }
  function recap(last) {
    const prefix=last.slice(0,last.lastIndexOf('/')+1);
    const boards=pathOf(last).filter(id=>id.startsWith(prefix)).map(id=>packet(id,'before'));
    return consolidate(boards,packet(last,'after'));
  }
  async function branchView(id,moves,agreement) {
    const {replayBranch}=await import('./branch.mjs');
    const opening=packet(id,'before');
    const {levelOpening,trace,...view}=await replayBranch(opening,pathOf(id).indexOf(id),moves);
    const previous=events.findLast(e=>e.type==='retrospect' && e.nextLevel===opening.level &&
      e.id.startsWith(opening.code+'/'+(opening.level-1)+'/'));
    if (previous && view.before.level!==opening.level) {
      const hypothesis=passageQuestion(levelOpening,recap(previous.id).transfer,trace);
      if (hypothesis?.kind==='limited') view.hidLimited=hypothesis;
      else if (hypothesis) {
        const {limited,...passage}=hypothesis;
        view.hidPassage=passage;
        view.hidLimited=limited;
      }
    }
    if (previous && opening.step===1 && view.after.level===opening.level) {
      const summary=recap(previous.id);
      const scene=gateQuestion(opening.frame,compareTransfer(summary,opening));
      const collection=collectionQuestion(opening,packet(previous.id,'before'),summary.transfer);
      const prior=events.findLast(e=>e.id===id && e.type==='branchStep' &&
        e.moves.length===moves.length-1 && e.moves.at(-1).expected===moves.at(-2)?.expected);
      if (scene && collection) {
        const locate=trackActor(opening.frame,scene.anchor);
        const visit=view.priorVisit;
        const priorPosition=visit && locate?.(visit.frame);
        const verified=priorPosition && String(priorPosition)===String(moves.at(-1).click);
        view.hidAccess=accessReview(scene,collection,opening.frame,
          view.before.frame,view.after.frame,moves.at(-2)?.click??scene.anchor,moves.at(-1).click,prior?.forecasts,
          verified?visit:undefined);
      }
    }
    if (agreement) {
      moves.at(-1).expected=view.frameDigest;
      record(id,'branchStep',{agreement,moves,level:view.after.level,state:view.after.state,
        credits:view.after.levelsCompleted,forecasts:view.hidAccess?.forecasts});
    }
    return {...view,agreement};
  }
  return function turn(input) {
    const {op, text, link, zones = []} = input;
    const current = events.at(-1)?.id;
    let id = current;
    if (op === 'show') id = input.id;
    if (op === 'next' || op === 'previous') {
      assert(current);
      const path = pathOf(current);
      id = path[path.indexOf(current) + (op === 'next' ? 1 : -1)];
    }
    assert(ids.includes(id),'Décision absente ou hors parcours');
    const branch=events.findLast(e=>e.id===id && e.type==='branchStep');
    if (op==='resume' && branch) return branchView(id,branch.moves);
    if (op==='advance') {
      assert(id===input.id);
      assert(!branch || branch.state==='NOT_FINISHED','Bifurcation terminée');
      const agreement=events.find(e=>['agree','autoAgree'].includes(e.type) && e.id===id && e.seq===input.agreement);
      assert(agreement,'Validation absente');
      const accepted=events.find(e=>e.seq===agreement.parent);
      assert(accepted.type==='proposal' && accepted.seq>(branch?.seq??0) &&
        accepted===events.findLast(e=>e.id===id && e.type==='proposal'),'Proposition périmée');
      if (input.click) assert(!accepted.click && accepted.text.includes('('+input.click.join()+')'),
        'Le clic doit correspondre à la proposition validée');
      const click=accepted.click??input.click;
      const opening=packet(id,'before');
      if (branch || input.prefix || (click && opening.command!=='ACTION6:'+click.join())) {
        assert(click,'Préciser le clic proposé pour la bifurcation');
        assert(!input.prefix || (!branch && input.prefix.every(m=>m.expected && accepted.text.includes(m.expected))));
        return branchView(id,[...(branch?.moves??input.prefix??[]),{click}],agreement.seq);
      }
      const result=turn({op:'reveal',id});
      const path=pathOf(id);
      const next=path.indexOf(id)<path.length-1 ? turn({op:'next'}) : undefined;
      return {...result,agreement:agreement.seq,next};
    }
    // Consulting a solution is a separate, explicit teaching event. Even later
    // decisions in the same game cannot be labelled independent of that source.
    const game = id.split('/')[0];
    const consulted = events.filter(e=>e.type==='oracle' && e.id.split('/')[0]===game);
    const assisted = consulted.length > 0;
    if (op === 'oracle') {
      assert(input.id === current && read.has(id), 'Lecture guidée requise');
      assert(input.alreadyConsulted === true || events.some(e=>e.id===id && e.type==='proposal'),
        'Consigner la proposition de Codex avant la consultation');
      const file = game + '_description_raisonnement.md';
      const path = oracles && join(oracles,game,file);
      if (!path || !existsSync(path)) return {id,file,available:false};
      const data = readFileSync(path);
      const lines = data.toString('utf8').split(/\r?\n/);
      const {first,last} = input;
      assert(Number.isInteger(first) && Number.isInteger(last) && first>=1 &&
        first<=last && last<=lines.length && last-first<20, 'Extrait de 1 à 20 lignes attendu');
      const ref = {file,sha256:digest(data),first,last};
      const seq = record(id,op,{author:'Oracle',...ref,alreadyConsulted:input.alreadyConsulted===true});
      return {id,seq,...ref,available:true,excerpt:lines.slice(first-1,last).join('\n')};
    }
    if (['note','codex','proposal','skip','correct','agree','autoAgree','unsure','nothing'].includes(op)) {
      assert(input.id === current, 'Vérifier la décision avant d’annoter');
      assert(typeof text === 'string' && text.trim().length);
      assert(!link || seen.has(link), 'Instant non consulté');
      assert(Array.isArray(zones));
      for (const z of zones) {
        assert([id,link].includes(z.id) && seen.has(z.id));
        assert(['before','after'].includes(z.side) && (z.side === 'before' || revealed.has(z.id)));
        assert(Array.isArray(z.box) && z.box.length === 4 && z.box.every(n=>Number.isInteger(n) && n>=0 && n<64));
        assert(z.box[0]<=z.box[2] && z.box[1]<=z.box[3]);
      }
      const automatic=op==='autoAgree';
      const parent = input.parent ?? (op==='agree' || automatic ?
        events.findLast(e=>e.id===id && e.type==='proposal')?.seq : undefined);
      if (['correct','agree'].includes(op) || parent !== undefined)
        assert(events.some(e=>e.id===id && e.seq===parent && typeof e.text==='string'));
      const proposal = op === 'proposal';
      const extra = {};
      if (op==='agree' || automatic) {
        const accepted = events.find(e=>e.seq===parent);
        assert(accepted?.author==='Codex' && ['proposal','codex'].includes(accepted.type),
          'La validation doit viser une proposition ou une reformulation');
        if (automatic) {
          const mandate=events.findLast(e=>e.type==='agree' && e.id===id);
          const inScope=mandate?.untilWin
            ? branch && branch.seq>=mandate.fromBranch && accepted.seq>mandate.seq
            : mandate?.untilLevel && branch?.seq>mandate.seq && branch.level===mandate.untilLevel-1;
          assert(inScope && mandate.seq===input.request && branch.state==='NOT_FINISHED',
            'Autorisation automatique absente ou terminée');
          assert(accepted.type==='proposal' && accepted.click && input.advance!==false);
          extra.request=mandate.seq;
        } else if (input.autoUntilWin===true) {
          assert(!input.autoUntilNextLevel && branch?.state==='NOT_FINISHED' &&
            accepted.type==='proposal' && accepted.click && accepted.seq>branch.seq &&
            accepted===events.findLast(e=>e.id===id && e.type==='proposal'),'Mandat invalide');
          extra.untilWin=true;
          extra.fromBranch=branch.seq;
        } else if (input.autoUntilNextLevel===true) {
          assert(branch && accepted.type==='proposal' && accepted.click);
          extra.untilLevel=(branch.level??packet(id,'before').level)+1;
        }
        if (input.advance!==false && accepted.type==='proposal') {
          assert(accepted.seq>(branch?.seq??0) && accepted===events.findLast(e=>e.id===id && e.type==='proposal'),
            'Proposition périmée');
        }
        extra.advance=input.advance!==false && accepted.type==='proposal';
        const sources = ['codex'];
        if (accepted.contribution && accepted.oracleContext?.length) sources.push('oracle');
        const scope = input.scope ?? sources;
        assert(Array.isArray(scope) && scope.length && scope.every(s=>sources.includes(s)));
        extra.adoption = {scope, targets:['worldModel','reasoningPrinciples'],
          oracleRefs:scope.includes('oracle') ? accepted.oracleContext : [],
          pilot:false};
      }
      if (proposal) {
        assert(read.has(id), 'Lecture guidée requise');
        if (branch || input.click!==undefined) {
          assert(Array.isArray(input.click) && input.click.length===2 &&
            input.click.every(v=>Number.isInteger(v) && v>=0 && v<64),'Clic de la proposition requis');
          extra.click=input.click;
        }
        for (const key of ['prediction','rival','test']) {
          assert(typeof input[key]==='string' && input[key].trim(),key);
          extra[key] = input[key];
        }
        if (assisted) assert(typeof input.contribution==='string' && input.contribution.trim(),
          'Préciser l’apport ou la limite de l’oracle');
        extra.contribution = input.contribution;
      }
      const seq = record(id, op, { author:op==='codex'||proposal||automatic?'Codex':'Yannick', text, link, zones,
        parent, timing:exposed.has(id)?'retrospective':'prospective',
        oracleContext:consulted.map(e=>e.seq), ...extra });
      if (extra.advance)
        return turn({op:'advance',id,agreement:seq});
      return {id,seq,exposed:exposed.has(id)};
    }
    if (op === 'history') return events.filter(e=>e.id===id && (e.text || e.type==='oracle' || e.type==='branchStep'));
    // Explicit request to review the end of this level only. No synthetic replies
    // for skipped steps. The next level's board is never returned here.
    if (op==='retrospect') {
      assert(input.id===current && input.exposeLevelEnd===true);
      const request=events.find(e=>e.id===id && e.seq===input.request && e.author==='Yannick');
      assert(request,'Demande humaine de bilan requise');
      const path=pathOf(id);
      const last=path.findLast(k=>k.startsWith(id.split('/').slice(0,2).join('/')+'/'));
      const before=packet(last,'before'), after=packet(last,'after');
      const previous=path.indexOf(last);
      const baseline=previous ? packet(path[previous-1],'after').levelsCompleted : 0;
      assert(after.levelsCompleted===baseline+1 && after.outcome==='credit','Crédit absent');
      const frames=after.frames ?? [];
      const stable=JSON.stringify(after.frame);
      const end=after.level!==before.level ?
        frames.findLastIndex(f=>JSON.stringify(f)!==stable) : -1;
      const witness=after.level===before.level ? after.frame : frames[end];
      const plan=projection(before.frame,before.step);
      const target=plan?.goal;
      const summary={request:request.seq,after:index.projections[last].after,
        command:before.command,outcome:after.outcome,target,
        clickedTarget:target ? before.command==='ACTION6:'+target.join(',') : null,
        simulatedCost:plan?.route.path?.length,
        witnessDigest:witness && digest(JSON.stringify(witness)),
        credits:[baseline,after.levelsCompleted],nextLevel:after.level,state:after.state,
        images:frames.length,distinctImage:end<0?null:end+1};
      record(last,op,summary);
      return {id:last,before,summary,consolidation:recap(last),
        terminal:witness && {frame:witness,palette:before.palette}};
    }
    const before = packet(id,'before');
    if (op === 'reveal' || op === 'frame') {
      assert(input.id === current);
      if (op === 'reveal') assert(events.some(e=>e.id===id && e.author==='Yannick'),
        'Attendre la réponse ou enregistrer la demande explicite de passer');
      else assert(revealed.has(id), 'Retour masqué');
      const {frames, ...after} = packet(id,'after');
      if (op === 'frame') {
        const i = input.frame;
        assert(Number.isInteger(i) && i>=1 && i<=frames.length);
        record(id,op,{frame:i});
        return {id, frame:frames[i-1], palette:after.palette, instant:i};
      }
      record(id,op,{after:index.projections[id].after});
      return {id, before, after, frameCount:frames?.length ?? 0};
    }
    assert(['show','next','previous','resume','read'].includes(op));
    const free = op === 'resume' ? !read.has(id) : op !== 'read' && input.free === true;
    const priorReading = read.has(id);
    record(id,'show',{free});
    const {frame,palette,code,level,step} = before;
    const prior=!free && before.visit && index.visitPriors?.[id];
    const previous=!free && step===1 && events.findLast(e=>e.type==='retrospect' &&
      e.nextLevel===level && e.id.startsWith(code+'/'+(level-1)+'/'));
    const consolidation=previous && recap(previous.id);
    const transfer=consolidation && compareTransfer(consolidation,before,prior);
    const gates=transfer && gateQuestion(frame,transfer);
    const collection=!free && step===1 && collectionQuestion(before,previous && packet(previous.id,'before'),consolidation?.transfer);
    let legend;
    const opening=[code,level,1].join('/');
    if (!free && step>1 && seen.has(opening)) {
      const window=[before];
      for(let n=step-1;n>0 && window.length<3;n--) {
        const priorId=[code,level,n].join('/');
        if (!seen.has(priorId)) break;
        window.unshift(packet(priorId,'before'));
        legend=legendReview(packet(opening,'before'),window);
        if (legend) break;
      }
    }
    // Only the contiguous, already revealed prefix within this level. Rewinding
    // cannot use later events, even if they were already seen in the session.
    const prefix=[before];
    if (!free) for (let n=step-1;n>=1;n--) {
      const prior=[code,level,n].join('/');
      if (!revealed.has(prior)) break;
      prefix.unshift(packet(prior,'before'));
    }
    return {id,exposed:exposed.has(id),priorReading,free,
      ...(prior ? {pilotVisit:prior} : {}),
      ...(collection ? {hidCollection:collection} : {}),
      ...(legend ? {hidLegend:legend} : {}),
      ...(consolidation ? {consolidation,transfer} : {}),
      ...(gates ? {hidGates:gates} : {}),
      ...(!free && prefix.length>1 ? {hidReview:reviewPrefix(prefix)} : {}),
      before:free ? {id,code,level,step,frame,palette} : before};
  };
}
