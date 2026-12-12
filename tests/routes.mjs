import { makeNavigation, places, start } from '../src/navigation.js'
import { berth, buoys, makeSailingRoute, waterBlocked } from '../src/waters.js'

const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z)
const nav = makeNavigation()
const sail = makeSailingRoute()
let tested = 0
function verify(from, target, plan, blocked, tolerance) {
  const path=plan(from,target)
  const message=(from.id || 'origin')+' → '+target.id
  if (!path.length || distance(path.at(-1),target)>tolerance) {
    throw new Error('Unreachable route '+message)
  }
  let cursor=from
  for (const node of path) {
    const steps=Math.max(1,Math.ceil(distance(cursor,node)/.025))
    for(let i=0;i<=steps;i++){
      const x=cursor.x+(node.x-cursor.x)*i/steps
      const z=cursor.z+(node.z-cursor.z)*i/steps
      if(blocked(x,z))throw new Error('Obstructed route '+message+' at '+x+', '+z)
    }
    cursor=node
  }
  tested++
  return cursor
}
// Base town walls, buildings and furniture. Decorative props are added by the renderer.
for(const origin of [start,...places])for(const dest of places){
  if(origin!==dest)verify(origin,dest,nav.route,nav.blocked,.1)
}
console.log(tested+' town routes clear on the base grid')
tested=0
for(const a of buoys){
  const stop=verify(berth,a,sail,waterBlocked,4)
  verify(stop,berth,sail,waterBlocked,.1)
  for(const b of buoys)if(a!==b){
    const next=verify(stop,b,sail,waterBlocked,4)
    verify(next,berth,sail,waterBlocked,.1)
  }
}
for(let i=0;i<24;i++){
  for(const radius of [30,38,47]){
    const angle=i*Math.PI/12
    const origin={x:radius*Math.cos(angle),z:radius*Math.sin(angle)}
    if(!waterBlocked(origin.x,origin.z))verify(origin,berth,sail,waterBlocked,.1)
  }
}
console.log(tested+' sailing and return routes clear')

// V1.1 originally stopped a straight departure after about 10 m. Verify the
// water in front of the bow, beyond both the old sailing and render limits.
tested=0
const west={x:-360,z:berth.z}
for(let x=berth.x;x>=west.x;x-=.05){
  if(waterBlocked(x,berth.z))throw new Error('Invisible wall west of the dock at '+x)
}
verify(berth,west,sail,waterBlocked,.01)
verify(west,berth,sail,waterBlocked,.01)
for(let i=0;i<36;i++){
  const angle=i*Math.PI/18
  for(const radius of [50,60,74,95,122,150,450,1350]){
    const from={x:radius*Math.cos(angle),z:radius*Math.sin(angle)}
    if(!waterBlocked(from.x,from.z))verify(from,berth,sail,waterBlocked,.1)
  }
}
// A far-to-far course through the archipelago must go around real obstacles,
// without wrapping from the end of a grid row to the start of the next row.
verify({x:610,z:0},{x:-390,z:0},sail,waterBlocked,.01)
verify({x:-480,z:300},{x:350,z:300},sail,waterBlocked,.01)
console.log(tested+' open-water routes clear')
