import * as T from './three.module.min.js'
const mode=$('#dimension'),tip=document.createElement('div')
tip.hidden=true;tip.id='viewTip';document.body.append(tip)
let timer
function notice(en,cn){
 tip.textContent=chinese?cn:en;tip.hidden=false
 clearTimeout(timer);timer=setTimeout(()=>tip.hidden=true,4400)
}
const unavailable=()=>notice('3D needs WebGL. Try Safari.','3D 需要 WebGL，请尝试 Safari。')
mode.onclick=unavailable
function init(){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,300)
 const light=new T.DirectionalLight(0xffedd1,2.15)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 light.castShadow=true
 light.shadow.mapSize.set(1024,1024)
 Object.assign(light.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:.5,far:85})
 light.shadow.camera.updateProjectionMatrix()
 light.shadow.normalBias=.035
 light.shadow.bias=-.0003
 scene.add(light.target)
 const ambient=new T.HemisphereLight(0xfffaff,0x9ca8db,1.72)
 scene.add(light,ambient)
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),36000)
 mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(mesh)
 const M=new T.Matrix4(),col=new T.Color(),hits=[],ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,0,1),0)
 let count=0,yaw=-.36,pitch=.36,unit=36,last=-1,dirty=true,visible=true
 function box(x,y,d,a,b,l,tint,id,shade=1){
  if(count>=mesh.instanceMatrix.count)return
  M.makeScale(a,b,l);M.setPosition(x,F-y,d)
  mesh.setMatrixAt(count,M);mesh.setColorAt(count,col.set(tint).multiplyScalar(shade))
  hits[count++]=id
 }
 function world(){
  count=0
  const limit=Math.min(W,Math.ceil(w/unit+h/unit*.5+15))
  for(let x=Math.max(0,Math.floor(cx-limit));x<Math.min(W,cx+limit);x++){
   for(let y=0;y<H;y++){
    let v=get(x,y)
    if(!v)continue
    let id={x,y,d:0},hash=(x*79+y*47)%17,deep=y>=F&&v!==5
    let length=deep?8:v===7?2.5:[8,9,10,11,12].includes(v)?3:1
    let front=deep?3.5:.5
    let tint=v===9&&dayLight()<.4?'#ffcc62':colors[v]||'#ffce47'
    if(v===1)tint=['#83bf4b','#78b944','#97ce51'][hash%3]
    if(v===7)tint=['#359558','#369b4c','#65b641'][hash%3]
    if(v===5)tint=['#24aede','#26b8e4','#199dd7'][hash%3]
    if(v===13)tint=t%2?'#ff812b':'#ff5929'
    box(x,y,front-length/2,.998,.996,length,tint,id,v===9?1+5*(1-dayLight()):.87+hash*.013)
    if(v===1){
     box(x,y+.16,front+.01,1,.68,.04,'#9c6546',id)
     if(!get(x,y-1))for(let j=0;j<3;j++){
      let z1=(hash+j*2)%7-3
      box(x-.32+.27*j,y-.55,z1,.09,.17,.1,'#58a344')
      if(hash%4===0)box(x-.32+.27*j,y-.69,z1,.14,.13,.14,j===1?'#ff8350':'#fff9bf')
     }
    }
    if(v===9){
     for(let n of [-.46,0,.46]){
      box(x+n,y,.535,.064,1,.09,'#fdf1be',id)
      box(x,y+n,.535,1,.064,.09,'#fdf1be',id)
     }
     box(x,y+.49,.59,1.13,.12,.25,'#684031',id)
    }
    if(v===6){
     box(x-.28,y,.51,.05,.96,.04,'#794222',id)
     if(get(x+1,y)===8)box(x+.3,y-.25,.56,.13,.13,.13,'#ffd456',id)
    }
    if(v===8){
     box(x,y+.44,.515,1,.07,.03,'#903f39',id)
     box(x+(y%2?.24:-.24),y,.512,.06,.92,.03,'#923e32',id)
     if(!get(x,y-1))box(x,y-.54,-1,1.26,.19,3.55,'#ff965f',id)
    }
    if(v===7){
     if(climate.kind==="snow"&&get(x,y-1)!==7)box(x,y-.59,-.75,1.09,.17,2.66,"#f3fbff",id)
     box(x,y-.4,-.75,1.08,.26,2.6,'#8ed54e',id)
     if(hash%2===0)box(x+.12,y-.18,.55,.55,.44,.36,'#74bc46',id)
     if(hash%3===0)box(x-.22,y+.15,.58,.24,.25,.25,'#ff754b',id)
    }
    if(v===5&&!get(x,y-1))for(let j=0;j<5;j++)
     box(x+.18*Math.sin(j+t*.24),y-.513,deep?j-1.5:0,.48,.035,.12,'#a6f4ff',id)
    if(v===13)box(x,y-.45,0,.4,.55+.33*Math.sin(t+x),.42,'#ffdc37')
    if(deep&&v!==1&&hash%3===0)box(x+.17,y+.08,3.51,.38,.2,.035,tint,id,.68)
   }
  }
  for(let [key,v] of Object.entries(depthBlocks)){
   let [x,y,d]=key.split(',').map(Number)
   box(x,y,d,.99,.99,.99,colors[v],{x,y,d})
   if(v===5&&!voxel(x,y-1,d))box(x+.14*Math.sin(t*.3+d),y-.51,d,.6,.03,.12,'#afffff')
  }
  for(let p of folk){
   const X=p.x,Y=p.y,D=p.lane??1,id={x:Math.round(X),y:Y,d:0}
   const part=(a,b,d,s,h,l,color)=>box(X+a,Y+b,D+d,s,h,l,color,id)
   const dark='#232441',skin='#ffbc82',stride=Math.sin(X*5)*.12
   if(p.k==='Villager'){
    for(let side of [-1,1]){
     part(.14*side,.34,stride*side,.19,.3,.23,dark)
     part(.31*side,.04,-stride*side,.13,.32,.2,skin)
    }
    part(0,.04,0,.5,.42,.36,p.color)
    part(0,-.36,0,.55,.48,.48,skin)
    part(0,-.6,0,.62,.18,.55,dark)
    part(0,-.72,0,.64,.16,.6,p.color)
    part(0,-.65,.33,.64,.07,.24,p.color)
    for(let side of [-1,1])part(.12*side,-.35,.25,.058,.09,.04,dark)
    if(p.air<60)part(0,-1,0,Math.max(.05,p.air/60),.09,.1,p.air<40?'#ff5252':'#6defff')
   }else if(p.k==='Rabbit'){
    part(0,.27,0,.62,.42,.47,'#fff5e3')
    for(let side of [-1,1]){
     part(side*.16,-.12,0,.13,.39,.13,'#fff5e3')
     part(side*.16,-.12,.07,.07,.29,.02,'#ffadad')
     part(side*.14,.23,.24,.07,.07,.04,dark)
    }
   }else{
    part(0,0,0,.62,.33,.38,'#3164a9')
    part(p.d*.36,-.04,0,.16,.1,.18,'#ffa627')
    part(0,Math.sin(t*.8)*.2,0,.3,.14,.88,'#528ac9')
   }
  }
  for(let p of fx)box(p.x,p.y,2,.16,.16,.16,p.col)
  for(let s of shots)box(s.x-5+s.a*5/12,s.y-5*Math.sin(s.a*Math.PI/12),2,.4,.7,.4,'#ed532b')
  for(let r of rings)for(let i=0;i<60;i++)box(r.x+r.a*Math.cos(i*.105),r.y+r.a*Math.sin(i*.105),2,.45,.45,.45,'#ffbd52')
  for(let e of events){
   if(e.k==='Laser')box(e.x,e.y/2,1,.33,e.y+1,.33,'#ff2266')
   if(e.k==='Wrecking ball'&&e.a){
    for(let i=0;i<20;i++)box(e.x+(e.u-e.x)*i/20,e.y-6+(e.v-e.y+6)*i/20,1,.16,.3,.16,'#364460')
    box(e.u,e.v,1,2.5,2.5,2.5,'#39475b')
   }
  }
  for(let j of jobs)box(j.x,j.y-1,1,Math.max(.1,j.n/9),.18,.22,'#ffe055')
  mesh.count=count;mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
  mesh.computeBoundingSphere()
 }
 let signature=''
 function render(){
  if(!w||!h)return
  let sig=[w,h,z,cx,cy,yaw,pitch].join()
  if(!dirty&&sig===signature&&last===t)return
  dirty=false;signature=sig;last=t
  let dpr=Math.min(1.6,devicePixelRatio),sw=Math.round(w*dpr),sh=Math.round(h*dpr)
  if(renderer.domElement.width!==sw||renderer.domElement.height!==sh)renderer.setSize(sw,sh,false)
  unit=Math.min(w/19,h/12,46)*z/(96/2.54)
  unit=Math.max(unit,9)
  cam.left=-(cam.right=w/2/unit);cam.bottom=-(cam.top=h/2/unit)
  let centre=new T.Vector3(cx,F-cy+.45,0)
  cam.position.setFromSphericalCoords(115,Math.PI/2-pitch,yaw).add(centre)
  let sun=dayLight(),angle=2*Math.PI*climate.phase
  const twilight=4*sun*(1-sun)
  light.intensity=(.52+sun*1.62)*(weather()==='sun'?1:.65)
  light.color.set(sun<.2?'#abcaff':twilight>.45?'#ffb172':'#ffedd1')
  ambient.intensity=1.03+.69*sun
  ambient.color.set(sun<.3?'#aabaff':'#fffaff')
  light.target.position.copy(centre);light.position.set(-17+Math.sin(angle)*17,28-twilight*15,14).add(centre)
  cam.lookAt(centre);cam.updateProjectionMatrix()
  world();renderer.render(scene,cam)
  let sky=g.createLinearGradient(0,0,0,h)
  function blend(a,b){return '#'+new T.Color(a).lerp(new T.Color(b),sun).getHexString()}
  sky.addColorStop(0,blend('#11183e','#55b5ef'));sky.addColorStop(.54,twilight>.45?'#ffb485':blend('#665492','#fdf6d1'));sky.addColorStop(1,blend('#153859','#79bfc5'))
  rect(0,0,w,h,sky)
  if(sun<.5)for(let i=0;i<85;i++)rect(i*161.7%w,(i*i*31.3)%(h*.42),2,2,'#fffde5')
  g.fillStyle=sun<.3?'#e4faff':'#fff5af';g.beginPath();g.arc(w*(.68+.19*Math.sin(angle)),h*(.18+.18*twilight),Math.min(w,h)*.056,0,7);g.fill()
  for(let layer=0;layer<3;layer++){
   const mountain=blend(["#424779","#333862","#232f54"][layer],["#b3d7d7","#85c5bb","#5ba597"][layer])
   for(let i=0;i<w;i+=8){
    let a=i+cx*6+yaw*135+layer*91
    let top=h*(.41+.075*layer+.062*Math.sin(a/70)+.023*Math.sin(a/21))
    rect(i,top,9,h,mountain)
   }
  }
  g.drawImage(renderer.domElement,0,0,w,h)
  drawWeather();drawFlags()
 }
 const fingers=new Map()
 let dragged=false,gap=0
 function down(e){
  c.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,[e.offsetX,e.offsetY])
  dragged=fingers.size>1;gap=0
 }
 function move(e){
  let p=fingers.get(e.pointerId);if(!p)return
  let dx=e.offsetX-p[0],dy=e.offsetY-p[1]
  if(!dragged&&Math.hypot(dx,dy)<6)return
  dragged=true;fingers.set(e.pointerId,[e.offsetX,e.offsetY])
  if(fingers.size>1){
   let [a,b]=fingers.values(),distance=Math.hypot(a[0]-b[0],a[1]-b[1])
   if(!gap)gap=distance
   else if(Math.abs(Math.log(distance/gap))>.22){scaleView(zoom+(distance>gap?1:-1));gap=distance}
  }else if(tool==='Pan'){
   cx=Math.max(0,Math.min(W-1,cx-dx/unit*Math.sign(Math.cos(yaw))))
   cy=Math.max(0,Math.min(H-1,cy-dy/unit))
  }else{
   yaw+=dx*.009;pitch=Math.max(.06,Math.min(1.32,pitch+dy*.007))
  }
 }
 function place(e){
  ray.setFromCamera(new T.Vector2(e.offsetX/w*2-1,1-e.offsetY/h*2),cam)
  const hit=ray.intersectObject(mesh,false).find(o=>hits[o.instanceId])
  let cell=hit&&hits[hit.instanceId],x,y,d=0
  if(cell){
   ;({x,y,d}=cell)
   if(tool!=='Hammer'&&!groups.Destroy.includes(tool)){
    const n=hit.face.normal
    if(groups.Life.includes(tool)||groups.Buildings.includes(tool))y--
    else{
     x+=Math.round(n.x);y-=Math.round(n.y)
     if(!d&&cell.y>=F&&n.y>.5)d=Math.round(hit.point.z)
     else if(d)d+=Math.round(n.z)
     else if(n.z)d=Math.round(hit.point.z+n.z*.5)
    }
   }
  }else{
   let q=ray.ray.intersectPlane(plane,new T.Vector3())
   if(!q)return
   x=Math.round(q.x);y=F-Math.round(q.y)
  }
  if(get(x,y)<0||Math.abs(d)>16)return
  if(book.mode===2&&!book.energy){mission();return}
  checkpoint()
  if(book.mode===2){book.energy--;sync()}
  const solid=[1,2,3,6,7,8,9,10,11,12,17].includes(names.indexOf(tool))
  if(tool==='Nuclear bomb')for(let key of Object.keys(depthBlocks)){
   let [u,j,l]=key.split(',').map(Number);if(Math.hypot(u-x,j-y,l-d)<=10)delete depthBlocks[key]
  }
  if(d&&(solid||tool==='Water'||tool==='Hammer')){
   for(let a=-radius;a<=radius;a++)for(let b=-radius;b<=radius;b++){
    let k=[x+a,y+b,d].join()
    if(tool==='Hammer')delete depthBlocks[k]
    else if(get(x+a,y+b)>=0)depthBlocks[k]=names.indexOf(tool)
   }
  }else use(x,y)
  safety();dirty=true
 }
 c.addEventListener('pointerup',e=>{
  if(!fingers.delete(e.pointerId))return
  if(!dragged&&tool!=='Pan')place(e)
 })
 c.addEventListener('lostpointercapture',e=>fingers.delete(e.pointerId))
 function toggle(on){
  visible=on;safety();mode.textContent=on?'2D':'3D';dirty=true;cursor=null;drag=null;fingers.clear()
  try{localStorage.wordIslandView=on?'3':'2'}catch{}
  if(on)notice('Drag to orbit · Tap to build · Pinch to zoom · Move to pan','拖动旋转 · 点击搭建 · 双指缩放 · 选移动平移')
 }
 space={get active(){return visible},down,move,render,toggle,invalidate(){dirty=true}}
 mode.onclick=()=>toggle(!visible)
 renderer.domElement.addEventListener('webglcontextlost',()=>{toggle(false);unavailable()})
 let enabled=true
 try{enabled=localStorage.wordIslandView!=='2'}catch{}
 toggle(enabled)
}
try{init()}catch(err){console.warn(err);mode.onclick=unavailable}
