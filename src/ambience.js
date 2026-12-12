import {soundscape} from './soundscape.js'
import {wildlife} from './wildlife.js'
import {shower} from './rain.js'
import {skyNames} from './forecast.js'

const $=id=>document.getElementById(id)
const modes=['auto','cloudy','rain','clear']
function weatherControls({state,select},toast){
 const trigger=$('forecast'),menu=$('weatherMenu'),auto=$('autoSky')
 const options=[...menu.querySelectorAll('[data-sky]')]
 let last=''
 function refresh(){
   const live=state.mode==='auto',sky=live?state.sky:state.mode
   const key=state.mode+'-'+sky
   if(last===key)return
   last=key
   auto.setAttribute('aria-checked',live)
   for(const option of options)option.setAttribute('aria-pressed',sky===option.dataset.sky)
   trigger.setAttribute('aria-label','天气 · '+skyNames[sky]+(live?'，自动变化':'，已固定'))
   trigger.querySelector('span').textContent=skyNames[sky]
   trigger.querySelector('use').setAttribute('href',sky==='clear'?'#sun':'#'+sky)
   trigger.dataset.condition=sky
   $('forecastNote').textContent=live?'晴天、多云和小雨会自然交替。':'已固定为'+skyNames[sky]+'。开启自动变化可恢复轮换。'
 }
 function close(){
   menu.hidden=true
   trigger.setAttribute('aria-expanded',false)
 }
 function choose(mode){
   select(mode)
   refresh()
 }
 trigger.onclick=()=>{
   menu.hidden=!menu.hidden
   trigger.setAttribute('aria-expanded',!menu.hidden)
 }
 auto.onclick=()=>choose(state.mode==='auto'?state.sky:'auto')
 for(const option of options)option.onclick=e=>{
   choose(option.dataset.sky);close()
   if(e.detail)$('world').focus({preventScroll:true})
   else trigger.focus({preventScroll:true})
 }
 function outside(e){
   if(!menu.hidden&&!menu.contains(e.target)&&!trigger.contains(e.target))close()
 }
 document.addEventListener('pointerdown',outside)
 document.addEventListener('focusin',outside)
 refresh()
 return {refresh,handleKey(e){
   if(e.code==='Escape'&&!menu.hidden){
     close();trigger.focus({preventScroll:true});return true
   }
   if(e.code==='KeyC'){
     const next=modes[(modes.indexOf(state.mode)+1)%modes.length]
     choose(next);close()
     toast(next==='auto'?'天气 · 自动变化':'已固定天气 · '+skyNames[next],1350)
     return true
   }
   if(e.code!=='Tab'&&e.code!=='Enter'&&e.code!=='Space')close()
   return false
 }}
}

export function ambience(scene,weather,toast){
 const sound=soundscape(),button=$('sound'),controls=weatherControls(weather,toast)
 const wildlifeStep=wildlife(scene),rainStep=shower(scene,weather.reduced)
 let requested=false,revision=0,lastSound=-1,wasPaused=false
 async function toggle(){
   const id=++revision
   requested=!requested
   const enabled=await sound.setEnabled(requested)
   if(revision!==id)return
   if(requested&&!enabled)toast('当前浏览器无法播放环境音。')
   requested=enabled
   const label=enabled?'关闭环境音':'开启环境音'
   button.setAttribute('aria-pressed',enabled)
   button.setAttribute('aria-label',label)
   button.title=label+'（F）'
   button.querySelector('use').setAttribute('href',enabled?'#soundOn':'#soundOff')
   lastSound=-1
 }
 button.onclick=e=>{
   toggle()
   if(e.detail)$('world').focus({preventScroll:true})
 }
 const state=weather.state
 return {
   handleKey(e){
     if(e.code==='KeyF'){toggle();return true}
     return controls.handleKey(e)
   },
   update(t,cam,player,afloat,indoor,fine){
     state.afloat=afloat;state.indoor=indoor;state.fine=fine
     const distance=Math.hypot(player.x,player.z)
     state.coast=Math.max(0,Math.min(1,(distance-14)/11))
     controls.refresh()
     wildlifeStep(t,cam,state)
     rainStep(t,state)
   },
   audio(now,t,paused){
     if(!requested||now-lastSound<100&&paused===wasPaused&&lastSound>=0)return
     lastSound=now;wasPaused=paused;state.paused=paused
     sound.update(t,state)
   }
 }
}
