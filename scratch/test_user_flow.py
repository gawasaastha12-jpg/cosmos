import subprocess, time, sys
from playwright.sync_api import sync_playwright

# Start python http.server on port 8091
server = subprocess.Popen([sys.executable, "-m", "http.server", "8091"], cwd=".")
time.sleep(1.5)

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        
        page.on("console", lambda msg: print(f"PAGE LOG: {msg.text}"))
        page.goto("http://localhost:8091/index.html")
        page.wait_for_timeout(1000)

        # 1. Test Orion
        print("\n--- TEST ORION ---")
        page.evaluate("pick('Orion')")
        page.wait_for_timeout(300)
        ci_text = page.eval_on_selector("#ci", "el => el.innerText")
        print("CI text starts with:", ci_text.split("\n")[0])

        btn = page.query_selector("button[data-myth='Orion']")
        print("Found Orion read button:", btn is not None)
        if btn:
            btn.click()
            page.wait_for_timeout(500)
            active_page = page.evaluate("page")
            myth_on = page.eval_on_selector("#myth", "el => el.classList.contains('on')")
            dlg_open = page.evaluate("() => { const d = document.getElementById('dlg'); return d ? d.open : false; }")
            print(f"After clicking Orion read button: page='{active_page}', #myth has 'on'={myth_on}, dlg.open={dlg_open}")

        # 2. Test Leo
        print("\n--- TEST LEO ---")
        page.evaluate("pick('Leo')")
        page.wait_for_timeout(300)
        btn_leo = page.query_selector("button[data-myth='Leo']")
        print("Found Leo read button:", btn_leo is not None)
        if btn_leo:
            btn_leo.click()
            page.wait_for_timeout(500)
            active_page = page.evaluate("page")
            myth_on = page.eval_on_selector("#myth", "el => el.classList.contains('on')")
            dlg_open = page.evaluate("() => { const d = document.getElementById('dlg'); return d ? d.open : false; }")
            print(f"After clicking Leo read button: page='{active_page}', #myth has 'on'={myth_on}, dlg.open={dlg_open}")

        browser.close()
finally:
    server.terminate()

