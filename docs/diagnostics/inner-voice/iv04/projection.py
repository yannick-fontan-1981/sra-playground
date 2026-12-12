"""Exercise the production summary on already acquired native histories, without a live game."""
from pathlib import Path
import argparse
import functools
import http.server
import json
import os
import threading
from browser import QuietHandler, digest, ORANGE
from playwright.sync_api import sync_playwright

MOUNT = """async ({game,levels,palette,pauses}) => {
  const {renderResolutionSummary} = await import('/src/sic/panel.ts');
  const {ResolutionHistory} = await import('/src/sic/resolution-summary.ts');
  const {fallbackPalette} = await import('/src/runtime/display-palette.ts');
  const panel = document.querySelector('#sic-panel');
  function show(data){
    renderResolutionSummary(panel, data, palette || fallbackPalette, game);
  }
  window.showPause = index => {
    const history = new ResolutionHistory();
    history.recordStop('constructed', 1, 'no_admissible_prefix', undefined, pauses[index].dialogue);
    show(history.within('constructed'));
  };
  window.compare = withVoice => {
    const data=structuredClone(levels);
    if(!withVoice) for(const level of data) for(const step of [...level.timeline,...level.phases]) delete step.voice;
    show(data);
    const select = panel.querySelector('select.sic-resolution-level');
    const rows = [];
    for(const level of data){
      select.value=String(level.level);
      select.dispatchEvent(new Event('change'));
      const jump = panel.querySelector('.sic-resolution-jump');
      for(let i=0;i<level.timeline.length;i+=40){
        jump.querySelector('input').value=String(level.timeline[i].action);
        jump.requestSubmit();
        for(const r of panel.querySelectorAll('li[data-sic-resolution-action]')){
          const fields=Array.from(r.querySelectorAll('[data-sic-explanation-field]'),
            e=>[e.dataset.sicExplanationField,e.dataset.sicExplanation,e.textContent]);
          const voice=Array.from(r.querySelectorAll('[data-voice-field]'),
            e=>[e.dataset.voiceField,e.dataset.status,e.textContent,getComputedStyle(e).color]);
          rows.push({action:Number(r.dataset.sicResolutionAction),fields,voice});
        }
      }
    }
    return {rows, coverage:Array.from(panel.querySelectorAll('[data-sic-coverage-field]'),tr=>
      Array.from(tr.children,c=>c.textContent)), counts:Array.from(panel.querySelectorAll('[data-voice-count]'),p=>p.textContent)};
  };
}"""


def exercise(page, root, game, levels, receipt):
    errors = []
    page.on('pageerror', lambda ex: errors.append(str(ex)))
    page.goto(root + '/mount.html')
    page.evaluate(MOUNT, dict(game=game.upper(), levels=levels, palette=receipt.get('palette'),
                              pauses=receipt.get('withoutAction', [])))
    off, on = [page.evaluate('x=>compare(x)', flag) for flag in (False, True)]
    assert on['coverage'] == off['coverage']
    assert len(on['rows']) == receipt['actions']
    assert not off['counts'] and len(on['counts']) == 4
    for i, (left, right) in enumerate(zip(off['rows'], on['rows'], strict=True), 1):
        assert not left['voice'] and left['action'] == right['action'] == i
        assert left['fields'] == right['fields'] and len(left['fields']) >= 3, (i, right['fields'])
        assert all(field[1] == 'prewritten' and field[-1] == ORANGE for field in right['voice'])
    report = dict(game=game, actions=len(on['rows']), coverage=on['coverage'], counts=on['counts'],
                  fields=digest([r['fields'] for r in on['rows']]), voice=digest([r['voice'] for r in on['rows']]),
                  keyboard=[], pauses=[])
    for a, b in receipt['links']:
        level = next(l for l in levels if any(s['action'] == a for s in l['timeline']))
        page.locator('.sic-resolution-level').select_option(str(level['level']))
        jump = page.locator('.sic-resolution-jump')
        jump.locator('input').fill(str(a))
        jump.locator('button').press('Enter')
        for start, label, dest in [(a, f'Used at A{b}', b), (b, f'Evidence · A{a}', a)]:
            row = page.locator(f'li[data-sic-resolution-action="{start}"]')
            row.get_by_role('button', name=label, exact=True).press('Enter')
            assert page.evaluate('Number(document.activeElement.dataset.sicResolutionAction)') == dest
            report['keyboard'].append([start, dest])
    for i, variant in enumerate(receipt.get('withoutAction', [])):
        page.evaluate('i=>showPause(i)', i)
        assert not page.locator('li[data-sic-resolution-action], [data-sic-explanation-field]').count()
        pause = page.locator('[data-inner-voice="pause"]')
        assert 'No action issued' in pause.inner_text() and variant['dialogue']['answer'] in pause.inner_text()
        assert not pause.locator('button').count()
        report['pauses'].append(pause.inner_text())
    assert not errors, errors
    return report


def main():
    arg = argparse.ArgumentParser()
    arg.add_argument('app', type=Path, help='native modules from browser-build.mjs')
    arg.add_argument('receipts', type=Path)
    arg.add_argument('game', choices=['life','ss10'])
    args = arg.parse_args()
    (args.app / 'mount.html').write_text("""
      <link rel="stylesheet" href="/src/styles.css"><link rel="stylesheet" href="/src/sra-agent.css">
      <section id="sic-panel"><div id="sic-summary-pane" data-summary-view="full">
      <div data-sic-summary-content></div></div></section>""")
    levels = json.loads((args.receipts / 'levels.json').read_text())
    receipt = json.loads((args.receipts / (args.game+'.json')).read_text())
    with http.server.ThreadingHTTPServer(('127.0.0.1',0), functools.partial(QuietHandler, directory=str(args.app))) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        page = browser.new_page()
        report = exercise(page, f'http://127.0.0.1:{server.server_port}', args.game, levels, receipt)
        report['chromium'] = browser.version
        browser.close()
        server.shutdown()
    print(report)
    (args.receipts / 'projection.json').write_text(json.dumps(report,ensure_ascii=False,indent=1)+'\n')


if __name__ == '__main__':
    main()
