const $=q=>document.querySelector(q),boats=[...document.querySelectorAll('.boat')]
boats.forEach((el,i)=>{
 const color=i?'#975aff':'#ff691f'
 el.innerHTML=`<svg viewBox="0 0 100 90" stroke="#133958" stroke-width="3" stroke-linejoin="round">
 <path stroke="white" stroke-width="5" d="M1 83H84M12 76H72"/>
 <path fill="${color}" d="M49 68V4L19 11L49 16M44 20Q17 35 10 61H44Z"/>
 <path fill="#fff9e6" d="M54 10V61H90Q82 35 54 10Z"/>
 <path stroke="none" fill="${color}" d="M56 31L72 38L79 49L56 43Z"/>
 <path fill="${color}" d="M5 66H96L78 81H17Z"/>
 <path stroke="white" d="M19 72H73"/></svg>`
})
// Each row pairs a grammar cue with short, interchangeable examples.
const groups=[
['am is are','I 用 am，单数用 is，复数和 you 用 are。','I _ ready.|0','The sea _ blue.|1','My friends _ here.|2','You _ kind.|2','The boat _ small.|1'],
['a an two','看开头的发音，元音前用 an，辅音前用 a。two 后接复数。','I see _ owl.|1','She has _ kite.|0','We need _ eggs.|2','He eats _ apple.|1','I have _ dog.|0'],
['has have having','表示拥有时，he、she 和单个人名用 has，I、you 和复数用 have。','Sam _ a map.|0','We _ a boat.|1','I _ a hat.|1','She _ a cat.|0','They _ a new tent.|1'],
['play plays playing','一般现在时，主语是 he、she 或单个人名，play 要加 s。','Ben _ tennis every day.|1','They _ chess on Fridays.|0','I _ outside every day.|0','She _ the piano every night.|1','We _ football on Sundays.|0'],
['in on at','具体时刻用 at，星期几用 on，月份用 in。','We sail _ Monday.|1','School starts _ nine.|2','My birthday is _ June.|0','We meet _ noon.|2','It snows here _ January.|0'],
['go goes went','过去发生的事用 went。平时的习惯用 go，第三人称单数用 goes。','I _ home yesterday.|2','She _ to school every day.|1','We _ swimming every week.|0','Tom _ fishing last week.|2','They _ to bed at ten every night.|0'],
['eat eats eating','正在做某事用 am、is 或 are 加动词的 -ing 形式。','He is _ rice now.|2','The birds are _ seeds.|2','We _ lunch every day.|0','She _ fruit every day.|1','I am _ soup.|2'],
['Do Does Did','一般疑问句中，过去用 Did。现在用 Do，第三人称单数用 Does。','_ she walk to school every day these days?|1','_ you swim yesterday?|2','_ they usually eat at home these days?|0','_ he call last night?|2','_ Lily like cats now?|1'],
['me my I','做主语用 I，动词后作宾语用 me，表示“我的”用 my。','This is _ bag.|1','Can you help _?|0','_ like sailing.|2','Please give _ a pen.|0','Where is _ hat?|1'],
['tall taller tallest','两者比较用 taller，一组里最高用 the tallest。','Ben is _ than Tom.|1','Who is the _ in your class?|2','How _ is the tree?|0','I am _ than my sister.|1','This is the _ tree here.|2'],
['see saw seen','see 的过去式是 saw，have 或 has 后用 seen，can 后用 see。','I _ a whale yesterday.|1','Have you _ my hat?|2','Can you _ the island?|0','We have _ this film.|2','She _ a fox last night.|1'],
['much many any','问数量时，可数名词复数用 many，不可数名词用 much。','How _ water is left?|0','How _ boats are there?|1','How _ rice do we need?|0','How _ shells did you find?|1','How _ milk is there?|0']
]
const key='jayden.grammar-bay.v1',levels=['轻松','挑战','高手']
let data={wins:0},s,menu=false,storage=true
try{const d=JSON.parse(localStorage.getItem(key));if(d?.round?.deck?.length===8){data=d;s=d.round}}catch{storage=false}
function draw(){
 try{localStorage.setItem(key,JSON.stringify(data))}catch{storage=false}
 $('#save').textContent=(storage?'本机已保存':'暂时无法保存')+' · 胜场 '+data.wins
 const game=s&&!menu
 boats.forEach((el,i)=>el.style.left=(game?s.score[i]*12.5:0)+'%')
 $('nav').innerHTML='<b>橙帆 · 你 '+(game?s.score[0]:0)+'</b>'+(game?levels[s.level]+' · '+Math.min(s.n+1,8)+' / 8':'每局 8 题')+'<b>紫帆 · AI '+(game?s.score[1]:0)+'</b>'
 $('#mode').textContent=menu&&s?'返回比赛':'切换难度'
 $('#mode').disabled=!s
 const panel=$('main')
 if(!game){
 panel.innerHTML='<em>选择航线</em><h2>补全句子，让橙帆先到岸！</h2><section>'+levels.map((l,i)=>`<button onclick="start(${i})">${l}</button>`).join('')+'</section><p>双方各自答题，答对前进一格。8 题后领先就赢！<br>难度越高，语法越复杂，紫帆也越准。'+(s&&s.n<8?'<br>选择难度将重新开赛。':'')+'</p>'
 return
 }
 if(s.n===8){
 const diff=s.score[0]-s.score[1]
 panel.innerHTML=`<em>比赛结束</em><h2>${diff>0?'你赢了！':diff===0?'平局！':'紫帆领先，再试一次！'} · ${s.score.join(' ∶ ')}</h2>`+s.review.map(x=>'<p>'+x+'</p>').join('')+'<button id="next" onclick="start(s.level)">再赛一局 →</button>'
 return
 }
 const q=s.deck[s.n],done=s.pick!==null
 panel.innerHTML='<em>'+(done?(s.pick===q.right?'答对了！橙帆前进一格':'再看一下正确用法')+(s.hit?' · 紫帆 +1':' · 紫帆答错了'):'选择正确的单词')+'</em><h2 lang="en">'+q.line.replace('_','<em>'+(done?q.right:'____')+'</em>')+'</h2><section>'+q.opts.map((x,i)=>`<button ${done?'disabled':''} class="${done&&x===q.right?'good':x===s.pick?'bad':''}" onclick="answer(${i})">${x}</button>`).join('')+'</section>'+(done?'<p>'+q.tip+'</p><button id="next" onclick="advance()">'+(s.n===7?'查看成绩':'下一题')+' →</button>':'')
}
function shuffle(a){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function start(level){
 const pool=groups.slice(level*3,6+level*3).flatMap(([words,tip,...rows])=>rows.map(row=>{
 const [line,index]=row.split('|'),opts=words.split(' '),right=opts[index]
 return {line,right,tip,opts:shuffle(opts)}
 }))
 s=data.round={level,deck:shuffle(pool).slice(0,8),n:0,score:[0,0],pick:null,review:[],memory:{}}
 menu=false;draw()
}
function answer(i){
 if(!s||menu||s.n===8||s.pick!==null)return
 const q=s.deck[s.n]
 s.pick=q.opts[i]
 if(s.pick===q.right)s.score[0]++
 else s.review.push(q.line.replace('_','<em>'+q.right+'</em>'))
 // Rival learns from mistakes on the same grammar rule.
 const chance=[.38,.64,.83][s.level]+(s.memory[q.tip]||0)
 s.hit=Math.random()<Math.min(.95,chance)
 if(s.hit)s.score[1]++
 else s.memory[q.tip]=(s.memory[q.tip]||0)+.12
 draw()
}
function advance(){
 if(!s||menu||s.pick===null)return
 s.pick=null
 if(++s.n===8&&s.score[0]>s.score[1])data.wins++
 draw()
}
$('#mode').onclick=()=>{menu=!menu;draw()}
document.onkeydown=e=>{if(!e.repeat&&/^[123]$/.test(e.key))answer(+e.key-1)}
draw()
