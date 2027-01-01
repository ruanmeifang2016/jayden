from pathlib import Path
from playwright.sync_api import sync_playwright
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import threading
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(Path(__file__).resolve().parent.parent))) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    p=browser.new_page(viewport=dict(width=390,height=844))
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_default_timeout(15000)
    p.set_viewport_size(dict(width=950,height=770))
    p.on('console',lambda m:print(m.text[:130]) if m.type in ['error','warning'] else None)
    p.goto(f'http://127.0.0.1:{server.server_port}/word-lands/')
    print(errors,p.evaluate('!!space?.active'))
    p.evaluate('closeLesson();paused=true')
    p.wait_for_timeout(500)
    p.evaluate("viewTip.hidden=true;cx=49;cy=21.5;layout()")
    p.wait_for_timeout(500)
    assert p.evaluate('space.active')
    p.locator('[data-tool="Stone"]').click()
    box=p.locator('canvas').bounding_box()
    def tap(x,y):
        p.mouse.click(x,box['y']+y)
        p.wait_for_timeout(250)
    tap(298,300)
    assert p.evaluate('Object.keys(depthBlocks).length>0')
    p.click('#undo')
    assert p.evaluate('Object.keys(depthBlocks).length===0')
    tap(298,300)
    p.evaluate('autoSave()')
    p.reload()
    assert p.evaluate('Object.keys(depthBlocks).length>0')
    p.mouse.move(480,300);p.mouse.down();p.mouse.move(635,320);p.mouse.up()
    p.click('#dimension')
    assert not p.evaluate('space.active')
    p.click('#dimension')
    assert p.evaluate('space.active')
    assert not errors,errors
    print('3D placement, undo, save and view switching passed')
    server.shutdown()
