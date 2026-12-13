"""Verify field fidelity, timing, failure visibility and keyboard navigation."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width in (1280, 390):
        page = browser.new_page(viewport=dict(width=width, height=920))
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.set_default_timeout(4000)
        page.goto(Path(__file__).with_name('IV-06.html').as_uri())
        checks = page.evaluate("""() => {
          let views=0, links=0;
          for (const [i,group] of data.entries()){
            mode.selectedIndex=i;
            for(const entry of group.rows)for(let j=0;j<=3;j++){
              cursor=entry.n;stage=j;draw();views++;
              const test=(ok,k)=>{if(!ok)throw Error([i,cursor,j,k].join('/'))};
              test(document.documentElement.scrollWidth<=innerWidth+1,'overflow');
              for(const [key,field] of Object.entries(entry.fields)){
                const node=row.querySelector('[data-field='+key+']');
                let text=key==='observed'&&j>=2?entry.closed:field.text;
                if((key==='observed'&&!j)||(key==='usedAt'&&j!==3)||
                  (['question','answer','revision'].includes(key)&&!j&&entry.phase==='after'))text=null;
                test(!!node===!!text,key);
                if(node){
                  test(node.textContent==='Prewritten explanation · '+text,key+' wording');
                  test(node.dataset.status==='prewritten'&&getComputedStyle(node).color==='rgb(232, 149, 56)',key+' color');
                  if(key==='usedAt')links++;
                }
              }
              test(!!row.querySelector('.alert')===!!(i===1&&cursor===53&&j),'interrupted offer');
              if(i===1&&cursor===36)test(row.textContent.includes('7 + 1 + 7 + 0 = 15')&&row.textContent.includes('7 + 1 + 8 + 0 = 16'),'forecast');
            }
          }
          return {views,links};
        }""")
        assert checks == {'views': 128, 'links': 8}, checks

        def press(label):
            page.get_by_role('button', name=label, exact=True).press('Enter')

        page.locator('#mode').select_option(index=0)
        assert 'Proposed revision' in page.locator('#row').inner_text()
        page.locator('#mode').select_option(index=1)
        assert 'Recorded revision' in page.locator('#row').inner_text()
        press('A27')
        press('Later use')
        press('Used at A36')
        assert page.evaluate('document.activeElement.textContent') == 'A36'
        press('Evidence · A27')
        assert page.evaluate('document.activeElement.textContent') == 'A27'
        press('A53')
        press('After return')
        assert 'never tested' in page.locator('#row').inner_text()
        assert not errors, errors
        print(browser.version, width, checks, 'OK')
        page.close()
    browser.close()
