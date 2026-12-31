// Keep original strings on individual text nodes. Switching never recreates a
// question, shuffles answers, replaces a draft, or runs a scoring callback.
let chinese=false
try{chinese=localStorage.wordIslandLanguage==='zh'}catch{}
const en={
 慢读:'Slow',看相似例句:'Show a similar example',
 英语岛:'Word Lands',撤销:'Undo',暂停:'Pause',继续:'Resume',缩小:'Zoom out',还原:'Zoom in',实验室:'Lab',自动:'Auto',手动:'Manual',' 人 · ':' people · ',' 黏土':' clay',溺水危险:'Drowning risk',点击救援:'Tap to rescue',观察:'Explore',手册:'Journal',存储受限:'Not saved',关闭:'Close',
 自由创造:'Free play',英语冒险:'Adventure',语法挑战:'Challenge',课程:'Lessons',挑战:'Quiz',选择玩法:'Choose your journey',所有工具随时可用:'Build with all tools from the start.',自选任务:'Pick a lesson',答对让世界改变:'and use English to grow your island.',每次画图消耗:'Each stroke costs',点:' energy',完成一题获得:'Earn',返回原版:'Play the original game',课程依据:'Curriculum',家长阅读:'For parents',课程依据与范围:'What we cover',
 '按英格兰国家课程 English Appendix 2 的 Year 1–6 首次引入年级编排，选取词汇、句法、篇章和标点重点。':'The six islands follow the order in which England’s English Appendix 2 introduces selected vocabulary, grammar, text and punctuation topics in Years 1–6.',
 '每年六课的划分、评分和岛屿任务为自主设计。':'The six lessons per year, scoring and missions are our own design.',
 '这是语法与写作练习，不覆盖完整英语读写课程、自然拼读或法定考试。年级表示知识点引入顺序，英语学习者可以跨年级选课。':'This is grammar and writing practice. It does not cover the full English curriculum, phonics or statutory tests. Choose any year that suits your learner.',
 '查阅英国教育部原文 · Appendix 2 ↗':'Department for Education · Appendix 2 ↗',
 '每课 1 个示范、1 个引导练习、2 个检测。另有 36 道年级测验和 6 项写作任务。建议先学例句，关掉提示独立练习，再用自己的话写一段。':'Each lesson includes a worked example, guided practice and two independent checks. There are also 36 test questions and six writing projects. Study the example, try the checks, then write in your own words.',
 '课程框架来源':'Curriculum framework','示例和练习为原创。朗读取决于设备可用语音。':'All exercises are original. Audio depends on the voices on your device.',
 '测验每年级有 6 道独立题，首次答对 5 道通过。重测沿用同一套题。从适合你的年级开始。每课先看例句，再练习和检测。每座岛最后一课会放飞一只彩色气球。':'Choose a year. Study an example, practise, then try the checks. Each island’s final lesson releases a balloon. Score 5 out of 6 on first attempts to pass a year test. Retakes use the same questions.',
 英格兰小学语法:'Primary grammar',六座岛:'Six islands','36 课':'36 lessons',复习错题:'Review mistakes',回到课程:'Back to lessons',课通过:'lessons passed',综合测验:'Year test',写作工坊:'Writing studio',全部年级:'All years',示范:'Example',开始练习:'Start practice',选课:'All lessons',朗读:'Listen',设备未能朗读:'Audio unavailable',请检查英语语音包:'check your device’s English voices',
 '完成引导练习后，两道独立检测都在第一次答对即可过关。奖励为':'After guided practice, answer both checks correctly on your first try to pass. Reward: ',
 '再试试。':'Try again. ','选择最符合语境和要求的一项。':'Choose the best answer for this context.',本轮完成:'Round complete',独立检测:'Checks',首次答对:'First tries correct',已获得:'You earned',挑战能量:'energy','本轮还没通过，做错的题已进入复习本。':'Keep practising. Missed questions are in your review list.',看世界:'See island',试着自己说或写:'Say or write your own version',本年级写作:'Writing project',下一步:'Next',再学一次:'Try again',继续学习:'More lessons',错题本:'Review list',引导练习:'Guided practice',检测:'Check',间隔复习:'Spaced practice',
 '错题在 10 分钟后复习。按期首次答对后，再隔 1 天、7 天复习。提前练习不改变到期时间。':'Review missed questions after 10 minutes. Get one right on the first try when due, then review after one day and again after seven days. Early practice keeps the due date.',
 '复习前 6 题':'Review up to six',已到期:'Due now',草稿保存在本机:'Drafts stay on this device',请对照要求自查:'Check your work against the instructions',再请家长或老师点评:'then ask an adult or teacher for feedback',写作不自动打分:'Writing is not graded automatically',对照范文:'Show model',回到本年级:'Back to year',本机记录:'On this device',不含引导题和观察题:'Excludes guided practice and exploration',学习手册:'My journal',学习:'Study time',分钟:'min',课程通过:'Lessons passed',待复习:'In review',课程地图:'Lesson map',切换玩法:'Change mode',最近测验:'Last test',有草稿:'Draft saved',
 地图任务:'Island missions',你想让村民做什么:'What should the villagers do',全岛共有:'On the island',位村民:'villagers',只兔子:'rabbits',只鸟:'birds',选择行动:'Choose a mission',补全指令或写下行动记录:'then complete an instruction or report',清点动物和村民:'Count the islanders',观察任务:'Explore',全岛统计:'Island census','一个用 is，零个或多个用 are。':'Use is for one and are for zero or more than one.',
 'can 后跟动词原形。':'Use the base form after can.','复数主语现在正在做某事，用 are 加动词 ing。':'For a plural subject doing something now, use are and an -ing form.','yesterday 指向已经结束的时间。':'Yesterday signals a finished time in the past.',前置时间状语后加逗号:'Use a comma after a fronted time phrase',先行词是人:'The noun refers to people',关系词作从句主语:'the relative pronoun is the subject of the clause','单数受事搭配 was 和过去分词。':'Use was and a past participle with a singular subject here.',行动日志:'Field notes',改为被动:'Use the passive',
 时间已暂停:'Time is paused',可以直接救援:'You can rescue immediately',排列救援指令:'Build a rescue command',把绳子扔给他们:'Throw a rope to the group',把绳子扔给村民:'Throw a rope to the villager',提示:'Hint',动作:'Action',给谁:'recipient',给什么:'object',立即救援:'Rescue now',
 '语法挑战 · 每次画图消耗 1 点，完成一题获得 3 点':'Challenge · Spend 1 energy per stroke. Earn 3 for each completed question.',
 '英语冒险 · 自选任务，答对让世界改变':'Adventure · Complete lessons to grow your island.',
 '继续 →':'Continue →','第 ':'Question ',' 题':' questions',' 课':' lessons','。':'. ','，':', ','、':', ','？':'?','：':': ','　':'   '
}
const zh={
 'Blocks':'方块','Buildings':'建筑','Life':'生命','Destroy':'破坏','Move':'移动','Pan':'拖动','Worksite':'施工点','Cottage':'小屋','Villa':'别墅','Tower':'高塔','Shop':'商店','Whole city':'整座城市','Villager':'村民','Rabbit':'兔子','Bird':'小鸟','Tree':'树','Hammer':'锤子','Wrecking ball':'大摆锤','Laser':'激光','Quake':'地震','Flood':'洪水','Tsunami':'海啸','Fire':'火焰','Fire bottle':'火瓶','Nuclear bomb':'核弹',
 'Match a real ruler':'用直尺校准','Adjust the line to exactly 3 cm. Each block will be one third of its length at normal zoom.':'把线调至 3 厘米，正常视图下每格为 1 厘米。',Done:'完成',Close:'关闭','Field notebook':'实验笔记',Valley:'山谷',Volcano:'火山','Flat land':'平地','Save world':'保存世界','Load world':'读取世界',
 'Villagers gather clay on soil and build on clear, level ground. Every 8 clay funds a new building and attracts a settler. Tap the settlement counter to toggle automatic development. Zoom out to watch.':'村民会采集黏土，每 8 份可在平地建房并吸引新居民。点击人口统计切换自动发展，缩小视图观察。',
 'Drop water on lava. Watch steam rise, cool and rain back down. Hot lava turns sand into glass.':'水遇熔岩产生蒸汽，冷却后变回雨水。熔岩能把沙变成玻璃。',
 'Plant seeds on grass or dirt beside water. Give the tree five empty blocks overhead.':'在水边的草地或泥土上种植，向上留五格空间。',
 'Place a Worksite on flat ground with a villager nearby. Keep a clear path to either edge. Villagers also put out fires within four blocks.':'在村民附近的平地放置施工点，确保一侧通畅。村民还会扑灭四格内的火。',
 'Choose a starting world. Undo brings your previous world back.':'选择地图，点击撤销可恢复之前的世界。',
 'Saved on this device.':'已保存到本机。','Storage unavailable.':'本机存储不可用。','No saved world.':'未找到存档。',
 'Tap to cut vertically from the sky.':'点击后从天空垂直切割。','Tap at ground level. The wave travels toward the screen center.':'点击地面，海浪将向屏幕中央移动。','Tap to pour water from above.':'点击从上方注水。','Tap to fracture the ground.':'点击震裂地面。','Tap the lowest point of the swing.':'点击摆动轨迹的最低点。','Place on level ground near a villager to build a cottage.':'在村民附近的平地放置施工点建房。','Plant on dirt or grass beside water.':'种在水边的泥土或草地上。','Produces water below. Place above a pond.':'向下出水，放在池塘上方。','Add water to make stone and steam. Heat sand to make glass.':'加水变成石头和蒸汽，加热沙子变成玻璃。','Tap at the base of the building. Tap − to see a whole city.':'点击建筑底部位置，放城市前可缩小视图。','Tap in the air above the ground.':'点击地面上方。','Drag the world to explore.':'拖动地图探索。','Tap a target. Undo restores the previous scene.':'点击目标，撤销可恢复原状。','Drag to paint. Choose Move to explore.':'拖动绘制，选择移动探索地图。','Choose empty space just above flat ground.':'请选择平地上方的空格。'
}
names.forEach((k,i)=>zh[k]='空气 草地 泥土 石头 沙子 水 木头 树叶 砖块 玻璃 钢铁 雪 黏土 火焰 熔岩 蒸汽 种子 冰 水源'.split(' ')[i])
years.forEach((name,i)=>{
 en[name]=['Seed Valley','Windmill Town','Beacon Harbour','Castle Hill','Cloud City','Starlight Bay'][i]
 en[prizes[i]]=['🌱 Plant a tree','🏠 Build a cottage','🐇 Meet a rabbit','🏪 Open a shop','🕊 Release a bird','🏙 Build a tower'][i]
 en[teaching[i]]=focusEN[i]
 writingEN[i].forEach((v,j)=>en[projects[i][j]]=v)
})
let cueIndex=0
course.forEach(([name,rule,...questions],i)=>{
 const [title,tip,why,task]=lessonsEN[i]
 en[name]=title;en[rule]=tip;en[coaching[i][0]]=why;en[coaching[i][1]]=task
 for(let question of questions){
 let cue=question.match(/[一-龥][^。]*。/)
 if(cue)en[cue[0]]=cuesEN[cueIndex++]+'. '
 }
})
if(cueIndex!==cuesEN.length)throw Error('Check bilingual question cues')
const originals=new WeakMap()
const keys=Object.keys(en).sort((a,b)=>b.length-a.length)
function translate(text){
 if(chinese){
 if(Object.hasOwn(zh,text.trim()))return zh[text.trim()]
 if(text.startsWith('Word Lands v')&&text.includes('Original simulation'))return text.split(' · ')[0]+' · 模拟玩法参考 '
 if(text===' (MIT) and ')return ' (MIT) 和 '
 return text.split(' · ').map(part=>zh[part]||part.replace(/^([🏘💧🌱🛠]+ )(.+)$/u,(all,icon,body)=>icon+(zh[body]||body))).join(' · ')
 }
 if(!/[一-龥]/.test(text))return text
 if(Object.hasOwn(en,text))return en[text]
 text=text.replace(/第 (\d+) 课/,'Lesson $1').replace(/第 (\d+\/\d+) 题/,'Question $1').replace(/全岛共有 (\d+) 位村民、(\d+) 只兔子、(\d+) 只鸟。/,'Villagers $1 · Rabbits $2 · Birds $3. ')
 for(let k of keys)if(text.includes(k))text=text.replaceAll(k,en[k])
 return text
}
function renderText(node){
 if(!node.parentElement||node.parentElement.closest('script,style,textarea,.language,.choice'))return
 if(!originals.has(node))originals.set(node,node.data)
 const next=translate(originals.get(node))
 if(node.data!==next)node.data=next
}
function localise(root){
 if(root.nodeType===3)return renderText(root)
 if(root.nodeType!==1)return
 let walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 while(walker.nextNode())renderText(walker.currentNode)
}
function languageButton(){
 const btn=document.createElement('button')
 btn.className='language';btn.textContent=chinese?'EN':'中文'
 btn.onclick=()=>{
 chinese=!chinese
 try{localStorage.wordIslandLanguage=chinese?'zh':'en'}catch{}
 applyLanguage()
 }
 return btn
}
function applyLanguage(){
 window.speechSynthesis?.cancel()
 document.documentElement.lang=chinese?'zh-CN':'en-GB'
 document.title=chinese?'方块小世界 · 英语岛':'Word Lands'
 document.querySelectorAll('.language').forEach(b=>b.textContent=chinese?'EN':'中文')
 localise(document.body)
 document.querySelectorAll('section button[aria-label]').forEach(b=>b.setAttribute('aria-label',b.lastChild.data))
 const close=panel.querySelector('.close')
 if(close)close.setAttribute('aria-label',chinese?'关闭':'Close')
}
$('header').append(languageButton())
document.querySelectorAll('dialog:not(#lesson)').forEach(d=>d.prepend(languageButton()))
new MutationObserver(records=>{
 for(let r of records)for(let node of r.addedNodes){
 localise(node)
 if(node.parentElement?.matches('section button'))node.parentElement.setAttribute('aria-label',node.parentElement.lastChild.data)
 }
}).observe(document.body,{childList:true,subtree:true})
applyLanguage()
const firstVisit=!localStorageSafe()
sync()
if(firstVisit){town.auto=false;census();home()}
function localStorageSafe(){try{return !!localStorage.getItem(key)}catch{return false}}
