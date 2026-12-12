import assert from 'node:assert/strict'
import {forecast} from '../src/forecast.js'

for(const hz of [12,30,60]){
 const weather=forecast()
 const {state,select,update}=weather
 const sequence=[]
 for(let i=0;i<144*hz;i++){
   const old=state.rain
   update(1/hz)
   assert.ok(Math.abs(old-state.rain)<.4/hz)
   if(sequence.at(-1)!==state.sky)sequence.push(state.sky)
   assert.ok(state.rain>=0&&state.rain<=state.wet&&state.wet<=1)
 }
 assert.deepEqual(sequence,['clear','cloudy','rain','cloudy','clear'])
 assert.equal(state.wet,0)
 select('rain')
 for(let i=0;i<150*hz;i++)update(1/hz)
 assert.equal(state.rain,1)
 select('clear')
 for(let i=0;i<hz;i++)update(1/hz)
 assert.ok(state.wet>0&&state.rain===0)
 select('cloudy')
 for(let i=0;i<3*hz;i++)update(1/hz)
 assert.equal(state.sky,'cloudy')
 select('auto')
 for(let i=0;i<26*hz;i++)update(1/hz)
 assert.equal(state.sky,'rain')
}
const calm=forecast(true)
for(let i=0;i<180;i++)assert.equal(calm.update(1).sky,'clear')
calm.select('rain')
assert.equal(calm.update(.016).rain,1)
console.log('Weather cycle, manual override, drying and reduced motion passed')
