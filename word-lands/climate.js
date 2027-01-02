// One day lasts about four minutes at normal speed. Lesson dialogs pause the clock.
const skyPanel=$('#skyPanel'),skyKey='wordIslandBackup'
function dayLight(){return Math.max(0,Math.min(1,.5+Math.cos(climate.phase*Math.PI*2)*.95))}
function climateTick(){
 if(climate.cycle)climate.phase=(climate.phase+1/2700)%1
 if(climate.weather==='auto'&&t%380===0)climate.auto=['sun','rain','sun','snow'][Math.floor(R()*4)]
}
function weather(){return climate.weather==='auto'?climate.auto:climate.weather}
function drawWeather(flat=false){
 const night=1-dayLight(),storm=weather(),rain=storm==='rain'
 if(flat&&night)rect(0,0,w,h,'rgba(16,27,82,'+night*.6+')')
 if(storm==='sun')return
 g.save()
 rect(0,0,w,h,rain?'#16356130':'#c2e2ff19')
 g.strokeStyle=rain?'#ceeeffae':'#ffffffe0'
 g.lineWidth=rain?1.6:3.5;g.lineCap='round';g.beginPath()
 for(let i=0;i<Math.min(450,w*h/2500);i++){
  const x=(i*73.81+w+Math.sin(i+t*.06)*12+t*(rain?3.6:.3))%w
  const y=(i*29.17+t*(rain?24:2.5)*(1+i%5*.1))%h
  g.moveTo(x,y);g.lineTo(x+(rain?3:0),y+(rain?13:.8))
 }
 g.stroke();g.restore()
}
function generate(kind,seed){
 let state=seed>>>0
 function rand(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
 map=map.map(row=>row.map(()=>0))
 depthBlocks={};folk=[];jobs=[];shots=[];rings=[];events=[];town=settlement();town.auto=false;wins=0
 const cold=kind==='snow',dry=kind==='desert'
 const offset=rand()*7
 let ground=F
 for(let x=0;x<W;x++){
  const flat=Math.abs(x-49)<8
  let target=F+Math.round(Math.sin(x*.24+offset)*3+rand()*2-1)
  let range=Math.max(0,Math.abs(x-49)-7)
  ground=flat?F:Math.max(F-range,Math.min(F+range,ground+Math.sign(target-ground)))
  for(let y=ground;y<H;y++){
   const v=y===ground?(cold?11:dry?12:1):y<ground+3?2:3
   map[y][x]=v
   if(y<F)for(let d=-4;d<=3;d++)if(d)depthBlocks[[x,y,d]]=v
  }
 }
 for(let x=3;x<W-3;x+=5+Math.floor(rand()*6)){
  if(Math.abs(x-49)<9)continue
  const y=map.findIndex(r=>r[x]>0)-1
  if(dry){for(let j=0;j<2+Math.floor(rand()*3);j++)put(x,y-j,3)}
  else {tree(x,y)}
  if(rand()<.5)life(x+2,y-4,'Bird')
 }
 build(45,24,'Cottage')
 if(!dry)tree(55,24)
 for(let x=51;x<=53;x++){
  put(x,F,5)
  for(let d=-4;d<=3;d++)if(d)depthBlocks[[x,F,d]]=5
 }
 life(49,24,'Villager');life(41,23,'Villager');life(50,24,'Rabbit')
 climate={phase:0,cycle:true,weather:cold?'snow':'sun',auto:'sun',kind,seed}
 cx=49;cy=21.5;fx=[];layout();safety();progress();census()
}
function skyMenu(){
 const tr=(en,cn)=>chinese?cn:en
 skyPanel.replaceChildren(languageButton())
 function item(text,fn,active=false){
  const b=document.createElement('button')
  b.textContent=text;b.onclick=fn;b.classList.toggle('sel',active);skyPanel.append(b)
 }
 function title(text){let h=document.createElement('h3');h.textContent=text;skyPanel.append(h)}
 title(tr('Time of day','日夜'))
 for(let [name,phase] of [[tr('Day','白天'),0],[tr('Sunset','黄昏'),.245],[tr('Night','夜晚'),.5],[tr('Cycle','循环'),null]]){
  item(name,()=>{climate.cycle=phase===null;if(phase!==null)climate.phase=phase;space?.invalidate();skyMenu()},climate.cycle?phase===null:climate.phase===phase)
 }
 title(tr('Weather','天气'))
 for(let [key,name] of Object.entries({sun:'☀ '+tr('Clear','晴天'),rain:'🌧 '+tr('Rain','下雨'),snow:'❄ '+tr('Snow','下雪'),auto:tr('Auto','自动')})){
  item(name,()=>{climate.weather=key;space?.invalidate();skyMenu()},climate.weather===key)
 }
 title(tr('New landscape','随机地图')+(climate.seed?' #'+climate.seed:''))
 let info=document.createElement('p')
 info.textContent=tr('A new map backs up this world on this device. Your English progress stays.','生成前将备份当前世界到本机，学习进度不变。')
 skyPanel.append(info)
 for(let [kind,name] of Object.entries({forest:tr('Forest','森林'),snow:tr('Snow hills','雪山'),desert:tr('Canyon','峡谷')})){
  item(name,()=>{
   try{localStorage.setItem(skyKey,JSON.stringify(snapshot()))}catch{info.textContent=tr('Cannot save backup. Map unchanged.','备份失败，未切换。');return}
   checkpoint();generate(kind,1+Math.floor(R()*999999));autoSave();skyPanel.close()
  })
 }
 item(tr('Restore backup','恢复备份'),()=>{
  try{
   const saved=JSON.parse(localStorage.getItem(skyKey))
   if(!saved)throw Error()
   checkpoint();restore(saved);autoSave();skyPanel.close()
  }catch{info.textContent=tr('No backup found.','找不到备份。')}
 })
 title('')
 item(tr('Back to island','返回小岛'),()=>skyPanel.close(),true)
 if(!skyPanel.open)skyPanel.showModal()
}
$('#sky').onclick=skyMenu
new MutationObserver(()=>{if(skyPanel.open)skyMenu()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
