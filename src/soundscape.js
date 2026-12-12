// Render short loops on demand. No samples, network requests or work in
// the audio callback. The two channels and loop lengths are independent.
const rate=24000, tau=Math.PI*2
const random=(lo,hi)=>lo+(hi-lo)*Math.random()

function texture(ctx,seconds,cutoff,drops=false){
 const clip=ctx.createBuffer(2,Math.round(rate*seconds),rate)
 const a=1-Math.exp(-tau*cutoff/rate)
 for(let ch=0;ch<2;ch++){
   const data=clip.getChannelData(ch)
   let low=0,bass=0
   // Warm up the filters across the loop seam, then remove the sub-bass.
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   for(let i=-512;i<data.length;i++){
     low+=a*(data[i<0?i+data.length:i]-low)
     bass+=.015*(low-bass)
     if(i>=0)data[i]=low-bass
   }
   if(drops){
     // Tiny resonances and splatters in the otherwise continuous rain.
     for(let n=0;n<seconds*55;n++){
       const start=Math.floor(Math.random()*data.length)
       const pitch=random(500,2300),level=random(.12,.7)
       for(let i=0;i<850;i++){
         const t=i/rate,env=level*Math.min(t*600,1)*Math.exp(-t*150)
         data[(start+i)%data.length]+=env*(Math.sin(tau*t*pitch*(1+t*5))+Math.random()-.5)
       }
     }
   }
 }
 return clip
}

function call(ctx,bus,gull,volume){
 const count=gull?1:Math.floor(random(2,5)),pan=random(-.68,.68)
 const pitch=gull?random(560,710):random(1550,2040)
 let when=ctx.currentTime+.04
 for(let n=0;n<count;n++){
   const length=gull?random(.62,.96):random(.102,.21)
   const clip=ctx.createBuffer(2,Math.ceil(rate*length),rate)
   const l=clip.getChannelData(0),r=clip.getChannelData(1)
   const base=pitch*random(.91,1.12),bend=random(-.22,.32)
   let phase=0
   for(let i=0;i<l.length;i++){
     const u=i/l.length
     const contour=gull?1+.37*Math.sin(Math.PI*Math.sqrt(u))-.28*u+.025*Math.sin(u*73)
                       :1+bend*u+.18*Math.sin(4*u)+.025*Math.sin(u*19)
     phase+=tau*base*contour/rate
     const env=Math.sin(u*Math.PI)*(1-u*.67)*volume
     const sample=env*(Math.sin(phase)+(gull?.44:.085)*Math.sin(phase*2)+.055*Math.sin(phase*3))
     l[i]=sample*(1-pan);r[i]=sample*(1+pan)
   }
   const source=ctx.createBufferSource()
   source.buffer=clip;source.connect(bus);source.start(when)
   when+=length+random(.034,.135)
 }
}

function mixer(ctx){
 const shelter=ctx.createBiquadFilter(),master=ctx.createGain()
 shelter.type='lowpass';shelter.frequency.value=6500;shelter.Q.value=-3
 master.gain.value=0
 shelter.connect(master).connect(ctx.destination)
 function layer(...args){
   const source=ctx.createBufferSource(),level=ctx.createGain()
   source.buffer=texture(ctx,...args);source.loop=true;level.gain.value=0
   source.connect(level).connect(shelter);source.start()
   return value=>level.gain.setTargetAtTime(value,ctx.currentTime,.24)
 }
 const wind=layer(6.3,180),leaves=layer(5.7,1250),surf=layer(8.9,530)
 const foam=layer(5.1,1820),shower=layer(7.7,2530,true)
 let nextCall=ctx.currentTime+1.6
 function update(t,{rain,cloud,dusk,coast,afloat,indoor,paused}){
   const now=ctx.currentTime,sea=afloat?1:coast
   const gust=.67+.22*Math.sin(.82*t)+.11*Math.sin(1.93*t)
   const flutter=.85+.10*Math.sin(7*t)+.05*Math.sin(13.4*t)
   const wave=.91*t+.61*Math.sin(.25*t)
   const swell=(1+Math.sin(wave))*.5,crest=(1+Math.sin(wave-.9))*.5
   wind(gust*(.15+.06*sea+.07*cloud))
   leaves((1-sea)*gust*gust*(.054-.018*dusk)*flutter)
   surf((.02+.22*sea)*(.19+.81*swell))
   foam(sea*(.005+.066*crest**3))
   shower(.079*rain)
   shelter.frequency.setTargetAtTime(indoor?950:6500,now,.18)
   master.gain.setTargetAtTime((paused?.24:1)*(indoor?.4:1),now,.18)
   if(now>=nextCall&&!paused&&!indoor&&rain<.45){
     const gull=sea>.68
     call(ctx,shelter,gull,(gull?.031:.018)*(1-rain)*(1-.35*dusk))
     nextCall=now+random(6,15)+dusk*5+(gull?5:0)
   }
 }
 return {update,fade:()=>master.gain.setTargetAtTime(0,ctx.currentTime,.018)}
}

export function soundscape(){
 let ctx,mix,enabled=false,timer,revision=0
 async function setEnabled(value){
   const id=++revision
   enabled=value
   clearTimeout(timer)
   if(!enabled||document.hidden){
     if(mix){
       mix.fade()
       timer=setTimeout(()=>ctx.suspend().catch(()=>{}),120)
     }
     return enabled
   }
   try{
     if(!ctx){
       ctx=new AudioContext()
       mix=mixer(ctx)
     }
     await ctx.resume()
   }catch{
     if(id===revision){
       enabled=false
       ctx?.close().catch(()=>{})
       ctx=mix=null
     }
   }
   return enabled
 }
 document.addEventListener('visibilitychange',()=>{if(enabled)setEnabled(true)})
 function update(t,environment){
   if(enabled&&!document.hidden&&ctx?.state==='running')mix.update(t,environment)
 }
 return {setEnabled,update}
}
