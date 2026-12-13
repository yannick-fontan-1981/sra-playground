"""Follow unmodified LIFE (L1–3) or SS10 (L1–5) in the built Playground.
The worker observer only copies messages. The driver uses Run 16, never a
recording, game control or solver API. See ../iv04/browser.py for SS11/PRSM.
"""
import argparse
import functools
import http.server
import json
import os
from pathlib import Path
import sys
import threading
from time import perf_counter

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'iv04'))
from browser import MODES, ORANGE, PREFIX, QuietHandler, act, digest, fixture, state
from playwright.sync_api import sync_playwright


# Cumulative physical digest as in iv03/{life,ss10}-native.mjs, with the
# recovery tracked separately. Refresh the source frame on a reset or undo.
OBSERVE = """
(() => {
  const encode = new TextEncoder(), physical = [], tickets = new Map();
  const hash = async str => Array.from(new Uint8Array(
    await crypto.subtle.digest('SHA-256', encode.encode(str))
  ), b => b.toString(16).padStart(2,'0')).join('');
  const digest = value => hash(JSON.stringify(value));
  const starts = [], steps = [], closures = [], recoveries = [], errors = [], levels = [];
  const original = Worker.prototype.postMessage;
  let before, session, credits;
  Worker.prototype.postMessage = function (message) {
    const op = message?.operation, b = op?.observation;
    if (op?.type === 'init') {
      starts.push(op.budgets);
      session = op.sessionId;
      credits = b.levelsCompleted;
      before = digest(b.frame);
      this.addEventListener('message', ({data}) => {
        const r = data.result;
        if (!r || r.sessionId !== session) return;
        if (r.ticket) {
          const t = r.ticket, intent = r.snapshot.proposal?.steps?.[t.actionIndex]?.resolutionExplanation;
          tickets.set(t.id, {...t, why:intent?.why, check:intent?.expected});
        } else closures.push([data.sequence, r.phase, r.snapshot.cycles, r.reason]);
      });
    }
    if (op?.type === 'reset_level' || op?.type === 'undo_action') {
      const start = before;
      before = digest(b.frame);
      const end = before;
      recoveries.push((async () => ({after:op.sequence,kind:op.type,level:b.level,
        credits:b.levelsCompleted,from:await start,to:await end,frames:await digest(b.frames)}))());
    }
    if (op?.type === 'advance') {
      const t = tickets.get(op.ticketId), start = before;
      tickets.delete(op.ticketId);
      before = digest(b.frame);
      const end = before;
      if (!t || t.sessionId !== session || op.sessionId !== session) errors.push(op.sequence);
      else {
        const id = Number(t.actionRef.slice(6)), action = id === 6 ? {id,data:t.data} : {id};
        physical.push(JSON.stringify([action,b.frame,b.frames,b.level,b.levelsCompleted,b.state]));
        if (b.levelsCompleted > credits) {
          levels.push(hash(physical.join('')));
          credits = b.levelsCompleted;
        }
        steps.push((async () => ({
          n:op.sequence, revision:t.decisionRevision, index:t.actionIndex, source:t.sourceDigest,
          action, why:t.why, check:t.check, before:await start, after:await end,
          frames:await digest(b.frames), credits:b.levelsCompleted, level:b.level, state:b.state
        }))());
      }
    }
    return original.apply(this, arguments);
  };
  window.readObservedSession = async () => ({
    starts, closures, errors, recoveries:await Promise.all(recoveries),
    steps:await Promise.all(steps), levels:await Promise.all(levels), trajectory:await hash(physical.join(''))
  });
})();
"""

COLLECT = """
list => list.map(r => ({
  action:Number(r.dataset.sicResolutionAction), status:r.dataset.sicResolutionStatus,
  recovery:Array.from(r.querySelectorAll('[data-sic-resolution-recovery]'), e=>e.dataset.sicResolutionRecovery),
  fields:Array.from(r.querySelectorAll('[data-sic-explanation-field]'),
    e=>[e.dataset.sicExplanationField,e.dataset.sicExplanation,e.textContent]),
  colors:Array.from(r.querySelectorAll('[data-sic-explanation-field]'), e=>getComputedStyle(e).color),
  voice:Array.from(r.querySelectorAll('[data-voice-field]'),
    e=>[e.dataset.voiceField,e.dataset.status,e.textContent,getComputedStyle(e).color]),
  links:Array.from(r.querySelectorAll('[data-inner-voice] button'), b=>b.textContent)
}))
"""


def timeline(page, ref, mode):
    start = perf_counter()
    page.locator('#sic-summary-tab').press('Enter')
    page.locator('[data-sic-summary-pending]').wait_for(state='hidden', timeout=120000)
    pane = page.locator('[data-sic-summary-content]')
    pane.locator('select:has(option[value="full"])').select_option('full')
    elapsed = round(1000 * (perf_counter() - start))
    levels = pane.locator('select.sic-resolution-level')
    jump = pane.locator('.sic-resolution-jump')
    rows, visits = [], []

    def show(n):
        jump.locator('input').fill(str(n))
        jump.locator('button').press('Enter')
        pane.locator(f'li[data-sic-resolution-action="{n}"]').wait_for()

    for level, size in enumerate(ref['byLevel'], 1):
        levels.select_option(str(level))
        first = 1 + len(rows)
        for n in range(first, first + size, 40):
            show(n)
            rows.extend(pane.locator('li[data-sic-resolution-action]').evaluate_all(COLLECT))
        if mode == 'dialogue':
            for a, b in ref['links']:
                if first <= a < first + size:
                    show(a)
                    for n, label, target in [(a, f'Used at A{b}', b), (b, f'Evidence · A{a}', a)]:
                        row = pane.locator(f'li[data-sic-resolution-action="{n}"]')
                        row.get_by_role('button', name=label, exact=True).press('Enter')
                        assert page.evaluate('Number(document.activeElement.dataset.sicResolutionAction)') == target
                        visits.append([n, target])
    coverage = pane.locator('[data-sic-coverage-field]').evaluate_all(
        "rows => rows.map(row => Array.from(row.cells, c => c.textContent))")
    counts = pane.locator('[data-voice-count]').all_text_contents()
    return dict(rows=rows, keyboard=visits, coverage=coverage, counts=counts, openMs=elapsed)


def session(pw, url, game, mode, ref):
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),
                                 args=['--js-flags=--max-old-space-size=3072'])
    try:
        page = browser.new_page(viewport={'width': 1440, 'height': 1080})
        errors = []
        page.on('pageerror', lambda ex: errors.append(str(ex)))
        page.on('requestfailed', lambda request: print(request.url, request.failure, flush=True))
        page.add_init_script(script=OBSERVE)
        page.goto(f'{url}/?game={game}{MODES[mode]}#playground')
        page.locator('#game-canvas[aria-busy="false"]').wait_for(timeout=130000)
        page.locator('#agent-tab').click()
        page.wait_for_function("!document.querySelector('#agent-batch').disabled")
        page.wait_for_timeout(900)
        assert page.locator('#game-select').input_value() == game
        assert page.locator('#agent-planning').input_value() == 'sic'
        assert state(page)['actions'] == 0 and 'level=1' in page.url
        assert page.locator('#sic-panel').is_visible() == (mode != 'closed')
        if mode != 'closed':
            page.locator('#sic-objectives-tab').click()
        run = dict(game=game, mode=mode, chromium=browser.version, batches=[], errors=errors)
        s = state(page)
        while s['credits'] < ref['credits'] and s['actions'] < ref['actions']:
            elapsed = act(page, 'batch', s['actions'])
            s = state(page)
            run['batches'].append(dict(**s, ms=elapsed))
            print(game, mode, s, elapsed, flush=True)
            if s['status'] != 'paused':
                break
        run['observed'] = page.evaluate('readObservedSession()')
        if mode != 'closed' and s['credits'] == ref['credits']:
            run.update(timeline(page, ref, mode))
        return run
    finally:
        browser.close()


def check(run, ref, projection):
    game, mode, obs = run['game'], run['mode'], run['observed']
    steps = obs['steps']
    final = run['batches'][-1]
    assert not run['errors'] and not obs['errors'] and len(obs['starts']) == 1, run['errors']
    assert final['status'] in ('paused', 'stopped') and final['credits'] == ref['credits'], final
    assert [t['n'] for t in steps] == list(range(1, ref['actions'] + 1))
    assert len({t['source'] for t in steps}) == 1
    assert len(obs['recoveries']) == ref.get('resets', 0)
    assert obs['trajectory'] == ref['trajectory'], (game, obs['trajectory'], ref['trajectory'])
    splits = [step['n'] for i, step in enumerate(steps) if step["credits"] > (steps[i-1]['credits'] if i else 0)]
    assert [n - prev for prev, n in zip([0] + splits, splits)] == ref['byLevel']
    if game == 'LIFE':
        assert obs['levels'] == [level['hash'] for level in ref['series']]
    else:
        reset = obs['recoveries'][0]
        assert (reset['kind'], reset['level'], reset['after']) == ('reset_level', 4, 254)
        assert reset['from'] == steps[253]['after']
        assert reset['to'] == steps[254]['before'] == steps[249]['before']
    report = dict(game=game, mode=mode, chromium=run['chromium'], budget=obs['starts'][0],
                  source=steps[0]['source'], trajectory=obs['trajectory'], observations=digest(obs),
                  actions=final['actions'], credits=final['credits'], prefixes=final['closed'],
                  starts=sum(t['index'] == 0 for t in steps), recoveries=obs['recoveries'],
                  levels=splits, closures=digest(obs['closures']), errors=run['errors'],
                  executionMs=sum(s['ms'] for s in run['batches']))
    if mode == 'closed':
        return report
    rows = run['rows']
    assert [r['action'] for r in rows] == list(range(1, len(steps)+1))
    for row in rows:
        for (key, status, wording), color in zip(row['fields'], row['colors'], strict=True):
            if status == 'prewritten':
                assert wording.startswith(PREFIX) and color == ORANGE, row
        for key, status, wording, color in row['voice']:
            assert key in ('question', 'answer', 'revision', 'usedAt')
            assert status == 'prewritten' and wording.startswith(PREFIX) and color == ORANGE, row
        if mode == 'plain':
            assert not row['voice'] and not row['links'], row
    recovery = [e for row in rows for e in row['recovery']]
    if game == 'SS10':
        report['T254'] = dict(status=rows[253].get('status'), voice=rows[253]['voice'], recovery=recovery)
        assert recovery == ['reset:254:1'] and rows[253].get('status') == 'contradicted', report
    report.update(coverage=run['coverage'], counts=run['counts'], keyboard=run['keyboard'],
                  openMs=run['openMs'], fields=digest([r['fields'] for r in rows]))
    if mode == 'dialogue':
        report['voice'] = digest([r['voice'] for r in rows])
        assert run['counts'] == projection['counts'] and run['keyboard'] == projection['keyboard'], report
        assert report['voice'] == projection['voice'], report
    else:
        assert not run['counts'] and not run['keyboard']
    assert run['coverage'] == projection['coverage'], report
    report['sameFieldsAsIsolatedProjection'] = report['fields'] == projection['fields']
    return report


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('app', type=Path)
    parser.add_argument('out', type=Path)
    parser.add_argument('--game', required=True, choices=['LIFE', 'SS10'])
    parser.add_argument('--mode', choices=MODES)
    args = parser.parse_args()
    assert (args.app / 'index.html').is_file()
    args.out.mkdir(exist_ok=True, parents=True)
    name = 'iv04/' + args.game.lower()
    ref, projection = fixture(name), fixture(name + '-projection')
    reports = []
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0),
            functools.partial(QuietHandler, directory=str(args.app))) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        for mode in [args.mode] if args.mode else MODES:
            run = session(pw, f'http://127.0.0.1:{server.server_port}', args.game, mode, ref)
            path = args.out / f'{args.game}-{mode}.json'
            path.write_text(json.dumps(run, ensure_ascii=False, indent=1) + '\n')
            report = check(run, ref, projection)
            print('IV05-browser', json.dumps(report, ensure_ascii=False), flush=True)
            reports.append(report)
        server.shutdown()
    assert len({r['observations'] for r in reports}) == 1
    assert len({r['fields'] for r in reports if 'fields' in r}) <= 1
    (args.out / 'browser.json').write_text(json.dumps(reports, ensure_ascii=False, indent=1) + '\n')


if __name__ == '__main__':
    main()
