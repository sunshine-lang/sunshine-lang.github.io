import { routePlanner } from './navigation.js'
import { reefs, sailboats } from './offshore.js'

export const berth={id:'berth',x:-37.3,z:6,title:'西岸码头',color:'#196669',note:'靠岸下船，回到小镇'}
export const buoys=[
 {id:'coral',x:-31,z:-27,title:'珊瑚湾',note:'从西北角看小镇的屋顶',color:'#e35735'},
 {id:'amber',x:33,z:-21,title:'灯塔岬',note:'沿海绕到灯塔背面',color:'#cc8115'},
 {id:'blue',x:4,z:41,title:'风帆湾',note:'从南面看海风广场',color:'#186a95'}
]

// Rotated waterline footprints, padded for the skiff's bow. Group by
// longitude so baking the navigation grid need not test every islet per cell.
const channels=new Map()
const channel=x=>Math.floor(x/10)
let extent=0
function footprint({x,z,yaw},rx,rz,name){
 const body={x,z,rx,rz,c:Math.cos(yaw),s:Math.sin(yaw),name}
 const reach=Math.max(rx,rz)+4
 extent=Math.max(extent,Math.abs(x)+reach,Math.abs(z)+reach)
 for(let i=channel(x-reach);i<=channel(x+reach);i++){
   if(!channels.has(i))channels.set(i,[])
   channels.get(i).push(body)
 }
}
for(const rock of reefs)footprint(rock,.92*rock.rx+1.52,.92*rock.rz+1.52,'礁石')
for(const boat of sailboats)footprint(boat,2.88*boat.scale+1.52,1.03*boat.scale+1.52,'帆船')

export function waterHazard(x,z,margin=.34){
 if(x*x+z*z<(29+margin)**2)return '近岸浅滩'
 if(x>-36.62-margin&&x<-21&&Math.abs(z-6)<3.69+margin)return '码头'
 for(const b of buoys)if((b.x-x)**2+(b.z-z)**2<(1.96+margin)**2)return '浮标'
 const candidates=channels.get(channel(x))
 if(candidates)for(const b of candidates){
   const dx=x-b.x,dz=z-b.z
   const u=(dx*b.c-dz*b.s)/(b.rx+margin),v=(dx*b.s+dz*b.c)/(b.rz+margin)
   if(u*u+v*v<1)return b.name
 }
 return null
}
export function waterBlocked(x,z,margin=.34){
 return waterHazard(x,z,margin)!==null
}

export function makeSailingRoute(){
 // Only the archipelago has obstacles. The square below bounds the search
 // cost, never the boat. Outside the square we can sail directly.
 const edge=Math.ceil(extent)+3,cell=.6
 const span=Math.ceil(2*edge/cell)+3
 const plan=routePlanner(waterBlocked,cell,span,span,-edge-cell,-edge-cell)
 return (from,dest)=>{
   let to=dest
   if(buoys.includes(dest)){
     const a=Math.atan2(from.z-dest.z,from.x-dest.x)
     to={x:dest.x+3.5*Math.cos(a),z:dest.z+3.5*Math.sin(a)}
   }
   // Clip the direct segment against the obstacle region. Keep exact entry
   // and exit points so even a long automatic return has no discontinuity.
   let enter=0,exit=1
   const dx=to.x-from.x,dz=to.z-from.z
   for(const [origin,delta] of [[from.x,dx],[from.z,dz]]){
     if(delta===0){
       if(Math.abs(origin)>edge)return [to]
     }else{
       const a=(-edge-origin)/delta,b=(edge-origin)/delta
       enter=Math.max(enter,Math.min(a,b))
       exit=Math.min(exit,Math.max(a,b))
     }
   }
   if(enter>=exit)return [to]
   const at=f=>({x:from.x+dx*f,z:from.z+dz*f})
   const path=plan(enter>0?at(enter):from,exit<1?at(exit):to)
   if(!path.length)return []
   if(enter>0)path.unshift(at(enter))
   if(exit<1)path.push(to)
   return path
 }
}
