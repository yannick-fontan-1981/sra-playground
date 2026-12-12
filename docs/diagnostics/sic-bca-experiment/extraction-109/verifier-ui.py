"""Contrôle UI en lecture seule. Fournir l'URL et le reçu de compare-source100."""
from pathlib import Path
import json
import os
import sys

sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'inner-voice'/'iv04'))
from browser import OBSERVE, state, sync_playwright

def verify(page,url,run):
    code=run['code']
    expected=[]
    for lv in run['levels']:
        assert lv['won']
        expected.append((expected[-1] if expected else 0)+lv['actions'])
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.add_init_script(script=OBSERVE)
    res=page.goto(url,wait_until='domcontentloaded',timeout=90000)
    assert res.status==200
    page.wait_for_function("""count=>Number(document.querySelector('#agent-level-count')?.textContent)>=count &&
      document.querySelector('#agent-message').dataset.status==='paused' ||
      Number(document.querySelector('#agent-action-count')?.textContent)>0 &&
      ['error','stopped'].includes(document.querySelector('#agent-message')?.dataset.status)""",
      arg=len(expected),timeout=960000,polling=500)
    data=page.evaluate('readObservedSession()')
    r=state(page)
    steps=data['steps']
    wins=[s['n'] for i,s in enumerate(steps) if s['credits']>(steps[i-1]['credits'] if i else 0)]
    print('UI',code,r,page.url,'credits',wins,'errors',len(errors)+len(data['errors']),flush=True)
    assert page.locator('#agent-planning').input_value()=='sic'
    assert page.locator('#game-select').input_value()==code
    assert len(data['starts'])==1 and not errors and not data['errors']
    assert r['credits']==len(expected) and r['actions']==len(steps)==expected[-1] and wins==expected
    assert r['status']=='paused'
    assert len(run['executedTickets'])==len(steps)
    for t,s in zip(run['executedTickets'],steps):
        assert t['action']=='ACTION'+str(s['action']['id']) and t.get('data',{})==s['action'].get('data',{}),s['n']
    print('Exact commands',len(steps),flush=True)
    return steps

if __name__=='__main__':
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
        steps=verify(b.new_page(),sys.argv[1],json.loads(Path(sys.argv[2]).read_text(encoding='utf8')))
        if len(sys.argv)>3:
            Path(sys.argv[3]).write_text(json.dumps([s['transition'] for s in steps]))
        b.close()
