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
