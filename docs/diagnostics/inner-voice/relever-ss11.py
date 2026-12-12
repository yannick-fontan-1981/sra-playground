"""Read the ordinary summary of a local Playground build into a new JSON file."""
import argparse
import functools
import json
import http.server
import os
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("app", type=Path, help="directory containing the built index.html")
parser.add_argument("out", type=Path, help="new receipt path")
args = parser.parse_args()
assert (args.app / "index.html").is_file() and not args.out.exists()
server = http.server.ThreadingHTTPServer(
    ("127.0.0.1", 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(args.app)))
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"), args=["--js-flags=--max-old-space-size=640"])
    page = browser.new_page(viewport={"width": 1440, "height": 1080})
    page.set_default_timeout(30000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(f"http://127.0.0.1:{server.server_port}/?game=SS11#playground")
    page.locator('#game-canvas[aria-busy="false"]').wait_for()
    page.locator('#agent-tab').click()
    page.wait_for_function("document.getElementById('agent-batch').disabled===false")
    page.wait_for_timeout(900)
    assert page.locator('#agent-planning').input_value() == 'sic'
    assert page.locator('#game-select').input_value() == 'SS11'
    def status():
        return page.evaluate("""()=>Object.fromEntries(['message','action-count','level-count','prefix-count']
          .map(id=>[id,document.getElementById('agent-'+id).textContent.trim()]))""")
    receipt = dict(game='SS11', mode='sic', browser=browser.version, before=status(), batches=[], errors=errors)
    assert receipt['before']['action-count']=='0' and 'level=1' in page.url
    for i in range(5):
        page.locator('#agent-batch').click()
        page.wait_for_function("""prior => {
          const state=document.querySelector('#agent-message').dataset.status;
          return state==='error' || (['paused','stopped'].includes(state)
            && !document.querySelector('#agent-batch').disabled
            && Number(document.querySelector('#agent-action-count').textContent)>prior)
        }""",arg=i*16,timeout=300000,polling=900)
        s = status()
        print(s, flush=True)
        receipt['batches'].append(s)
        if int(s['level-count']) or int(s['action-count']) != (i+1)*16:
            break
    page.locator('#sic-objectives-tab').click()
    page.locator('#sic-summary-tab').click()
    page.locator('[data-sic-summary-pending]').wait_for(state='hidden',timeout=60000)
    scope = page.locator('[data-sic-summary-content]')
    scope.locator('select:has(option[value="full"])').select_option('full')
    page.wait_for_timeout(700)
    receipt['coverage'] = scope.locator('[data-sic-coverage-field]').all_text_contents()
    rows = {}
    def collect():
        part = scope.locator('li[data-sic-resolution-action]').evaluate_all("""list=>list.map(r=>({
          n:Number(r.dataset.sicResolutionAction),title:r.querySelector('strong').textContent,
          plan:Array.from(r.children).find(c=>c.textContent.startsWith('Plan '))?.textContent,
          fields:Array.from(r.querySelectorAll('[data-sic-explanation-field]')).map(f=>[
            f.dataset.sicExplanationField, f.dataset.sicExplanation, f.textContent]),
          engine:Array.from(r.querySelectorAll('details p')).find(c=>c.textContent.startsWith('Engine check'))?.textContent,
          citations:Array.from(r.querySelectorAll('button')).map(c=>c.textContent).filter(s=>/^Action [0-9]+$/.test(s))
        }))""")
        for r in part:
            rows[r["n"]] = r
    collect()
    for n in range(1,int(s["action-count"])+1):
        if n not in rows:
            scope.locator('.sic-resolution-jump input').fill(str(n))
            scope.locator('.sic-resolution-jump button').click()
            scope.locator(f'li[data-sic-resolution-action="{n}"]').wait_for()
            collect()
    receipt['rows'] = [rows[n] for n in sorted(rows)]
    assert not errors
    args.out.write_text(json.dumps(receipt, ensure_ascii=False, indent=1)+'\n', encoding='utf8')
    browser.close()
server.shutdown()
