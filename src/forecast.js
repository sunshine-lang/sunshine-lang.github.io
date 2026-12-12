// Simulation seconds, so a visit to a shop exhibit never skips the shower.
// Manual picks blend from the current weather, even mid-transition.
const phases={clear:0,cloudy:.6,rain:1}
const cycle=144
const ramp=(a,b,t)=>{
 const s=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return s*s*(3-2*s)
}
function passingShower(t){
 return .6*(ramp(36,59,t)-ramp(108,131,t))+.4*(ramp(70,81,t)-ramp(95,108,t))
}
export function forecast(reduced=false){
 let time=0,cover=0
 const state={mode:reduced?'clear':'auto',sky:'clear',cloud:0,rain:0,wet:0,dusk:0}
 function select(mode){
   if(mode!=='auto'&&!Object.hasOwn(phases,mode))return
   if(mode==='auto')time=cover>.79?84:cover>.3?60:0
   state.mode=mode
 }
 function update(dt){
   time=(time+dt)%cycle
   const target=state.mode==='auto'?passingShower(time):phases[state.mode]
   const step=reduced?1:dt*.48
   cover+=Math.max(-step,Math.min(step,target-cover))
   state.cloud=ramp(0,1,cover)
   state.rain=ramp(.62,1,cover)
   // After the shower, the highlights linger for a few seconds.
   state.wet=Math.max(state.rain,state.wet-dt*.085)
   state.sky=state.rain>.1?'rain':cover>.3?'cloudy':'clear'
   return state
 }
 return {select,update,state}
}

export const skyNames={clear:'晴天',cloudy:'多云',rain:'小雨'}
