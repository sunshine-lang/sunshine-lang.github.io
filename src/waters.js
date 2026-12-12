import {routePlanner} from './navigation.js'

// Circles on the water include space for the prow, rocks and the jetty rail.
export const berth={id:'berth',x:-37.3,z:6,title:'西岸码头',color:'#196669',note:'靠岸下船，回到小镇'}
export const buoys=[
 {id:'coral',x:-31,z:-27,title:'珊瑚湾',note:'从西北角看小镇的屋顶',color:'#e35735'},
 {id:'amber',x:33,z:-21,title:'灯塔岬',note:'沿海绕到灯塔背面',color:'#cc8115'},
 {id:'blue',x:4,z:41,title:'风帆湾',note:'从南面看海风广场',color:'#186a95'}
]
export function waterBlocked(x,z,margin=.34){
 const r=Math.hypot(x,z)
 if(r<29+margin||r>48.35-margin)return true
 if(x>-36.62-margin&&x<-21&&Math.abs(z-6)<3.69+margin)return true
 return buoys.some(b=>Math.hypot(b.x-x,b.z-z)<1.96+margin)
}
export function makeSailingRoute(){
 const plan=routePlanner(waterBlocked,.52,195,195,-50,-50)
 return (from,dest)=>{
   if(buoys.includes(dest)){
     // Approach the flag from the water side. The buoy itself is solid.
     const a=Math.atan2(from.z-dest.z,from.x-dest.x)
     return plan(from,{x:dest.x+3.5*Math.cos(a),z:dest.z+3.5*Math.sin(a)})
   }
   return plan(from,dest)
 }
}
