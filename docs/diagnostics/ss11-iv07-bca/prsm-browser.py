"""Run the compiled PRSM interface and compare public returns to the native run."""

import functools
import http.server
import json
import os
from pathlib import Path
import sys
import threading

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "inner-voice" / "iv04"))
from browser import OBSERVE, QuietHandler, act, state, sync_playwright


app, native = map(Path, sys.argv[1:3])
expected = json.loads(native.read_text(encoding="utf-8"))
assert expected["arm"] == "combined" and expected["credit"] == 6
with http.server.ThreadingHTTPServer(
    ("127.0.0.1", 0), functools.partial(QuietHandler, directory=str(app.resolve()))
) as server, sync_playwright() as playwright:
    thread = threading.Thread(target=server.serve_forever)
    thread.start()
    browser = None
    try:
        browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.add_init_script(script=OBSERVE)
        page.goto(f"http://127.0.0.1:{server.server_port}/?game=PRSM#playground")
        page.locator('#game-canvas[aria-busy="false"]').wait_for()
        page.locator("#agent-tab").click()
        assert page.locator("#agent-planning").input_value() == "sic"
        assert page.locator("#game-select").input_value() == "PRSM"
        assert state(page)["actions"] == 0 and "level=1" in page.url
        for target in range(1, 7):
            act(page, "batch", state(page)["actions"])
            result = state(page)
            assert result["credits"] == target, result
        observed = page.evaluate("readObservedSession()")
        assert not errors and not observed["errors"], (errors, observed["errors"])
        assert len(observed["starts"]) == 1
        steps = observed["steps"]
        assert steps[-1]["state"] == "WIN"
        victory = page.locator("#win-overlay #win-title")
        victory.wait_for(state="visible")
        assert victory.inner_text() == "VICTORY"
        assert [
            (step["action"], step["before"], step["after"], step["credits"]) for step in steps
        ] == [
            (ticket["command"], ticket["before"], ticket["after"], ticket["credit"])
            for ticket in expected["tickets"]
        ]
        print(json.dumps({"game": "PRSM", "mode": "SIC", "win": True, "credits": 6,
                          "gestures": len(steps), "chromium": browser.version,
                          "source": steps[-1]["source"]}))
    finally:
        try:
            if browser is not None:
                browser.close()
        finally:
            server.shutdown()
            thread.join()
