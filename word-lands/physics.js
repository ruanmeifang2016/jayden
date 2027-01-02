// The shared 2D slice runs along depth 0. Extruded ground has eight lanes.
const dirs=[[1,0],[-1,0],[0,1],[0,-1]]
function voxel(x,y,d){
 const core=get(x,y)
 if(!d||core<0)return core
 if(Math.abs(d)>16)return -1
 const extra=depthBlocks[[x,y,d]]
 if(extra!==undefined)return extra
 if(d< -4||d>3)return 0
 if(y>=F&&core!==5)return core
 return d>=-2&&d<0&&[7,8,9,10,11,12].includes(core)?core:0
}
function waterCell(x,y,d,value){
 if(!d)put(x,y,value)
 else if(value)depthBlocks[[x,y,d]]=value
 else delete depthBlocks[[x,y,d]]
}
function flow3(){
 const drops=[]
 for(let y=H-1;y>=0;y--)for(let x=0;x<W;x++)if(map[y][x]===5)drops.push([x,y,0])
 for(const key in depthBlocks)if(depthBlocks[key]===5)drops.push(key.split(',').map(Number))
 drops.sort((a,b)=>b[1]-a[1])
 for(const [x,y,d] of drops){
  function move(u,j,l){
   if(l< -4||l>3||voxel(u,j,l)!==0)return false
   waterCell(x,y,d,0);waterCell(u,j,l,5);return true
  }
  if(move(x,y+1,d))continue
  const offset=Math.floor(R()*4)
  for(let i=0;i<4;i++){
   const [a,b]=dirs[(offset+i)%4],u=x+a,l=d+b
   if(voxel(u,y,l)!==0)continue
   if(move(u,y+1,l)||move(u,y,l))break
  }
 }
}
function clear3(x,y,d){return [0,5,15].includes(voxel(x,y,d))}
function safe3(x,y,d){
 return d>=-4&&d<=3&&clear3(x,y,d)&&![0,13,14,15].includes(voxel(x,y+1,d))
}
function relocate(p,dry=false){
 let x=Math.round(p.x),d=p.lane??1
 if(!dry&&clear3(x,p.y,d)){p.lane=d;return}
 for(let r=0;r<W+H;r++)for(let dy=-r;dy<=r;dy++){
  for(const u of new Set([x-r+Math.abs(dy),x+r-Math.abs(dy)])){
   if(u<0||u>=W)continue
   for(let l of [1,0,2,-1,3,-2,-3,-4]){
    let j=p.y+dy
    if(safe3(u,j,l)&&(!dry||voxel(u,j,l)===0&&voxel(u,j+1,l)!==5)){
     Object.assign(p,{x:u,y:j,lane:l});return
    }
   }
  }
 }
 p.lane=0;p.y=0;put(x,0,0)
}
// Breadth first search on walkable surfaces, with a one-block step limit.
function route3(p,goal){
 const q=[[Math.round(p.x),p.y,p.lane,null]],seen=new Set()
 for(let i=0;i<q.length&&i<1600;i++){
  const [x,y,d,first]=q[i]
  if(goal(x,y,d))return first
  for(const [a,b] of dirs){
   const u=x+a,l=d+b
   if(l< -4||l>3||u<0||u>=W)continue
   let j=y
   if(!clear3(u,j,l)){
    if(!clear3(x,j-1,d)||[13,14].includes(voxel(u,j,l)))continue
    j--
   }else if(voxel(u,j+1,l)===0)j++
   if(!safe3(u,j,l))continue
   let id=(j*W+u)*8+l+4
   if(seen.has(id))continue
   seen.add(id);q.push([u,j,l,first||[u,j,l]])
  }
 }
 return null
}
function travel3(p){
 let x=Math.round(p.x),y=p.y,d=p.lane
 const wet=voxel(x,y,d)===5
 p.air=wet&&![0,15].includes(voxel(x,y-1,d))?Math.max(0,(p.air??60)-1):60
 if(!p.air){relocate(p,true);p.air=60;return true}
 if(wet&&voxel(x,y-1,d)===5){if(t%3===0)p.y--;return true}
 if(!wet&&clear3(x,y+1,d)){p.y++;return true}
 const job=jobs.filter(j=>j.n<36).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0]
 const near=(u,j,l)=>j===job.y&&Math.abs(l)<=1&&[3,4].includes(Math.abs(u-job.x))
 if(job&&near(x,y,d))return false
 if(!job&&!wet&&get(x,y)===0&&get(x,y+1)>0)return false
 if(t%5===0){
  let step=route3(p,job?near:(u,j,l)=>voxel(u,j,l)===0&&voxel(u,j+1,l)!==5&&get(u,j)===0)
  if(step)stride(p,step)
  else wander3(p)
 }
 return true
}
function stride(p,[x,y,l]){
 p.d=Math.sign(x-p.x)||p.d
 p.x=x;p.y=y;p.lane=l
}
function wander3(p){
 if(t%5)return
 const x=Math.round(p.x)
 let options=[[p.d,0],[0,1],[0,-1],[-p.d,0]]
 if(R()<.22)options.unshift([0,R()<.5?1:-1])
 for(const [a,b] of options){
  const u=x+a,d=p.lane+b
  if(d< -4||d>3||u<0||u>=W)continue
  let y=p.y
  if(!clear3(u,y,d)){
   if(!clear3(x,y-1,p.lane)||[13,14].includes(voxel(u,y,d)))continue
   y--
  }else if(voxel(u,y+1,d)===0)y++
  if(safe3(u,y,d)){stride(p,[u,y,d]);return}
 }
}
