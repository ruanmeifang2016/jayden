const fs=require('fs'),assert=require('assert')
const W=100,H=42,F=25,R=Math.random,depthBlocks={}
const map=Array.from({length:H},(_,y)=>Array(W).fill(y>=F?1:0))
function get(x,y){return map[y]?.[x]??-1}
function put(x,y,v){map[y][x]=v}
eval(fs.readFileSync(__dirname+'/physics.js','utf8')+`
let p={x:10,y:24,lane:1,d:1}
for(let y=20;y<25;y++)depthBlocks[[12,y,1]]=3
let detour=false
for(let i=0;i<12&&p.x!==16;i++){
 let next=route3(p,(x,y,d)=>x===16&&d===1)
 assert(next);stride(p,next);detour ||= p.lane!==1
}
assert(detour&&p.x===16)
depthBlocks[[16,24,1]]=3;relocate(p)
assert(clear3(p.x,p.y,p.lane))
map[24][22]=5
map[24][21]=map[24][23]=3
depthBlocks[[22,24,-1]]=3
flow3()
assert.equal(voxel(22,24,1),5)
for(let i=0;i<20;i++)flow3()
assert.equal(map.flat().filter(v=>v===5).length+Object.values(depthBlocks).filter(v=>v===5).length,1)
console.log('3D detour, collision and water conservation passed')
`)
