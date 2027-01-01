from pathlib import Path
from playwright.sync_api import sync_playwright
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import threading
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(Path(__file__).parent.parent))) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=browser.new_page(viewport=dict(width=390,height=844))
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_default_timeout(12000)
    p.goto(f'http://127.0.0.1:{server.server_port}/word-lands/')
    assert not errors,errors
    assert p.evaluate("""()=>course.length===36&&coaching.length===36&&course.every(l=>l.length===7&&l.slice(2).every(q=>new Set(parse(q).opts).size===3))""")
    assert p.locator('html').get_attribute('lang')=='en-GB'
    p.click('#lesson .language')
    assert '选择玩法' in p.inner_text('#lesson')
    p.reload()
    assert p.locator('html').get_attribute('lang')=='zh-CN'
    p.click('header .language')
    p.click('#mode')
    p.locator('.option').nth(1).click()
    p.locator('.option').first.click()
    p.locator('.option').first.click()
    p.click('#lesson .primary')
    t=p.evaluate('t')
    p.wait_for_timeout(300)
    assert p.evaluate('t')==t
    p.evaluate("""()=>{
    const wrong=parse(course[0][3]).opts[1]
    ;[...panel.querySelectorAll('.choice')].find(el=>el.textContent===wrong).click()
    }""")
    p.click('#lesson .worked')
    order=p.locator('.choice').all_text_contents()
    p.click('#lesson .language')
    assert '再试试' in p.inner_text('#lesson')
    assert p.locator('.choice').all_text_contents()==order
    p.click('#lesson .language')
    assert 'Try again' in p.inner_text('#lesson')
    assert p.locator('.choice:disabled').count()==1
    p.evaluate("""()=>{
    localStorage.littleLandsWorld='untouched'
    function answer(q,miss=false){
     let opts=parse(q).opts
     let choose=k=>[...panel.querySelectorAll('.choice')].find(e=>e.textContent===opts[k]).click()
     if(miss)choose(1)
     choose(0);panel.querySelector('.primary').click()
    }
    answer(course[0][3]);answer(course[0][4],true);answer(course[0][5])
    if(book.done.length||!book.mistakes[4])throw Error('scoring')
    for(let i=0;i<36;i++){
     intro(i);panel.querySelector('.primary').click()
     for(let j=3;j<=5;j++)answer(course[i][j])
    }
    if(book.done.length!==36)throw Error('progress')
    for(let y=0;y<6;y++){
     exam(y)
     for(let j=0;j<6;j++){
      let q=fieldTest.find(q=>parse(q).prompt===panel.querySelector('h2').textContent)
      answer(q)
     }
     if(book.tests[y]!==6)throw Error('year')
    }
    write(0)
    }""")
    p.fill('textarea','My island.')
    p.click('#lesson .language')
    assert p.input_value('textarea')=='My island.'
    p.click('#lesson .language')
    p.reload()
    assert p.evaluate("book.done.length===36&&book.writing[0]==='My island.'&&localStorage.littleLandsWorld==='untouched'")
    assert not errors,errors
    print('36 lessons, 6 exams, retention and isolation passed')
    p.evaluate('''()=>{
      for(let y=0;y<6;y++)for(let k=0;k<6;k++){
        command(k,y)
        if(new Set([...panel.querySelectorAll('.choice')].map(e=>e.textContent)).size!==3)throw Error('invalid choices')
      }
      let rescued=false
      savePeople([folk[0]],()=>rescued=true)
      for(let part of ['Throw','the villager','a rope.'])[...panel.querySelectorAll('button')].find(b=>b.textContent===part).click()
      if(!rescued)throw Error('rescue')
      record(5,false)
      for(let i=0;i<3;i++){book.mistakes[5].due=0;record(5,true)}
      if(book.mistakes[5])throw Error('review')
    }''')
    assert not errors,errors
    print('36 commands, rescue, review passed')
    p.evaluate("""()=>{
      function verify(){
        localise(panel)
        for(let node of panel.querySelectorAll('*'))if(!node.matches('.language')&&/[一-龥]|undefined/.test(node.textContent))throw Error(node.textContent)
      }
      for(let view of [home,report,review,sources,mapMenu,observe]){view();verify()}
      for(let i=0;i<36;i++){
        intro(i);verify()
        if(i<6){year(i);verify();write(i);verify()}
        for(let q of course[i].slice(2)){
          ask(q,course[i][1],'检测',()=>{},()=>{});verify()
        }
      }
    }""")
    assert not errors,errors
    print('Language, guided hints, draft retention and English lesson coverage passed')
    p.evaluate('closeLesson()')
    p.click('#larger')
    assert p.inner_text('#ratio')=='125%'
    p.click('#ratio')
    assert p.inner_text('#ratio')=='100%'
    p.click('#expand')
    p.wait_for_function("document.querySelector('canvas').clientHeight >= innerHeight-1")
    p.click('#tray')
    assert p.is_visible('nav')
    p.click('#expand')
    assert p.is_visible('header')
    assert not errors,errors
    p.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})")
    p.reload()
    for width,height in [(1024,768),(768,1024),(1366,1024),(1024,1366)]:
        p.set_viewport_size(dict(width=width,height=height))
        p.wait_for_function("document.querySelector('canvas').clientWidth===innerWidth && document.querySelector('canvas').clientHeight===innerHeight")
        assert p.is_visible('#tray')
    p.click('#tray')
    assert p.is_visible('nav')
    print('Standalone layout passed')
    server.shutdown()
