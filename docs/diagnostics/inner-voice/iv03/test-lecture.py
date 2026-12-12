"""Check independently what is visible before, after and in retrospective use."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"), args=["--js-flags=--max-old-space-size=128","--disable-gpu"])
    for width, height in [(1280, 900), (390, 844)]:
        page = browser.new_page(viewport={"width":width, "height":height})
        page.set_default_timeout(4000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(Path(__file__).with_name("IV-03.html").as_uri())
        assert not errors, errors
        view = page.locator("#panel")
        assert "At A27" in view.inner_text() and "Observed" not in view.inner_text()
        page.get_by_role("button", name="A54", exact=True).click()
        assert "ends with Space" in view.inner_text()
        page.get_by_role("button", name="A61", exact=True).click()
        assert "At A43" not in view.inner_text()
        page.get_by_role("button", name="Après", exact=True).click()
        assert "At A43" in view.inner_text()
        page.get_by_role("button", name="Prismes · révision", exact=True).click()
        assert "At action 13" in view.inner_text()
        page.get_by_role("button", name="Après", exact=True).click()
        assert "failed reading" in view.inner_text() and "Used at" not in view.inner_text()
        page.get_by_role("button", name="Réemploi").click()
        dest = page.get_by_role("button", name="Aller à A24")
        dest.focus()
        page.keyboard.press("Enter")
        assert "Try it first" in view.inner_text()
        page.get_by_role("button", name="Preuve · A17").click()
        assert "Used at" in view.inner_text()
        page.get_by_role("button", name="SS10", exact=True).click()
        page.get_by_role("button", name="Après", exact=True).click()
        assert "Does a piece" not in view.inner_text()
        view.locator("summary").first.click()
        assert "Does a piece" in view.inner_text()
        count = page.evaluate("""() => {
          let count=0;
          for (const [k,data] of sessions.entries()) for (const r of data.rows) {
            for (const p of [0,1,2]) {
              choose(k,r.n,p);
              const panel=el('panel'), t=panel.innerText;
              const titles=Array.from(panel.querySelectorAll('dt'),e=>e.firstChild.textContent);
              if (document.documentElement.scrollWidth>innerWidth || /undefined|NaN/.test(t) ||
                 !t.includes(r.f.why.text) || !t.includes(r.f.check.text) ||
                 titles.includes('Observed')!==(p>0) || titles.includes('Used at')!==(p===2&&!!r.used) ||
                 (p===0 && r.phase==='after' && r.f.answer.text && t.includes(r.f.answer.text)) ||
                 (p>0 && !t.includes(r.f.observed.text)))
                throw Error([k,r.n,p].join('/'));
              count++;
            }
          }
          return count;
        }""")
        assert not errors, errors
        print("OK", browser.version, width, count)
        page.close()
    browser.close()
