"""Check real local Playground sessions. See browser.md for the validation protocol."""
import argparse
from collections import Counter
import functools
import hashlib
import http.server
import json
import os
from pathlib import Path
import threading
from time import perf_counter

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
MODES = {'dialogue': '', 'plain': '&innerVoice=off', 'closed': '&sicDisplay=off'}
BATCHES = {'SS11': [16, 17, 33, 34, 35, 51, 52, 53, 69, *range(70, 81)], 'PRSM': [4, 8, 12, 16, 23, 29]}
PREFIX = 'Prewritten explanation · '
ORANGE = 'rgb(232, 149, 56)'


def digest(value):
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, separators=(',', ':')).encode()).hexdigest()


def fixture(name):
    return json.loads((HERE.parent / (name + '.json')).read_text())


# Read the public client / solver worker exchange, including when SIC display is off.
# Never send a command, change a packet, access the solver or provide a plan.
OBSERVE = """
(() => {
  const encode = new TextEncoder();
  async function hash(value) {
    const bytes = await crypto.subtle.digest('SHA-256', encode.encode(JSON.stringify(value)));
    return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2,'0')).join('');
  }
  const tickets = new Map(), steps = [], starts = [], closures = [], errors = [];
  const original = Worker.prototype.postMessage;
  let before, session;
  Worker.prototype.postMessage = function (message) {
    const op = message?.operation;
    if (op?.type === 'init') {
      starts.push(op.budgets);
      session = op.sessionId;
      before = hash(op.observation.frame);
      this.addEventListener('message', ({data}) => {
        const r = data.result;
        if (!r || r.sessionId !== session) return;
        if (r.ticket) {
          const intent = r.snapshot.proposal?.steps?.[r.ticket.actionIndex]?.resolutionExplanation;
          tickets.set(r.ticket.id, {...r.ticket, why:intent?.why, check:intent?.expected});
        }
        else closures.push([data.sequence, r.phase, r.snapshot.cycles, r.reason]);
      });
    }
    if (op?.type === 'advance') {
      const t = tickets.get(op.ticketId), b = op.observation, start = before;
      tickets.delete(op.ticketId);
      before = hash(b.frame);
      if (!t || t.sessionId !== session || op.sessionId !== session) errors.push(op.sequence);
      else {
        const id = Number(t.actionRef.slice(6)), action = id === 6 ? {id,data:t.data} : {id};
        steps.push((async () => ({
          n: op.sequence, revision:t.decisionRevision, index:t.actionIndex, source:t.sourceDigest, action, why:t.why, check:t.check,
          before:await start, after:await hash(b.frame), frames:await hash(b.frames),
          credits:b.levelsCompleted, state:b.state,
          transition:await hash([await start,action,b.frame,b.frames,b.state,b.levelsCompleted])
        }))());
      }
    }
    return original.apply(this, arguments);
  };
  window.readObservedSession = async () => ({starts, closures, errors, steps:await Promise.all(steps)});
})();
"""

# Same ordinary DOM columns as relever-ss11.py, plus the new independent fields.
COLLECT = """
list => list.map(r => ({
  n:Number(r.dataset.sicResolutionAction), title:r.querySelector(':scope > strong').textContent,
  plan:Array.from(r.querySelectorAll(':scope > p')).find(p => p.firstElementChild?.textContent === 'Plan')?.textContent,
  fields:Array.from(r.querySelectorAll('[data-sic-explanation-field]'), f => [
    f.dataset.sicExplanationField, f.dataset.sicExplanation, f.textContent]),
  engine:Array.from(r.querySelectorAll('details p')).find(c => c.textContent.startsWith('Engine check'))?.textContent,
  voice:Array.from(r.querySelectorAll('[data-voice-field]'), f => [
    f.closest('[data-inner-voice]').dataset.innerVoice, f.dataset.voiceField, f.dataset.status, f.textContent]),
  colors:Array.from(r.querySelectorAll('[data-sic-explanation-field],[data-voice-field]'), f => getComputedStyle(f).color),
  links:Array.from(r.querySelectorAll('[data-inner-voice] button'), b => b.textContent),
  order:Array.from(r.querySelectorAll('[data-inner-voice],[data-sic-explanation-field]'),
    f => f.dataset.innerVoice || f.dataset.sicExplanationField)
}))
"""


def state(page):
    return page.evaluate("""() => {
      const num = id => Number(document.querySelector('#agent-'+id+'-count').textContent);
      const msg = document.querySelector('#agent-message');
      return {actions:num('action'), credits:num('level'), closed:num('prefix'),
        status:msg.dataset.status, message:msg.textContent.trim()};
    }""")


def act(page, button, prior):
    start = perf_counter()
    page.locator('#agent-' + button).click()
    page.wait_for_function("""([prior, button]) => {
        const status = document.querySelector('#agent-message').dataset.status;
        return status === 'error' || (['paused','stopped'].includes(status) &&
          (status === 'stopped' || !document.querySelector('#agent-batch').disabled)
          && (button === 'prepare' ? document.querySelector('#agent-prepare').disabled
              : Number(document.querySelector('#agent-action-count').textContent) > prior));
      }""", arg=[prior, button], timeout=300000, polling=100)
    return round(1000 * (perf_counter() - start))


def timeline(page, game, mode, out):
    start = perf_counter()
    page.locator('#sic-summary-tab').press('Enter')
    page.locator('[data-sic-summary-pending]').wait_for(state='hidden', timeout=60000)
    pane = page.locator('[data-sic-summary-content]')
    pane.locator('select:has(option[value="full"])').select_option('full')
    levels = pane.locator('select.sic-resolution-level')
    items = pane.locator('li[data-sic-resolution-action]')
    rows, visits = [], []
    durations = {'openMs': round(1000 * (perf_counter() - start))}

    def navigate(n, label, target):
        source = pane.locator(f'li[data-sic-resolution-action="{n}"]')
        button = source.get_by_role('button', name=label, exact=True)
        button.press('Enter')
        page.wait_for_function("n => Number(document.activeElement.dataset.sicResolutionAction) === n", arg=target)
        visits.append([n, label, target])

    for level in range(1, 7 if game == 'PRSM' else 2):
        if game == 'PRSM':
            levels.select_option(str(level))
        rows.extend(items.evaluate_all(COLLECT))
        if game == 'SS11':
            if mode == 'dialogue':
                navigate(17, 'Used at A18', 18)
                navigate(18, 'Evidence · A17', 17)
            jump = pane.locator('.sic-resolution-jump')
            jump.locator('input').fill('41')
            jump.locator('button').press('Enter')
            pane.locator('li[data-sic-resolution-action="41"]').wait_for()
            rows.extend(items.evaluate_all(COLLECT))
            if mode == 'dialogue':
                assert 'Used at A62' not in rows[60]['links']
                pane.locator('li[data-sic-resolution-action="54"]').screenshot(path=out/'SS11-A54.png')
        if mode == 'dialogue' and game == 'PRSM' and level in (1, 2):
            details = pane.locator(f'li[data-sic-resolution-action="{2 if level == 1 else 6}"] details[data-inner-voice="before"]')
            details.locator('summary').press('Enter')
            details.locator('[data-voice-field="answer"]').wait_for()
            details.locator('summary').press('Enter')
            assert not details.locator('[data-voice-field="answer"]').is_visible()
    coverage = pane.locator('[data-sic-coverage-field]').evaluate_all(
        "rows => rows.map(row => Array.from(row.cells, c => c.textContent))")
    voice_counts = pane.locator('[data-voice-count]').evaluate_all(
        "rows => Object.fromEntries(rows.map(row => [row.dataset.voiceCount,row.textContent]))")
    return dict(rows=rows, links=visits, coverage=coverage, voiceCoverage=voice_counts, **durations)


def session(pw, url, game, mode, out):
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),
                                 args=['--js-flags=--max-old-space-size=640'])
    try:
        page = browser.new_page(viewport={'width': 1440, 'height': 1080})
        page.set_default_timeout(30000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.add_init_script(script=OBSERVE)
        page.goto(f'{url}/?game={game}{MODES[mode]}#playground')
        page.locator('#game-canvas[aria-busy="false"]').wait_for()
        page.locator('#agent-tab').click()
        page.wait_for_function("!document.querySelector('#agent-batch').disabled")
        page.wait_for_timeout(900)
        assert page.locator('#agent-planning').input_value() == 'sic'
        assert page.locator('#game-select').input_value() == game
        assert state(page)['actions'] == 0 and 'level=1' in page.url
        assert page.locator('#sic-panel').is_visible() == (mode != 'closed')
        if mode != 'closed':
            page.locator('#sic-objectives-tab').click()
        run = dict(game=game, mode=mode, chromium=browser.version, batches=[], errors=errors)
        prior = 0
        for expected in BATCHES[game]:
            if prior + 1 in ({18, 36, 54} if game == 'SS11' else {17}):
                cost = act(page, 'prepare', prior)
                assert state(page)['actions'] == prior
                preview = page.locator('#sic-present-pane')
                if mode == 'dialogue':
                    preview.locator('[data-voice-selected="check"]').first.wait_for(state='visible')
                    assert not preview.locator('[data-inner-voice="after"], [data-voice-field="usedAt"]').count()
                    colors = preview.locator('[data-voice-selected], [data-voice-field]').evaluate_all(
                        "nodes=>nodes.map(n=>[n.dataset.status,getComputedStyle(n).color])")
                    assert colors and all(c == ['prewritten',ORANGE] for c in colors)
                    if prior == 35:
                        preview.screenshot(path=out/'SS11-A36-before.png')
                prepared = dict(n=prior+1, ms=cost,
                                fields=preview.locator('[data-voice-field]').all_text_contents(),
                                selected=preview.locator('[data-voice-selected]').all_text_contents())
                print(game, mode, prepared, flush=True)
                run.setdefault('prepared', []).append(prepared)
            elapsed = act(page, 'step' if expected == prior + 1 else 'batch', prior)
            s = state(page)
            run['batches'].append(dict(**s, ms=elapsed))
            print(game, mode, s, elapsed, flush=True)
            assert s['actions'] == expected and s['status'] != 'error', s
            prior = expected
        run['observed'] = page.evaluate('readObservedSession()')
        if mode != 'closed':
            run.update(timeline(page, game, mode, out))
        assert not errors, errors
        return run
    finally:
        browser.close()


def check(run):
    game, mode, observed = run['game'], run['mode'], run['observed']
    steps = observed['steps']
    assert len(observed['starts']) == 1 and not observed['errors']
    n = BATCHES[game][-1]
    assert [t['n'] for t in steps] == list(range(1, n+1))
    assert len({t['source'] for t in steps}) == 1
    final = run['batches'][-1]
    if game == 'SS11':
        reference = fixture('iv03/ss11')['receipts']
        for step, ref in zip(steps, reference, strict=True):
            for k in ['n', 'revision', 'index', 'transition']:
                assert step[k] == ref[k], (k, step, ref[k])
        trace = digest([step['transition'] for step in steps])
        assert (final['closed'], final['credits'], final['status']) == (20, 0, 'paused')
    else:
        trace = digest([dict(before=t['before'], command=[t['action']['data'][k] for k in ('x', 'y')],
                             after=t['after'], frames=t['frames'], credits=t['credits']) for t in steps])
        assert trace == fixture('iv03/prsm')['result']['report'][0]['trace'], trace
        assert [s['credits'] for s in run['batches']] == list(range(1, 7))
        assert final['status'] == 'stopped' and 'WIN' in final['message']
    report = dict(game=game, mode=mode, chromium=run['chromium'], budget=observed['starts'][0],
                  source=steps[0]['source'], trace=trace, observations=digest(observed),
                  actions=n, credits=final['credits'], prefixes=final['closed'],
                  closures=[entry[0] for entry in observed['closures']], errors=run['errors'],
                  executionMs=sum(s['ms'] for s in run['batches']), prepared=run['prepared'])
    if mode == 'closed':
        assert all(not p['fields'] and not p['selected'] for p in run['prepared'])
        return report
    assert run['coverage'] == [[field, '0', str(n), '0'] for field in ('Why', 'Check', 'Observed')]
    rows = run['rows']
    assert [r['n'] for r in rows] == list(range(1, n+1))
    if game == 'SS11':
        expected = fixture('temoins/ss11-ui')['rows']
        for row, ref in zip(rows, expected, strict=True):
            for k in ('title', 'fields', 'engine'):
                assert row[k] == ref[k], (row['n'], k, row[k], ref[k])
    else:
        expected = fixture('iv03/prsm')['result']['observation']
        for row, ref in zip(rows, expected, strict=True):
            assert row['fields'] == [[name, 'prewritten', PREFIX + ref['fields'][key]['text']]
                                     for name, key in zip(('reason', 'expectation', 'result'), ('why', 'check', 'observed'))], row
    counts = Counter()
    for row, step in zip(rows, steps, strict=True):
        for i, key in enumerate(['why','check']):
            assert row['fields'][i][2] == PREFIX + step[key], (step, row)
        assert all(c == ORANGE for c in row['colors']), row
        for phase, field, status, text in row['voice']:
            assert status == 'prewritten' and PREFIX in text, row
            counts[field] += 1
        if mode == 'plain':
            assert not row['voice'] and not row['links']
    if game == 'SS11':
        for start, terminal in [(18,'Left'),(36,'Right'),(54,'Space')]:
            for offset in range(7):
                row = rows[start + offset - 1]
                assert row.get('plan') == f'Plan Reach row 15, column {7 + offset} with Right.', row
            assert rows[start + 6]['plan'].endswith('with ' + terminal + '.'), rows[start+6]
        report['approachPlans'] = 21
    if mode == 'dialogue':
        for pre in run['prepared']:
            before = [v[3] for v in rows[pre['n'] - 1]['voice'] if v[0] == 'before']
            assert pre['fields'] == before and before, pre
            assert pre['selected'] == [PREFIX + steps[pre['n']-1][k] for k in ('why','check')], pre
        for field in ('question', 'answer', 'revision', 'usedAt'):
            present = sum(any(v[1] == field for v in row['voice']) for row in rows)
            assert run['voiceCoverage'][field].endswith(f'{present} prewritten · {n - present} absent')
        for row in rows:
            order = row['order']
            assert order == sorted(order, key=['reason','source','before','expectation','result','after','used'].index)
        if game == 'SS11':
            for a, word in [(17, 'Left'), (18, 'Left'), (36, 'A27'), (54, 'Space')]:
                assert any(word in v[3] for v in rows[a-1]['voice'] if v[0] == 'before')
            for a in (16, 61, 70):
                assert any(v[0] == 'after' for v in rows[a-1]['voice'])
        else:
            assert 'Used at A24' not in rows[16]['links']
            for a in (17, 18, 20):
                assert any(v[0] == 'after' for v in rows[a-1]['voice']), rows[a-1]
    else:
        assert not run['voiceCoverage'] and all(not p['fields'] and not p['selected'] for p in run['prepared'])
    report.update(voiceCoverage=run['voiceCoverage'], coverage=run['coverage'], frozenChecked=2*n, openMs=run['openMs'], fields=digest([r['fields'] for r in rows]), originalChecked=3*n,
                  voice=dict(counts), keyboard=run['links'])
    return report


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    disable_nagle_algorithm = True
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.ts':'text/javascript'}

    def log_message(self, *args):
        pass


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('app', type=Path, help='Vite build directory')
    parser.add_argument('out', type=Path, help='new directory for detailed diagnostic receipts')
    parser.add_argument('--game', choices=BATCHES)
    parser.add_argument('--mode', choices=MODES)
    args = parser.parse_args()
    assert (args.app / 'index.html').is_file()
    args.out.mkdir(exist_ok=True)
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0),
            functools.partial(QuietHandler, directory=str(args.app))) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        all_reports = []
        for game in [args.game] if args.game else BATCHES:
            for mode in [args.mode] if args.mode else MODES:
                path = args.out / f'{game}-{mode}.json'
                run = session(pw, f'http://127.0.0.1:{server.server_port}', game, mode, args.out)
                path.write_text(json.dumps(run, ensure_ascii=False, indent=1) + '\n')
                all_reports.append(check(run))
            assert len({r['observations'] for r in all_reports if r['game'] == game}) == 1
        server.shutdown()
    (args.out / 'browser.json').write_text(json.dumps(all_reports, ensure_ascii=False, indent=1) + '\n')


if __name__ == '__main__':
    main()
