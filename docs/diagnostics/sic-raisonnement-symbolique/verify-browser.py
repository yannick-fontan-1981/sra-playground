"""Run the published UI's own SIC controls without injecting actions."""
import json
import os
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "inner-voice" / "iv04"))
from browser import OBSERVE, state, sync_playwright

def check(url):
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script(script=OBSERVE)
        page.goto(url, wait_until="domcontentloaded", timeout=90000)
        page.wait_for_function("""() => document.querySelector('#agent-level-count') &&
          (Number(document.querySelector('#agent-level-count').textContent)>=3 ||
           (Number(document.querySelector('#agent-action-count').textContent)>0 &&
            ['error','stopped'].includes(document.querySelector('#agent-message').dataset.status)))""",
           timeout=480000,polling=200)
        r = state(page)
        print(json.dumps(dict(result=r,errors=errors,url=page.url)),flush=True)
        assert r['credits']==3
        page.wait_for_function("() => document.querySelector('#agent-message').dataset.status==='paused'",timeout=60000)
        observed = page.evaluate('readObservedSession()')
        assert page.locator('#agent-planning').input_value() == 'sic'
        assert page.locator('#game-select').input_value() == 'SS11'
        assert not errors and not observed['errors'], (errors, observed['errors'])
        assert len(observed['starts']) == 1
        steps = observed['steps']
        credits = [s['n'] for i,s in enumerate(steps) if s['credits'] > (steps[i-1]['credits'] if i else 0)]
        print(json.dumps(dict(state=r,credits=credits,chromium=browser.version,source=steps[0]['source'],url=page.url)))
        assert r['credits']==3 and r['actions']==len(steps)
        assert len(credits)==3 and credits[0]<=82
        if len(sys.argv)>2:
            native=json.loads(Path(sys.argv[2]).read_text(encoding='utf-8'))
            assert [s['action'] for s in steps]==native['commands']
            assert [s['transition'] for s in steps]==[s['transition'] for s in native['receipts']]
        browser.close()

if __name__=='__main__':
    check(sys.argv[1])
