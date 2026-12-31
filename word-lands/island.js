const panel=$('#lesson'),key='wordIsland.v1',modes=['自由创造','英语冒险','语法挑战']
const years=['种子谷','风车镇','灯塔港','城堡丘','云端城','星光湾']
const projects=[
 ['给新朋友写一张明信片，讲述今天发生的两件事。','写两个完整句子，用 and 或时间词连接。检查人名、I 和句末标点。','I saw a rabbit and fed it. Then Mia took me home.'],
 ['写一则风暴日记，说明当时正在做什么，后来发生了什么。','用过去进行时交代背景，再用过去式写事件。用 because 解释原因。','We were building a hut when the storm began. We ran home because the wind was strong.'],
 ['给港口报纸写一篇修桥简讯。','写标题，分两段。用过去时写昨天的事，用现在完成时写对现在的影响。','A Safe Crossing\nYesterday the team repaired the bridge.\nThe road has reopened. We can cross safely now.'],
 ['写一段村民与船长的对话。','用前置状语和逗号交代时间。检查引号、问号以及每个代词指的是谁。','At dawn, the captain called, “Is the boat ready?”\n“The sails are ready,” replied Mia.'],
 ['给新居民写一份安全提示。','用关系从句明确对象，区分必须做的事和建议，加入一处插入说明。','Visitors who use the ferry must wear life jackets. The river (especially in winter) can be dangerous. You should travel with a friend.'],
 ['以市长身份写一则洪水后的正式公告。','说明原因和后果，使用一次被动语态。用冒号引出清单，检查段落衔接。','The bridge was damaged by the flood. As a result, the east road is closed.\nPlease bring three items: water, food and a torch.']
]
const prizes=['🌱 种树','🏠 建小屋','🐇 迎接兔子','🏪 开商店','🕊 放飞小鸟','🏙 建高塔']
let book={mode:1,energy:3,current:0,stats:{},done:[],mistakes:{},writing:{},tests:{},seconds:0,stars:0},storageOK=true
try{Object.assign(book,JSON.parse(localStorage.getItem(key)));let auto=localStorage.wordIslandAuto;if(auto)restore(JSON.parse(auto))}catch{storageOK=false}
function sync(){
 try{localStorage.setItem(key,JSON.stringify(book))}catch{storageOK=false}
 $('#mode').textContent=modes[book.mode]
 $('#mission').textContent=book.mode===0?'📖 课程':book.mode===2?'⚡ '+book.energy+' · 挑战':'★ '+(book.current+1)+' · '+prizes[book.current%6]
 $('#report').textContent=storageOK?'手册':'存储受限'
}
function autoSave(){try{localStorage.wordIslandAuto=JSON.stringify(snapshot())}catch{storageOK=false}sync()}
window.addEventListener('pagehide',autoSave)
setInterval(()=>{if(!document.hidden)autoSave()},8000)
setInterval(()=>{if(panel.open&&!document.hidden&&panel.dataset.study==='yes')book.seconds++},1000)
function closeLesson(){window.speechSynthesis?.cancel();panel.close();sync()}
function view(tag,title,study=false){
 window.speechSynthesis?.cancel()
 panel.replaceChildren();panel.dataset.study=study?'yes':'no'
 buttonHere('×',closeLesson,'close').setAttribute('aria-label','关闭')
 panel.append(languageButton());panel.querySelector('.close').setAttribute('aria-label',chinese?'关闭':'Close')
 line(tag,'small');line(title,'h2')
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
function line(text,tag='p',cls=''){
 const el=document.createElement(tag);el.textContent=text;el.className=cls;panel.append(el);return el
}
function buttonHere(label,fn,cls=''){let b=line(label,'button',cls);b.onclick=fn;return b}
function voice(text){
 if(!window.speechSynthesis)return
 for(let [label,rate] of [['🔊 朗读',.94],['🐢 慢读',.65]])buttonHere(label,()=>{
 speechSynthesis.cancel()
 let u=new SpeechSynthesisUtterance(text.replace(/^.*[。→] */,'').replace(/[一-龥]+[。？！]?/g,''))
 u.lang='en-GB';u.rate=rate
 u.onerror=()=>{if(panel.open)line('设备未能朗读，请检查英语语音包。','small')}
 speechSynthesis.speak(u)
 })
}
function drawFlags(){
 if(typeof book==='undefined')return
 for(let i=0;i<6;i++){
 if(!book.done.includes(i*6+5))continue
 let x=35+i*55,y=120+Math.sin(t/15+i)*9
 g.fillStyle=['#ed7055','#12a58c','#ffb84d','#9951da','#3286d1','#fa6285'][i]
 g.beginPath();g.ellipse(x,y,16,20,0,0,7);g.fill()
 rect(x-6,y+20,12,9,'#915a39');rect(x-8,y-11,4,10,'#ffffffaa')
 }
}
function home(){
 view('WORD LANDS   /   '+$('header small').textContent,'选择玩法')
 ;['自由创造 · 所有工具随时可用','英语冒险 · 自选任务，答对让世界改变','语法挑战 · 每次画图消耗 1 点，完成一题获得 3 点'].forEach((m,i)=>buttonHere((book.mode===i?'✓ ':'')+m,()=>{book.mode=i;sync();if(i===0)closeLesson();else if(i===1)mapMenu();else challenge()},'option'))
 buttonHere('课程依据',sources)
 let link=line('返回原版','a');link.href='../little-lands/'
}
function sources(){
 view('家长阅读','课程依据与范围')
 line('按英格兰国家课程 English Appendix 2 的 Year 1–6 首次引入年级编排，选取词汇、句法、篇章和标点重点。每年六课的划分、评分和岛屿任务为自主设计。')
 line('这是语法与写作练习，不覆盖完整英语读写课程、自然拼读或法定考试。年级表示知识点引入顺序，英语学习者可以跨年级选课。')
 let a=line('查阅英国教育部原文 · Appendix 2 ↗','a');a.href='https://assets.publishing.service.gov.uk/media/5a7d913aed915d3fb959486f/English_Appendix_2_-_Vocabulary_grammar_and_punctuation.pdf';a.target='_blank';a.rel='noopener'
 line('每课 1 个示范、1 个引导练习、2 个检测。另有 36 道年级测验和 6 项写作任务。建议先学例句，关掉提示独立练习，再用自己的话写一段。')
 line('课程框架来源 © Crown copyright 2013 · Open Government Licence。示例和练习为原创。朗读取决于设备可用语音。','p','note')
 buttonHere('回到课程',mapMenu)
}
function count(y){return book.done.filter(n=>Math.floor(n/6)===y).length}
function mapMenu(){
 view('ENGLISH TRAIL  /  英格兰小学语法','六座岛 · 36 课')
 line('测验每年级有 6 道独立题，首次答对 5 道通过。重测沿用同一套题。从适合你的年级开始。每课先看例句，再练习和检测。每座岛最后一课会放飞一只彩色气球。')
 years.forEach((y,i)=>buttonHere('Year '+(i+1)+'　'+y+'　'+count(i)+'/6　'+course[i*6][0]+' →',()=>year(i),'option'))
 buttonHere('复习错题',review);buttonHere('课程依据',sources)
}
function year(y){
 view('YEAR '+(y+1)+'   /   '+count(y)+' 课通过',years[y])
 line(teaching[y],"p","note")
 course.slice(y*6,y*6+6).forEach(([name],i)=>{
 let n=y*6+i
 buttonHere((book.done.includes(n)?'✓ ':'○ ')+(i+1)+'　'+name+'　'+prizes[i],()=>intro(n),'option')
 })
 buttonHere('综合测验',()=>exam(y),'primary');buttonHere('写作工坊',()=>write(y));buttonHere('全部年级',mapMenu)
}
function parse(q){
 let m=q.match(/\[([^\]]+)\]/),opts=m[1].split('|')
 return {prompt:q.replace(m[0],' ___ '),text:q.replace(m[0],opts[0]),opts}
}
function shuffle(a){
 a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a
}
function intro(n){
 book.current=n;sync()
 let [name,rule,example]=course[n]
 view('YEAR '+(1+Math.floor(n/6))+'   /   第 '+(n%6+1)+' 课',name,true)
 line(rule,'p','note');line('示范','small');line(parse(example).text,'h3');voice(parse(example).text);line(coaching[n][0])
 line('完成引导练习后，两道独立检测都在第一次答对即可过关。奖励为'+prizes[n%6]+'。')
 buttonHere('开始练习',()=>run([n*10+3,n*10+4,n*10+5],'lesson',n),'primary')
 buttonHere('选课',mapMenu)
}
function stat(n){return book.stats[n]??={right:0,total:0}}
function record(id,ok){
 let n=Math.floor(id/10),s=stat(n);s.total++;if(ok)s.right++
 let m=book.mistakes[id]
 if(!ok)book.mistakes[id]={due:Date.now()+600000,step:0}
 else if(m&&Date.now()>=m.due){
 if(m.step===2)delete book.mistakes[id]
 else{m.due=Date.now()+[1,7][m.step]*86400000;m.step++}
 }
 sync()
}
function ask(q,hint,tag,onFirst,next,idx){
 let {prompt,text,opts}=parse(q),first=true,correct=false
 view(tag,prompt,true)
 let choices=shuffle(opts).map(opt=>buttonHere(opt,()=>{
 if(correct)return
 let ok=opt===opts[0]
 if(first){onFirst(ok);first=false}
 if(!ok){
 let b=choices.find(b=>b.textContent===opt);b.classList.add('wrong');b.disabled=true
 feedback.textContent='再试试。'+hint
 if(idx!==undefined&&!panel.querySelector('.worked')){
   let help=buttonHere('看相似例句',()=>{
     help.disabled=true
     let sample=parse(course[idx][2]).text
     line(sample,'h3');voice(sample);line(coaching[idx][0],'p','note')
   },'worked')
 }
 return
 }
 correct=true;choices.forEach(b=>b.disabled=true)
 feedback.textContent='✓ '+text+'　'+hint
 voice(text);buttonHere('继续 →',next,'primary').focus()
 },'choice'))
 let feedback=line('选择最符合语境和要求的一项。','p','note')
 feedback.setAttribute('aria-live','polite')
}
function run(ids,kind,n){
 let i=0,score=0
 function advance(){
 if(i===ids.length){
 let pass=kind==='lesson'?score===2:kind==='exam'?score>=5:true
 if(kind==='lesson'&&pass&&!book.done.includes(n))book.done.push(n)
 if(kind==='exam')book.tests[n]=score
 let prize=pass?reward(n%6):''
 if(kind==='lesson'&&pass&&n<35&&n%6!==5)book.current=n+1
 sync()
 view('本轮完成',kind==='lesson'?'独立检测 '+score+' / 2':'首次答对 '+score+' / '+ids.length)
 line(pass?'已获得 '+prize+'，挑战能量 +3。':'本轮还没通过，做错的题已进入复习本。','p','note')
 buttonHere('看世界',closeLesson,'primary')
 if(kind==='lesson')line('试着自己说或写 · '+coaching[n][1],'p','note')
 if(kind==='exam')buttonHere('本年级写作',()=>write(n))
 if(kind==='lesson')buttonHere(pass?'下一步':'再学一次',()=>pass?(n%6===5?year(Math.floor(n/6)):intro(n+1)):intro(n))
 else buttonHere('继续学习',mapMenu)
 buttonHere('错题本',review);return
 }
 let id=ids[i],idx=Math.floor(id/10),lesson=course[idx],guided=kind==='lesson'&&!i
 ask(lesson[id%10],lesson[1],(guided?'引导练习':kind==='lesson'?'检测 '+i+'/2':'第 '+(i+1)+'/'+ids.length+' 题')+' · '+lesson[0],ok=>{
 if(!guided){record(id,ok);if(ok)score++}
 },()=>{i++;advance()},idx)
 if(guided)line(lesson[1],'small')
 }
 advance()
}
function exam(y){run(shuffle(Array.from({length:6},(_,i)=>(6*y+i)*10+6)),'exam',y)}
function review(){
 const ids=Object.keys(book.mistakes).map(Number).sort((a,b)=>book.mistakes[a].due-book.mistakes[b].due)
 view('间隔复习','错题本 · '+ids.length+' 题')
 line('错题在 10 分钟后复习。按期首次答对后，再隔 1 天、7 天复习。提前练习不改变到期时间。')
 if(ids.length)buttonHere('复习前 6 题',()=>run(ids.slice(0,6),'review',book.current),'primary')
 ids.forEach(id=>buttonHere(course[Math.floor(id/10)][0]+'　'+(book.mistakes[id].due<=Date.now()?'已到期':new Date(book.mistakes[id].due).toLocaleString('en-GB',{dateStyle:'short',timeStyle:'short'})),()=>run([id],'review',Math.floor(id/10)),'option'))
 buttonHere('回到课程',mapMenu)
}
function challenge(){
 let due=Object.keys(book.mistakes).filter(id=>book.mistakes[id].due<=Date.now())
 let id=due.length?Number(due[0]):(Math.floor(book.current/6)*6+Math.floor(R()*6))*10+4+Math.floor(R()*2)
 run([id],'challenge',Math.floor(id/10))
}
function mission(){if(book.mode===0)mapMenu();else if(book.mode===2)challenge();else intro(book.current)}
function reward(k){
 checkpoint();book.energy+=3;book.stars++
 let x=Math.round(cx),y=F-1
 let sites=[]
 for(let u=3;u<W-3;u++)for(let j=10;j<H-1;j++)if(vacant(u,j,k===5?10:6))sites.push([u,j])
 let spot=sites.sort((a,b)=>Math.abs(a[0]-cx)-Math.abs(b[0]-cx))[0]
 if(spot)[x,y]=spot
 if(spot&&k===0)tree(x,y)
 else if(spot&&[1,3,5].includes(k))build(x,y,({1:'Cottage',3:'Shop',5:'Tower'})[k])
 else {life(x,y,k===2?'Rabbit':'Bird');if(!spot&&k!==2)k=4}
 safety();cx=x;cy=y-2;layout();spark(x,y-3,'#ffcb36');autoSave();return prizes[k]
}
function write(y){
 let [title,rule,model]=projects[y]
 view('YEAR '+(y+1)+' · 写作工坊',title,true);line(rule,'p','note')
 let input=line('','textarea');input.placeholder='Write your story…';input.value=book.writing[y]||''
 input.oninput=()=>{book.writing[y]=input.value;sync()}
 line('草稿保存在本机。请对照要求自查，再请家长或老师点评。写作不自动打分。','small')
 buttonHere('对照范文',()=>{line(model,'p','note');voice(model)},'primary')
 buttonHere('回到本年级',()=>year(y))
}
function report(){
 view('本机记录 · 不含引导题和观察题','学习手册')
 let totals=Object.values(book.stats),sum=k=>totals.reduce((v,s)=>v+s[k],0)
 line('首次答对 '+sum('right')+' / '+sum('total')+' · 学习 '+Math.floor(book.seconds/60)+' 分钟','p','summary')
 line('课程通过 '+book.done.length+'/36　★ '+book.stars+'　待复习 '+Object.keys(book.mistakes).length)
 buttonHere('课程地图',mapMenu,'primary');buttonHere('错题本',review);buttonHere('切换玩法',home)
 years.forEach((name,y)=>{
 buttonHere(name+' · '+count(y)+'/6 课　最近测验 '+(book.tests[y]??'—')+'/6　'+(book.writing[y]?'有草稿':''),()=>year(y),'option')
 for(let i=y*6;i<y*6+6;i++){let s=book.stats[i];if(s)line(course[i][0]+'　'+s.right+'/'+s.total,'div')}
 })
 buttonHere('课程依据',sources)
}
function observe(){
 const y=Math.floor(book.current/6)
 view('YEAR '+(y+1)+' · 地图任务','你想让村民做什么？')
 const total=k=>folk.filter(p=>p.k===k).length
 line('全岛共有 '+total('Villager')+' 位村民、'+total('Rabbit')+' 只兔子、'+total('Bird')+' 只鸟。选择行动，补全指令或写下行动记录。','p','note')
 for(let k=0;k<6;k++)buttonHere(prizes[k],()=>command(k,y))
 buttonHere('清点动物和村民',()=>{
 let kind=shuffle(['Villager','Rabbit','Bird'])[0],n=total(kind)
 let noun=kind.toLowerCase()+(n===1?'':'s')
 ask('There ['+(n===1?'is|are':'are|is')+'|am] '+n+' '+noun+' on the island.','一个用 is，零个或多个用 are。','观察任务 · 全岛统计',()=>{},()=>{reward(4);closeLesson()})
 },'option')
}
function command(k,y){
 const [obj,cn,v,vs,past,part,ing]=mapItems[k]
 let jobs=[
 ['We can ['+v+'|'+vs+'|'+ing+'] a '+obj+'.','can 后跟动词原形。'],
 ['Look! The villagers [are '+ing+'|is '+ing+'|are '+v+'] a '+obj+'.','复数主语现在正在做某事，用 are 加动词 ing。'],
 ['行动日志。Yesterday we ['+past+'|have '+part+'|'+ing+'] a '+obj+'.','yesterday 指向已经结束的时间。'],
 ['行动日志。[At sunrise,|At, sunrise|At sunrise:] we '+past+' a '+obj+'.','前置时间状语后加逗号。'],
 ['The villagers [who|whose|where] can '+v+' a '+obj+' are here.','先行词是人，关系词作从句主语。'],
 ['改为被动。We '+past+' a '+obj+'. → A '+obj+' [was '+part+'|were '+part+'|is '+ing+'] by us.','单数受事搭配 was 和过去分词。']
 ]
 ask(...jobs[y],prizes[k]+' · Year '+(y+1),()=>{},()=>{reward(k);closeLesson()})
}
function savePeople(risk,save){
 if(book.mode===0){save();return}
 view('时间已暂停 · 可以直接救援','排列救援指令',true)
 let parts=['Throw',risk.length>1?'them':'the villager','a rope.'],i=0
 let label=line('把绳子扔给'+(risk.length>1?'他们':'村民')+'。','p','words')
 for(let part of shuffle(parts)){
 let b=buttonHere(part,()=>{
 if(parts[i]!==part){label.textContent='提示：动作 → 给谁 → 给什么';return}
 b.disabled=true;label.textContent=parts.slice(0,++i).join(' ')
 if(i===3){save();book.stars++;closeLesson()}
 })
 }
 buttonHere('立即救援',()=>{save();closeLesson()},'primary')
}
$('#mode').onclick=home;$('#mission').onclick=mission;$('#scene').onclick=observe;$('#report').onclick=report
panel.oncancel=()=>window.speechSynthesis?.cancel()
