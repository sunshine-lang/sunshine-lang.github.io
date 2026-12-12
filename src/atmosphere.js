import * as T from 'three'
import {forecast,skyNames} from './forecast.js'

export function atmosphere({scene,town,sun,rim,light,renderer}){
 const toggle=document.getElementById('weather')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const {state,select,update:stepSky}=forecast(reduced)
 const gradients=[
   [sun.color,0xffedc2,0xffac64,0xd1e3f9],
   [light.color,0xc8e4ff,0xc7c4f4,0xc8e1fa],
   [light.groundColor,0xffcb91,0xf3a285,0xc2c4d5],
   [rim.color,0xfff5dd,0xffcc9d,0xb5dafa],
   [scene.fog.color,0xb0dbe8,0xffbc8e,0xb2cbd6]
 ].map(([target,from,to,gray])=>[target,new T.Color(from),new T.Color(to),new T.Color(gray)])
 let value=-1, dusk=false, shadowPhase=-1
 const sunDay=new T.Vector3(-28,26,13),sunDusk=new T.Vector3(-16,15,-32)
 function update(dt){
   const previous=state.cloud
   const {cloud,rain}=stepSky(dt)
   if(value===Number(dusk)&&cloud===previous)return
   value=(value<0||reduced)?Number(dusk):T.MathUtils.clamp(value+dt*(dusk?1:-1)*.95,0,1)
   state.dusk=value
   for(const [target,from,to,gray] of gradients)target.copy(from).lerp(to,value).lerp(gray,cloud*(1-.6*value))
   scene.fog.near=31-cloud*16
   scene.fog.far=111-cloud*39
   sun.intensity=(2.67+value*.21)*(1-.86*cloud)
   light.intensity=1.85-value*.51-cloud*.15
   rim.intensity=.38+value*.08-cloud*.12
   town.coast.userData.weather(state)
   town.detail.light(Math.max(value,.76*rain))
   town.grass.setDusk(value)
   // Re-bake only while the sun moves. The usual idle frames use static shadows.
   const phase=Math.round(value*10)
   if(shadowPhase!==phase){
     shadowPhase=phase
     sun.position.copy(sunDay).lerp(sunDusk,phase/10).normalize().multiplyScalar(44)
     renderer.shadowMap.needsUpdate=true
   }
 }
 function change(){
   dusk=!dusk
   const title=dusk?'切换到白天':'切换到日落'
   toggle.title=title+'（T）'
   toggle.setAttribute('aria-label',title)
   toggle.setAttribute('aria-pressed',String(dusk))
   document.getElementById('game').classList.toggle('dusk',dusk)
 }
 toggle.onclick=change
 update(0)
 return {update,change,state,select,reduced,get isDusk(){return dusk}}
}

// Copy the freshly rendered frame synchronously so the GPU backbuffer can
// stay transient. The picture only contains the scene, never the HUD.
export function makeCard(source,label,state,flags){
 const evening=state.dusk>.5
 const sky=evening?(state.sky==='clear'?'日落':'日落 · '+skyNames[state.sky]):skyNames[state.sky]
 const out=document.getElementById('print')
 const w=source.width,h=source.height
 const edge=Math.ceil(w*.031),footer=Math.ceil(w*.122)
 out.width=w+edge*2;out.height=h+edge+footer
 const ctx=out.getContext('2d')
 ctx.fillStyle='#fff9e9';ctx.fillRect(0,0,out.width,out.height)
 ctx.drawImage(source,edge,edge,w,h)
 ctx.translate(edge,h+edge)
 ctx.fillStyle='#183f42';ctx.textBaseline='middle'
 ctx.font='bold '+(w*.058)+'px Georgia,serif'
 ctx.fillText('Sunshine',0,footer*.5)
 ctx.fillStyle='#da6231'
 const cx=ctx.measureText('Sunshine').width+w*.027
 ctx.beginPath();ctx.arc(cx,footer*.46,w*.009,0,Math.PI*2);ctx.fill()
 ctx.strokeStyle='#da6231';ctx.lineWidth=w*.0024
 for(let i=0;i<10;i++){
   const a=i*Math.PI/5,x=w*Math.sin(a),y=w*Math.cos(a)
   ctx.beginPath();ctx.moveTo(cx+.012*x,footer*.46+.012*y);ctx.lineTo(cx+.018*x,footer*.46+.018*y);ctx.stroke()
 }
 if(flags===3){
   ctx.save();ctx.translate(w*.492,footer*.51);ctx.rotate(-.14)
   ctx.strokeStyle=ctx.fillStyle='#ae492b';ctx.lineWidth=w*.0016
   ctx.beginPath();ctx.arc(0,0,.047*w,0,Math.PI*2);ctx.stroke()
   ctx.beginPath();ctx.arc(0,0,.041*w,0,Math.PI*2);ctx.stroke()
   ctx.font='700 '+w*.015+'px system-ui';ctx.textAlign='center'
   ctx.fillText('环 岛',0,w*-.013)
   ctx.fillText('3 / 3',0,w*.013);ctx.restore()
 }
 ctx.textAlign='right'
 ctx.font='600 '+w*.026+'px system-ui'
 ctx.fillStyle='#234449'
 ctx.fillText(label+'　·　'+sky,w,footer*.36,w*.65)
 ctx.font='500 '+w*.018+'px monospace';ctx.fillStyle='#98603d'
 ctx.fillText('SUNSHINE-LANG.GITHUB.IO',w,footer*.72)
 const link=document.getElementById('saveCard')
 link.download='Sunshine-'+label+'-'+sky+'.png'
 link.href=out.toDataURL('image/png')
 document.getElementById('postcard').showModal()
}
