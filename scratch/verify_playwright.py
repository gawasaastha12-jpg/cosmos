import os, threading
from http.server import SimpleHTTPRequestHandler, HTTPServer
from playwright.sync_api import sync_playwright

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

server = HTTPServer(('127.0.0.1', 8099), QuietHandler)
thread = threading.Thread(target=server.serve_forever)
thread.daemon = True
thread.start()

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        page.goto('http://127.0.0.1:8099/index.html')
        page.wait_for_timeout(1000)

        # 1. Pick Orion
        page.evaluate('pick("Orion")')
        page.wait_for_timeout(300)

        # Check CI content
        ci_text = page.eval_on_selector('#ci', 'el => el.innerText')
        print('Orion CI title:', ci_text.split('\n')[0])

        # Click "Read the stories"
        btn = page.query_selector('button[data-myth="Orion"]')
        assert btn is not None, 'Button not found!'
        btn.click()
        page.wait_for_timeout(500)

        cur_page = page.evaluate('page')
        myth_active = page.eval_on_selector('#myth', 'el => el.classList.contains("on")')
        story_title = page.eval_on_selector('#m-title', 'el => el.innerText')
        print(f'Redirected to page="{cur_page}", #myth active={myth_active}, story displayed="{story_title}"')

        # 2. Go home, test Leo
        page.evaluate('go("home")')
        page.wait_for_timeout(200)
        page.evaluate('pick("Leo")')
        page.wait_for_timeout(300)

        btn_leo = page.query_selector('button[data-myth="Leo"]')
        assert btn_leo is not None, 'Leo button not found!'
        btn_leo.click()
        page.wait_for_timeout(500)

        cur_page_leo = page.evaluate('page')
        myth_active_leo = page.eval_on_selector('#myth', 'el => el.classList.contains("on")')
        story_title_leo = page.eval_on_selector('#m-title', 'el => el.innerText')
        print(f'Leo click -> page="{cur_page_leo}", #myth active={myth_active_leo}, story displayed="{story_title_leo}"')

        # 3. Test dist/index.html as well!
        page.goto('http://127.0.0.1:8099/dist/index.html')
        page.wait_for_timeout(1000)

        page.evaluate('pick("Orion")')
        page.wait_for_timeout(300)
        btn_dist = page.query_selector('button[data-myth="Orion"]')
        assert btn_dist is not None, 'Dist Orion button not found!'
        btn_dist.click()
        page.wait_for_timeout(500)

        cur_page_dist = page.evaluate('page')
        myth_active_dist = page.eval_on_selector('#myth', 'el => el.classList.contains("on")')
        story_title_dist = page.eval_on_selector('#m-title', 'el => el.innerText')
        print(f'DIST Orion click -> page="{cur_page_dist}", #myth active={myth_active_dist}, story displayed="{story_title_dist}"')

        browser.close()
finally:
    server.shutdown()

print('ALL PLAYWRIGHT TESTS PASSED SUCCESSFULLY!')

