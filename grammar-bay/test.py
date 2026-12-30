import os
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    for level,(w,h) in enumerate([(360,740),(768,1024),(1280,800)]):
        p=browser.new_page(viewport=dict(width=w,height=h),has_touch=w<1000)
        p.goto(os.getenv("GAME_URL","http://localhost:8736/grammar-bay/"))
        p.locator('section button').nth(level).click()
        assert p.evaluate('new Set(s.deck.map(q=>q.line)).size')==8
        for n in range(8):
            p.evaluate('Math.random=()=>'+('0.99' if level==0 else '0'))
            idx=p.evaluate('s.deck[s.n].opts.indexOf(s.deck[s.n].right)')
            p.locator('section button').nth((idx+(level==2))%3).click()
            p.evaluate('answer(0)')
            if n==2:
                before=p.evaluate('s')
                p.reload()
                assert p.evaluate('s')==before
            assert p.evaluate('document.body.scrollWidth<=innerWidth')
            p.click('#next')
        assert p.evaluate('s.score')==[[8,0],[8,8],[0,8]][level]
        assert p.evaluate('data.wins')==int(level==0)
        p.click('#next')
        assert p.evaluate('s.n===0')
        print(w,'OK')
