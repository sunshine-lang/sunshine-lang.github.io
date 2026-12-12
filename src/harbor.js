import * as T from 'three'
import {createSkiff,createBuoy} from './skiff.js'
import {berth,buoys,waterBlocked,waterHazard,makeSailingRoute} from './waters.js'

const shortest=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
const storageKey='sunshine.town.voyages.v1'
export function harbor(scene,toast,onLand){
 const craft=createSkiff()
 scene.add(craft)
 const flags=buoys.map(b=>{
   const model=createBuoy(b.color)
   model.position.set(b.x,-1,b.z);scene.add(model)
   return model
 })
 const save=!new URLSearchParams(location.search).has('preview')
 const seen=new Set()
 try{if(save)for(const id of JSON.parse(localStorage.getItem(storageKey)||'[]'))if(buoys.some(b=>b.id===id))seen.add(id)}catch{}
 const plan=makeSailingRoute()
 const pos={x:berth.x,z:berth.z}
 const speedometer=document.getElementById('seaStat'),legend=document.getElementById('seaTitle')
 let waterSpeed=0
 const api={active:false,pos,speed:0,bearing:-Math.PI/2,route:[],target:null,seen,flags,craft,
   board,cancel,go,land,move,update}
 function board(){
   api.active=true;api.bearing=-Math.PI/2;api.speed=waterSpeed=0
   legend.textContent='环岛航行'
   toast(matchMedia('(pointer:coarse), (max-width:760px)').matches?'摇杆控制航向和速度，点地图选海旗。':'W 前进，A / D 转向，点地图选海旗。',3500)
 }
 function cancel(){api.target=null;api.route=[]}
 function go(where){
   const path=plan(pos,where)
   if(!path.length){toast('这里无法停船，请选择开阔的水面。');return}
   api.target=where;api.route=path
   api.speed=0
 }
 function land(){
   cancel()
   api.active=false;api.speed=0;api.bearing=-Math.PI/2
   Object.assign(pos,{x:berth.x,z:berth.z})
   onLand()
 }
 function move(dt,forward,right,boost){
   const lastX=pos.x,lastZ=pos.z
   if(Math.abs(forward)+Math.abs(right)>.05)cancel()
   if(api.route.length){
     const point=api.route[0],x=point.x-pos.x,z=point.z-pos.z,d=Math.hypot(x,z)
     const heading=Math.atan2(x,-z)
     const delta=shortest(api.bearing,heading)
     api.bearing+=delta*(1-Math.exp(-8*dt))
     const maxSpeed=Math.abs(delta)>1.0?0:Math.min(9,1+d*2.25)
     api.speed=T.MathUtils.damp(api.speed,maxSpeed,4.2,dt)
     // Follow the exact clear line while the hull turns into the next leg.
     const fraction=Math.min(1,api.speed*dt/Math.max(.0001,d))
     pos.x+=x*fraction;pos.z+=z*fraction
     if(d<.065){
       api.route.shift()
       if(!api.route.length){
         if(api.target.id==='berth'){land();return}
         const dest=api.target
         cancel();api.speed=0
         if(buoys.includes(dest))api.bearing=Math.atan2(dest.x-pos.x,pos.z-dest.z)
       }
     }
   }else{
     api.bearing+=right*dt*1.82
     const spd=forward*(forward<0?3.8:boost?9.4:6.35)
     api.speed=T.MathUtils.damp(api.speed,spd,forward?3.9:2.75,dt)
     const dx=Math.sin(api.bearing)*api.speed*dt,dz=-Math.cos(api.bearing)*api.speed*dt
     if(!waterBlocked(pos.x+dx,pos.z))pos.x+=dx
     if(!waterBlocked(pos.x,pos.z+dz))pos.z+=dz
   }
   waterSpeed=Math.hypot(pos.x-lastX,pos.z-lastZ)/dt
   const radius=Math.hypot(pos.x,pos.z)
   const nearby=buoys.find(b=>Math.hypot(pos.x-b.x,pos.z-b.z)<5)
   if(nearby&&!seen.has(nearby.id)){
     seen.add(nearby.id)
     try{if(save)localStorage.setItem(storageKey,JSON.stringify([...seen]))}catch{}
     toast(seen.size===buoys.length?'三面海旗都找到了！拍一张明信片留念吧。':'发现海旗 · '+nearby.title)
   }
   const warning=!api.target&&Math.abs(api.speed)>.1
     ? waterHazard(pos.x+Math.sin(api.bearing)*api.speed*.48,pos.z-Math.cos(api.bearing)*api.speed*.48)
     : null
   const caption=warning?'注意'+warning:nearby?.title||(radius>50?'远海':radius<30?'近岸浅滩':'环岛航行')
   if(legend.textContent!==caption)legend.textContent=caption
   const away=Math.round(Math.hypot(pos.x-berth.x,pos.z-berth.z))
   const info=waterSpeed.toFixed(1)+' m/s'+(radius>50?' · 距港 '+away+' m':'')
   if(speedometer.textContent!==info)speedometer.textContent=info
 }
 function update(t,actor){
   craft.position.set(pos.x,-.99+.045*Math.sin(t*2.04),pos.z)
   craft.rotation.y=Math.PI-api.bearing
   craft.userData.update?.(t,waterSpeed)
   flags.forEach((o,i)=>{
     o.position.y=-1+.07*Math.sin(t*2+i)
     o.rotation.z=.036*Math.sin(t*1.6+i)
     o.userData.update?.(t)
   })
   if(!api.active)return
   actor.position.set(pos.x-.163*Math.sin(api.bearing),craft.position.y+.434,pos.z+.163*Math.cos(api.bearing))
   actor.rotation.y=Math.PI-api.bearing
   actor.userData.update(t,0,false,true)
 }
 return api
}
