from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 ctx=b.new_context(has_touch=True)
 def page():
  g=ctx.new_page()
  g.on('pageerror',lambda e:print(e))
  g.goto('http://127.0.0.1:8765/english-castle/')
  return g
 g=page()
 for i in range(5):
  g.locator('.level').nth(i).tap()
  assert g.evaluate('level')==i
  if i<4:g.click('#back')
 for w,h in [(1366,768),(1024,768),(768,1024),(390,844)]:
  g.set_viewport_size(dict(width=w,height=h))
  print(w,g.evaluate("[document.body.scrollWidth,...['arena','words','submit'].map(id=>$(id).getBoundingClientRect().bottom)]"))
 g.evaluate("""()=>{
 const check=(v,m)=>{if(!v)throw Error(m)}
 check(BANK.every((a,i)=>a.length===20&&a.every(t=>t.split(' ').length===lengths[i])),'bank')
 window.requestAnimationFrame=()=>{}
 function step(){tick(last+50)}
 function submit(ok){chosen=words.map(w=>w.i).sort((a,b)=>ok?a-b:b-a);render();$('submit').click()}
 enter(0);submit(true);check(s.bots.length===3&&s.xp===10&&!s.shield,'reward')
 for(let i=0;i<3;i++){$('next').click();submit(false)}
 check(s.speed===8&&s.enemies.length===4&&s.enemies[3].hp===40&&document.querySelectorAll('.boss').length===4,'boss')
 $('next').click();submit(true);check(s.shield===5,'shield')
 $('pause').click();let old=JSON.stringify(s);step();check(old===JSON.stringify(s),'pause');$('pause').click()
 $('buyW').click();check(s.wall===50&&!s.xp,'wall');s.bricks=10;s.wall=45;$('repair').onclick();check(!s.bricks&&s.wall===50,'repair')
 s=fresh();s.hp=80;s.scrap=4;robot();spawn(2);s.enemies[0].x=320;s.bots[0].x=310;step();check(s.bots[0].returning&&s.tanks===1,'hit')
 for(let j=0;j<30;j++)step();check(s.hp===82&&!s.scrap&&s.bots.length===1,'recycle')
 s.bots=[];s.xp=10;for(let j=0;j<7;j++){spawn();s.enemies.at(-1).x=620}
 update();$('bomb').click();step();check(s.xp===5&&s.bricks===3&&s.enemies.length===4,'bomb')
 $('skull').click();step();check(!s.xp&&s.enemies.filter(e=>e.freeze===5).length===3,'freeze')
 const prev=s.enemies;s.enemies=[];spawn(0,100);s.enemies[0].x=600;s.skull=1;step();check(s.enemies.filter(e=>e.freeze).reduce((n,e)=>n+e.n,0)===3,'group freeze');s.enemies=prev
 for(let i=0;i<10000;i++)spawn()
 check(s.enemies.length===38,'batch');s.lastLevel=0;save()
 }""")
 g.close();g=page();g.click('#resume',timeout=2000);assert g.evaluate('s.hp===82&&s.bricks===3&&s.enemies.length===38')
 print('PASS')
