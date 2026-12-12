"""Optional browser check. Set CHROMIUM_PATH for a system Chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    for width, height in [(1240, 910), (390, 860)]:
        page = browser.new_page(viewport={"width": width, "height": height})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(Path(__file__).with_name("Inner-Voice.html").resolve().as_uri())
        page.set_default_timeout(3000)
        panel = page.locator("#content")
        assert "action 17" in panel.inner_text() and "Observed" not in panel.inner_text()
        page.locator("#j17").click()
        assert "Used at A24" in panel.inner_text()
        page.get_by_text("Used at A24", exact=False).click()
        assert "C52" in page.locator("#pos").inner_text()
        page.locator("#base").click()
        assert "C13" in page.locator("#pos").inner_text()
        assert "Inner voice" not in panel.inner_text()
        assert page.evaluate("frames.every(x => x.length === 4096)")
        page.locator("#trial").focus()
        page.keyboard.press("Enter")
        assert "C52" in page.locator("#pos").inner_text()
        page.evaluate("""() => {
          for (const id of ['base','trial']) {
            mode=id;
            for(let i=1;i<=db[mode].length;i++) {
              n=i;
              for(const show of [false,true]) {
                after=show;
                render();
                const text=document.querySelector('#content').textContent;
                if (document.documentElement.scrollWidth>innerWidth ||
                    text.includes('Observed')!==show || text.includes('undefined') ||
                    !text.includes(db[mode][i-1].why) || !text.includes(db[mode][i-1].check) ||
                    (show && !text.includes(db[mode][i-1].observed))) {
                  throw Error('panel '+mode+' '+n);
                }
              }
            }
          }
        }""")
        assert not errors, errors
        print("OK", browser.version, width, "px, 114 views")
        page.close()
    browser.close()
