from pathlib import Path
from playwright.sync_api import sync_playwright
import os

url = Path(__file__).with_name('IV-05.html').as_uri()
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
    for width in [1280, 390]:
        p = b.new_page(viewport=dict(width=width, height=900))
        errors = []
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.set_default_timeout(4500)
        p.goto(url)
        assert not errors,errors
        row = p.locator('#row')
        assert 'A27' in row.inner_text() and 'Proposed revision' in row.inner_text()
        result = p.evaluate("""() => {
          let views=0, decisions=0, links=0;
          for(let i=0; i<data.length; ++i){
            game.selectedIndex=i;change();
            const [name, items] = data[i];
            for(const entry of items){
              ++decisions;
              for(let j=0; j<3; ++j){
                cursor=entry.n;stage=j;draw();++views;
                const fail=reason=>{throw Error([name,entry.n,j,reason].join(' / '))};
                if(document.documentElement.scrollWidth>innerWidth+1)fail('overflow');
                const pause=entry.phase==='pause';
                for(const key of ['why','check','observed']){
                  const nodes=row.querySelectorAll('[data-field='+key+']');
                  const f=entry.fields[key],needed=!!f.text&&!pause&&(key!=='observed'||j>0);
                  if(nodes.length!==Number(needed))fail(key);
                  if(needed&&!nodes[0].textContent.endsWith(f.text))fail(key+' text');
                }
                if(pause&&!row.innerText.includes('No action issued'))fail('invented action');
                const used=row.querySelector('[data-voice-field=usedAt]');
                if(!!used!==!!(entry.fields.usedAt.text&&j===2))fail('use');
                if(used)++links;
                for(const el of row.querySelectorAll('[data-status]')){
                  if(el.dataset.status!=='prewritten'||!el.textContent.startsWith('Prewritten explanation')||
                    getComputedStyle(el).color!=='rgb(232, 149, 56)')fail('admission');
                }
                for(const key of ['question','answer','revision']){
                  const expected=[entry.alsoBefore?.[key]?.text,entry.phase==='after'&&!j?null:entry.fields[key].text].filter(Boolean);
                  const rendered=Array.from(row.querySelectorAll('[data-voice-field='+key+']'),x=>x.textContent);
                  if(expected.length!==rendered.length||expected.some((v,k)=>!rendered[k].endsWith(v)))fail(key);
                }
              }
            }
          }
          return {decisions,views,links};
        }""")
        assert result == dict(decisions=57,views=171,links=8),result
        for option,origin,target in [('1','A27','A36'),('3','A17','A24'),('4','A37','A38'),('7','T295','T296')]:
            p.locator('#game').select_option(option)
            p.get_by_role('button',name=origin,exact=True).press('Enter')
            p.get_by_role('button',name='Later use').press('Enter')
            row.get_by_role('button',name='Used at '+target,exact=True).press('Enter')
            assert p.evaluate('document.activeElement.textContent') == target
            row.get_by_role('button',name='Evidence · '+origin,exact=True).press('Enter')
            assert p.evaluate('document.activeElement.textContent') == origin
        p.locator('#game').select_option('3')
        assert 'Recorded revision' not in row.inner_text()
        p.get_by_role('button',name='After return').press('Enter')
        assert 'Recorded revision' in row.inner_text() and 'Used at' not in row.inner_text()
        p.locator('#game').select_option('2')
        p.get_by_role('button',name='Later use').press('Enter')
        assert 'Proposed revision' in row.inner_text() and 'Used at' not in row.inner_text()
        assert not errors,errors
        print(b.version, width, result, 'orange, time ordering, keyboard links and no-action cases OK')
        p.close()
    b.close()
