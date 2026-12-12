import assert from 'node:assert/strict'
import {Scene,PerspectiveCamera} from 'three'
import {wildlife} from '../src/wildlife.js'
import {shower} from '../src/rain.js'

// Exercise the animated geometry without needing WebGL in CI.
const scene=new Scene(),cam=new PerspectiveCamera()
const animate=wildlife(scene)
const flock=scene.children.find(o=>o.isMesh)
const fireflies=scene.children.find(o=>o.isPoints)
const drops=shower(scene,false)
const rainMesh=scene.children.at(-1)
const state={fine:true,indoor:false,afloat:false,dusk:0,rain:0,cloud:0}
function frame(t,patch){
 Object.assign(state,patch)
 animate(t,cam,state)
 drops(t,state)
 if(!flock.visible)return 0
 const {drawRange,attributes}=flock.geometry
 assert.ok(drawRange.count>0&&drawRange.count<=attributes.position.count)
 assert.equal(drawRange.count%3,0)
 assert.ok(attributes.position.array.subarray(0,drawRange.count*3).every(Number.isFinite))
 return drawRange.count
}
cam.position.set(0,2,17)
const noon=frame(0)
assert.ok(noon>0&&!fireflies.visible&&!rainMesh.visible)
frame(1,{dusk:1})
assert.ok(fireflies.visible)
assert.ok(frame(1,{cloud:1,rain:1})<noon)
assert.ok(!fireflies.visible&&rainMesh.visible)
assert.equal(frame(2,{indoor:true}),0)
for(const fine of [false,true]){
 for(let i=0;i<80;i++){
   cam.position.set(-37-i*19,2.5,6)
   assert.ok(frame(i*2,{fine,afloat:true,indoor:false,rain:i%2})>0)
   assert.ok(!fireflies.visible)
 }
}
console.log('Wildlife, showers, dusk, interiors and offshore flight passed')
