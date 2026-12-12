import * as T from 'three'
import {makeNavigation,houses,places,localToMap,start} from './navigation.js'
import {village} from './village.js'
import {createWalker} from './walker.js'
import {atlas} from './map.js'
import {harbor} from './harbor.js'
import {berth,buoys,waterHazard} from './waters.js'
import {atmosphere,makeCard} from './atmosphere.js'
import {ambience} from './ambience.js'
import {finish} from './finish.js'

const $=id=>document.getElementById(id)
const canvas=$('world'),V=(...xyz)=>new T.Vector3(...xyz)
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
const scene=new T.Scene(),cam=new T.PerspectiveCamera(57,1,.055,265)
scene.background=new T.Color(0xbfe9f6)
scene.fog=new T.Fog(0xd9eee9,31,111)
const light=new T.HemisphereLight(0xfffbf1,0xffddb3,1.88)
const sun=new T.DirectionalLight(0xffedcf,2.07)
sun.position.set(-25,30,15)
sun.castShadow=true
sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-29,right:29,top:27,bottom:-27,near:.5,far:95})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.normalBias=.035;sun.shadow.bias=-.00038;sun.shadow.radius=2.5
const rim=new T.DirectionalLight(0xe5f7ff,.52);rim.position.set(7,12,-12)
const interior=new T.PointLight(0xffd598,0,6)
scene.add(light,sun,rim,interior)
const nav=makeNavigation()
const town=village(scene,nav)
const actor=createWalker()
const shadowAt=new T.Vector3(Infinity,Infinity,Infinity)
let shadowActor=false
scene.add(actor)
const blob=document.createElement('canvas');blob.width=blob.height=96
const ctx=blob.getContext('2d'),shade=ctx.createRadialGradient(48,48,0,48,48,47)
shade.addColorStop(0,'#501e0d9c');shade.addColorStop(.48,'#51190557');shade.addColorStop(1,'#35150700')
ctx.fillStyle=shade;ctx.fillRect(0,0,96,96)
const actorShade=new T.Mesh(new T.PlaneGeometry(1.23,1.04),new T.MeshBasicMaterial({map:new T.CanvasTexture(blob),transparent:true,depthWrite:false}))
actorShade.rotation.x=-Math.PI/2
scene.add(actorShade)
const flag=new T.Mesh(new T.RingGeometry(.26,.355,36),new T.MeshBasicMaterial({color:0xfffbde,side:T.DoubleSide,transparent:true}))
flag.rotation.x=-Math.PI/2;scene.add(flag)
const player={...start}
const voyage=harbor(scene,toast,disembark)
const weather=atmosphere({scene,town,renderer,light,sun,rim})
const render=finish(renderer,scene,cam)
const environment=ambience(scene,weather,toast)
const pier=places.find(p=>p.id==='pier')
const map=atlas(walkTo,reset,player,voyage,()=>near===pier?board():walkTo({...pier,embark:true,title:'码头出海'}))
const keys=new Set(),clamp=T.MathUtils.clamp
const distance=p=>Math.hypot(p.x-player.x,p.z-player.z)
const lerpAngle=(x,y,t)=>x+Math.atan2(Math.sin(y-x),Math.cos(y-x))*t
const touch={x:0,y:0,run:false}
const openDialog=()=>document.querySelector('dialog[open]')
let elevated=false,saveAngles=null
let yaw=0,pitch=.012,zoom=5.34,arm=5.34,firstPerson=false,room=null,near=null,face=Math.PI
let speed=0,height=0,lift=0,elapsed=0,attention=0,secondsSinceLook=10
let trail=[],goal=null,noticeTimer=0,helpUsed=false,tripDir=null
const goNames={valet:'回放 Valet 运行记录',sfumato:'拆解 Sfumato 图文',library:'阅读开发手记',cat:'摸摸橘猫',tower:'探访东岸灯塔',pier:'查看开源贡献'}
function toast(text,time=2600){
 clearTimeout(noticeTimer);$('toast').textContent=text;$('toast').hidden=false
 noticeTimer=setTimeout(()=>$('toast').hidden=true,time)
}
function used(){
 if(!helpUsed){helpUsed=true;$('tips').classList.add('used')}
}
function cancelTrip(){
 voyage.cancel()
 trail=[];goal=null;tripDir=null;$('trip').hidden=true
}
function walkTo(p){
 if(elevated)descend()
 used();cancelTrip();trail=nav.route(player,p)
 if(!trail.length){toast('这条路走不通，试试旁边的空地。');return}
 goal=p;secondsSinceLook=10
 $('trip').hidden=false
 $('cancelTrip').querySelector('span').textContent='前往'+(goal.title||'标记处')
 flag.position.set(trail.at(-1).x,.069,trail.at(-1).z)
}
function reset(){
 if(voyage.active)voyage.land()
 if(elevated)descend()
 cancelTrip();clearInput()
 Object.assign(player,start);height=lift=speed=0;yaw=0;face=Math.PI;pitch=.012;zoom=arm=5.34
 firstPerson=false;$('viewText').textContent='第一人称';room=null
}
function freeze(){
 clearInput();$('toast').hidden=true
}
function board(){
 if(near!==pier||voyage.active||openDialog())return
 freeze();cancelTrip();used();voyage.board()
 firstPerson=false;near=null
 yaw=voyage.bearing;pitch=.24
 $('game').classList.add('afloat')
 $('area').textContent='西岸航道'
 $('launch').hidden=true;$('prompt').hidden=false;$('seaPanel').hidden=false
 $('act').querySelector('span').textContent='自动返航'
 $('run').textContent='加速'
 map.update()
}
function disembark(){
 freeze();cancelTrip()
 Object.assign(player,{x:pier.x,z:pier.z})
 face=Math.PI/2;yaw=Math.PI/2;pitch=.075;near=null;speed=height=lift=0
 $('game').classList.remove('afloat')
 $('seaPanel').hidden=true;$('run').textContent='跑'
 $('viewText').textContent='第一人称'
 map.update();toast('已靠岸，欢迎回到小镇。')
}
function snapshot(){
 if(openDialog())return
 freeze()
 render(weather.isDusk)
 makeCard(canvas,$('area').textContent,weather.state,voyage.seen.size)
}
$('camera').onclick=snapshot
$('launch').onclick=board
$('climb').onclick=()=>{
  $('tower').close()
  saveAngles=[yaw,pitch];elevated=true;yaw=-2.17;pitch=.34
  $('game').classList.add('overlook')
  $('area').textContent='灯塔观景台';$('act').querySelector('span').textContent='回到地面'
  toast('拖动画面，环顾海湾')
 }
function descend(){
  if(!elevated)return
  elevated=false;[yaw,pitch]=saveAngles
  $('game').classList.remove('overlook')
  $('act').querySelector('span').textContent=goNames.tower
}
function interact(){
 if(voyage.active){
   if(voyage.target===berth){voyage.cancel();return}
   freeze()
   if(Math.hypot(voyage.pos.x-berth.x,voyage.pos.z-berth.z)<2.75)voyage.land()
   else voyage.go(berth)
   return
 }
 if(elevated){descend();return}
 if(!near||openDialog())return
 freeze();cancelTrip()
 if(near.id==='cat'){attention=4.6;toast('喵！橘猫醒了，正看着你。');return}
 window.showWork(near.id)
}
function profileMap(){
 if(openDialog())return
 freeze();map.open(yaw,trail)
}
function help(){if(openDialog())return;freeze();$('controls').showModal()}
function setView(){
 if(voyage.active)return
 if(elevated)descend()
 firstPerson=!firstPerson;$('viewText').textContent=firstPerson?'第三人称':'第一人称'
 pitch=firstPerson?.04:.012
 toast(firstPerson?'第一人称视角':room?'走出门后恢复跟随视角':'第三人称视角',1400)
}
$('mapBtn').onclick=$('minimap').onclick=profileMap
$('help').onclick=$('guide').onclick=$('tips').onclick=help
$('guideMap').onclick=()=>{$('controls').close();profileMap()}
$('act').onclick=interact
$('view').onclick=setView
$('cancelTrip').onclick=cancelTrip
function jump(){if(!voyage.active&&!elevated&&!height&&lift===0){lift=5.45;used()}}
function clearInput(){
 keys.clear();touch.x=touch.y=0;stickId=null;$('stick').firstElementChild.style.transform=''
 dragging=null
}
const movement=['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown']
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return
 if(openDialog()){
   if(e.code==='KeyM'&&$('map').open){e.preventDefault();$('map').close()}
   return
 }
 if(!e.repeat&&environment.handleKey(e))return
 if(e.code==='Space'&&e.target.closest?.('.climate'))return
 if(movement.includes(e.code)){e.preventDefault();cancelTrip();used()}
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)jump()}
 keys.add(e.code)
 if(e.repeat)return
 if(e.code==='KeyT')weather.change()
 if(e.code==='KeyP')snapshot()
 if(e.code==='KeyB')board()
 if(e.code==='KeyM')profileMap()
 if(e.code==='KeyV')setView()
 if(e.code==='KeyH')help()
 if(e.code==='KeyE')interact()
 if(e.code==='Escape'){cancelTrip();descend()}
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',clearInput)
document.addEventListener('visibilitychange',clearInput)
let stickId=null,dragging=null
const stick=$('stick')
function moveStick(e){
 const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=r.top+r.height/2-e.clientY
 const limit=r.width*.36,m=Math.max(limit,Math.hypot(x,z))
 touch.x=x/m;touch.y=z/m
 stick.firstElementChild.style.transform='translate('+touch.x*limit+'px,'+(-touch.y*limit)+'px)'
}
stick.onpointerdown=e=>{cancelTrip();used();stickId=e.pointerId;stick.setPointerCapture(stickId);moveStick(e)}
stick.onpointermove=e=>{if(stickId===e.pointerId)moveStick(e)}
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{
 if(stickId===e.pointerId){touch.x=touch.y=0;stickId=null;stick.firstElementChild.style.transform=''}
}
$('jump').onpointerdown=jump
$('run').onclick=()=>{touch.run=!touch.run;$('run').setAttribute('aria-pressed',touch.run)}
const ray=new T.Raycaster(), ndc=new T.Vector2(),plane=new T.Plane(V(0,1,0),-.04)
const seaPlane=new T.Plane(V(0,1,0),1)
const clickTargets=[...town.shops,town.cat,voyage.craft,town.coast.getObjectByName('lighthouse')].filter(Boolean)
function tap(x,y){
 ndc.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(ndc,cam)
 if(voyage.active){
   const hit=ray.intersectObjects(voyage.flags,true)[0]
   if(hit){
     let part=hit.object
     while(part&&!voyage.flags.includes(part))part=part.parent
     const mark=buoys[voyage.flags.indexOf(part)]
     if(mark){voyage.go(mark);return}
   }
   const water=ray.ray.intersectPlane(seaPlane,V())
   if(water){
     const r=Math.hypot(water.x,water.z)
     if(Math.hypot(water.x-berth.x,water.z-berth.z)<5)voyage.go(berth)
     else if(r>27){
       // A click near the horizon can intersect the mathematical plane
       // kilometres behind visible water. Aim along that ray as far as we see.
       const visible=ray.ray.at(Math.min(water.distanceTo(cam.position),cam.far),V())
       voyage.go({x:visible.x,z:visible.z})
     }
     else toast('要上岸，请点「自动返航」。')
   }
   return
 }
 const ground=ray.ray.intersectPlane(plane,V())
 const hit=ray.intersectObjects(clickTargets,true)[0]
 let kind,object=hit?.object
 while(object&&!kind){
   kind=object.userData.dest||(object.name==='lighthouse'?'tower':object===voyage.craft?'boat':null)
   object=object.parent
 }
 if(kind==='boat'){if(near===pier)board();else walkTo({...pier,embark:true,title:'码头出海'});return}
 if(kind){
   if(near?.id===kind&&(!room||hit.point.y>.4)){interact();return}
   if(!room){walkTo(places.find(t=>t.id===kind));return}
 }
 if(ground&&Math.hypot(ground.x,ground.z)<36)walkTo({x:ground.x,z:ground.z})
}
canvas.onpointerdown=e=>{
 if(dragging||e.button!==0)return
 canvas.focus({preventScroll:true})
 canvas.setPointerCapture(e.pointerId)
 dragging={x:e.clientX,y:e.clientY,dx:0,dy:0,id:e.pointerId}
}
canvas.onpointermove=e=>{
 if(!dragging||dragging.id!==e.pointerId)return
 const dx=e.clientX-dragging.x,dy=e.clientY-dragging.y
 dragging.x=e.clientX;dragging.y=e.clientY;dragging.dx+=Math.abs(dx);dragging.dy+=Math.abs(dy)
 if(dragging.dx+dragging.dy>7)used()
 const factor=e.pointerType==='touch'?.0065:.0046
 yaw-=dx*factor;pitch=clamp(pitch-dy*factor,-.64,1.01)
 secondsSinceLook=0
}
canvas.onpointerup=e=>{
 if(dragging?.id!==e.pointerId)return
 if(!elevated&&dragging.dx+dragging.dy<7)tap(e.clientX,e.clientY)
 dragging=null
}
canvas.onlostpointercapture=canvas.onpointercancel=()=>{dragging=null}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.addEventListener('wheel',e=>{
 e.preventDefault();zoom=clamp(zoom+e.deltaY*.006,2.15,7.4)
},{passive:false})
const markers=places.map((p,i)=>{
 const b=document.createElement('button')
 b.className='landmark';b.style.setProperty('--t',p.color)
 b.setAttribute('aria-label','步行前往'+p.title);b.dataset.where=p.id
 b.innerHTML='<svg aria-hidden="true"><use href="#'+p.icon+'"/></svg><span>'+['Valet 工坊','Sfumato 印刷店','灯塔书屋','东岸灯塔','西岸码头','橘猫'][i]+'</span>'
 b.onclick=()=>walkTo(p);$('landmarks').append(b)
 let at=i<3?localToMap(houses[i],0,3.18):p
 return {el:b,pos:V(at.x,[6.64,6.84,11.4,8.1,1.84,1.41][i],at.z),p}
})
const seaLabels=buoys.map((b,i)=>{
 const el=document.createElement('button')
 el.className='landmark';el.style.setProperty('--t',b.color)
 el.textContent=String.fromCharCode(65+i)+' · '+b.title
 el.onclick=()=>voyage.go(b);el.hidden=true;$('landmarks').append(el)
 return {el,pos:V(b.x,3.2,b.z),b}
})
function labels(){
 const slots=[]
 for(const {el,pos,b} of seaLabels){
   const q=pos.clone().project(cam),x=(q.x+1)*.5*innerWidth,y=(1-q.y)*.5*innerHeight
   el.hidden=!voyage.active||q.z>1||q.z<0||x<59||x>innerWidth-59||y<106||y>innerHeight*.72||slots.some(pt=>Math.abs(x-pt.x)<130&&Math.abs(y-pt.y)<42)
   if(!el.hidden){
     slots.push({x,y})
     el.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-100%)'
     el.classList.toggle('seen',voyage.seen.has(b.id))
   }
 }
 for(const {el,pos,p} of markers){
   let show=!voyage.active&&!elevated&&!room&&near!==p&&distance(p)<(p.id==='cat'?4.95:p.id==='tower'?19:32)&&(!goal||goal.id===p.id)
   const q=pos.clone().project(cam),x=(q.x+1)*.5*innerWidth,y=(1-q.y)*.5*innerHeight
   const w=innerWidth<650?54:75
   if(q.z>1||q.z<0||x<w||x>innerWidth-w||y<97||y>innerHeight*.79)show=false
   if(show&&slots.some(pt=>Math.abs(x-pt.x)<w*1.95&&Math.abs(y-pt.y)<45))show=false
   el.hidden=!show
   if(show){
     slots.push({x,y})
     el.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) translate(-50%,-100%)'
     el.classList.toggle('seen',map.visited.has(p.id))
   }
 }
}
const down=(a,b)=>+(keys.has(a)||keys.has(b))
function step(dt){
 secondsSinceLook+=dt;attention=Math.max(0,attention-dt)
 if(keys.has('KeyQ')||keys.has('KeyR')){yaw+=dt*1.94*(+keys.has('KeyR')-keys.has('KeyQ'));secondsSinceLook=0}
 if(elevated){
   yaw+=dt*1.5*(down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'))
   pitch=clamp(pitch+dt*(down('KeyS','ArrowDown')-down('KeyW','ArrowUp')),-.57,.98)
   return
 }
 const f=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')+touch.y
 const right=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+touch.x
 if(voyage.active){
   voyage.move(dt,clamp(f,-1,1),clamp(right,-1,1),keys.has('ShiftLeft')||keys.has('ShiftRight')||touch.run)
   if(!voyage.active)return
   if(!dragging&&(Math.abs(f)+Math.abs(right)>.06||voyage.target)&&secondsSinceLook>.96){
     yaw=lerpAngle(yaw,voyage.bearing,1-Math.exp(-dt*4.8))
     pitch=T.MathUtils.damp(pitch,.24,2.7,dt)
   }
   return
 }
 let dx=f*Math.sin(yaw)+right*Math.cos(yaw),dz=-f*Math.cos(yaw)+right*Math.sin(yaw)
 let amount=Math.min(1,Math.hypot(dx,dz))
 let run=keys.has('ShiftLeft')||keys.has('ShiftRight')||touch.run
 if(trail.length){
   while(trail.length&&distance(trail[0])<.066)trail.shift()
   if(trail.length){
     dx=trail[0].x-player.x;dz=trail[0].z-player.z;amount=1;run=!room
     tripDir=Math.atan2(dx,-dz)
     if(secondsSinceLook>1.5){
       const arriving=trail.length===1&&goal?.id&&distance(goal)<1.7
       yaw=lerpAngle(yaw,arriving?goal.face:tripDir,1-Math.exp(-dt*(arriving?14:6.4)))
       const finalPitch=goal?.id==='cat'?.53:goal?.id==='tower'?-.19:goal?.id==='valet'?-.082:goal?.id==='sfumato'?-.016:.11
       pitch=T.MathUtils.damp(pitch,arriving?finalPitch:room?.07:.132,arriving?14:6,dt)
     }
   }else{
     if(goal?.id&&secondsSinceLook>1.5)face=Math.PI-goal.face
     if(goal?.embark&&near===pier){board();return}
     cancelTrip();speed=0
   }
 }
 const len=Math.hypot(dx,dz)
 if(len>0){dx/=len;dz/=len}
 speed=T.MathUtils.damp(speed,amount*(run?6.2:3.6),19,dt)
 if(len>0)face=lerpAngle(face,Math.atan2(dx,dz),1-Math.exp(-dt*16))
 let dist=Math.min(speed*dt,trail.length?len:2)
 const oldX=player.x,oldZ=player.z
 if(!nav.blocked(player.x+dx*dist,player.z))player.x+=dx*dist
 if(!nav.blocked(player.x,player.z+dz*dist))player.z+=dz*dist
 const actual=Math.hypot(player.x-oldX,player.z-oldZ)
 if(trail.length&&dist>.01&&actual<.0001){cancelTrip();toast('前面有障碍，换个角度试试。')}
 lift-=dt*14;height+=lift*dt
 if(height<=0){height=0;lift=0}
 room=nav.inside(player.x,player.z)
 if(room&&height>.85){height=.85;lift=Math.min(lift,0)}
 actor.position.set(player.x,(room?.047:.031)+height,player.z)
 actor.rotation.y=face;actor.userData.update(elapsed,dt?actual/dt:0,height>.06)
 actorShade.position.set(player.x,room?.059:.043,player.z)
 actorShade.material.opacity=1-height*.62
 const next=places.find(p=>houses.some(h=>h.id===p.id)?(p.id===room?.id&&distance(p)<3.2):distance(p)<(p.id==='pier'?2.75:2.15))
 if(next!==near){
   near=next
   $('prompt').hidden=!near
   $('launch').hidden=near!==pier
   if(near){
     used();$('act').querySelector('span').textContent=goNames[near.id]
     if(map.visit(near))toast(map.visited.size===6?'六处足迹都收集到了，谢谢你来逛小镇！':'新足迹 · '+near.title,1900)
   }
 }
 const area=room?places.find(p=>p.id===room.id).title:player.x<-22?'西岸码头':player.x>13&&player.z<-6?'东岸灯塔':Math.hypot(player.x,player.z)>20?'环岛海岸':player.z<-5?'书屋小径':'海风广场'
 if($('area').textContent!==area)$('area').textContent=area
}
function camera(dt){
 const sin=Math.sin(yaw),cos=Math.cos(yaw),tilt=Math.cos(pitch),dy=Math.sin(pitch)
 if(voyage.active){
   actor.visible=true;actorShade.visible=false
   const dist=zoom+2.3,angle=clamp(pitch,.085,.95)
   // Lift the boom when a reef or a sail would occlude the helm.
   let reach=dist*Math.cos(angle)
   for(let k=1.25;k<reach;k+=.28){
     const obstacle=waterHazard(voyage.pos.x-sin*k,voyage.pos.z+cos*k,0)
     if(obstacle&&obstacle!=='浮标'&&obstacle!=='码头'){reach=k;break}
   }
   cam.position.set(voyage.pos.x-sin*reach,.7+Math.sqrt(dist*dist-reach*reach),voyage.pos.z+cos*reach)
   cam.lookAt(voyage.pos.x,.7,voyage.pos.z)
   cam.updateMatrixWorld()
   return
 }
 // Pull the camera forward before it can cross a wall, and enter eye-level view indoors.
 if(elevated){
   actor.visible=false;actorShade.visible=false
   cam.position.set(18+sin*1.75,10.91,-14-cos*1.75)
   cam.lookAt(cam.position.x+sin*tilt,cam.position.y-dy,cam.position.z-cos*tilt)
   cam.updateMatrixWorld();return
 }
 actorShade.visible=true
 const eye=firstPerson||!!room
 const base=1.88+height*.76
 let max=eye?0:zoom
 if(!eye)for(const house of houses){
   const x=player.x-house.x,z=player.z-house.z,c=Math.cos(house.a),s=Math.sin(house.a)
   const front=s*x+c*z
   if(front>3.2&&front<5.5&&Math.abs(c*x-s*z)<1.3)max=Math.min(max,(front-3.2)*2.32)
 }
 for(let k=.12;k<max;k+=.105){
   const x=player.x-sin*k*tilt,z=player.z+cos*k*tilt,y=base+k*dy
   if(y<.26||nav.blocked(x,z,.128,y)||nav.inside(x,z)){max=Math.max(0,k-.12);break}
 }
 arm=Math.min(max,T.MathUtils.damp(arm,max,7,dt))
 actor.visible=arm>1.33
 const chin=T.MathUtils.lerp(1.69+height,base,clamp(arm/1.36,0,1))
 cam.position.set(player.x-sin*arm*tilt,chin+arm*dy,player.z+cos*arm*tilt)
 cam.lookAt(cam.position.x+sin*tilt,cam.position.y-dy,cam.position.z-cos*tilt)
 cam.updateMatrixWorld()
}
function resize(){
 const ratio=Math.min(window.devicePixelRatio,1.65,Math.sqrt(2080000/(innerWidth*innerHeight)))
 renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false)
 cam.aspect=innerWidth/innerHeight
 cam.fov=cam.aspect<.82?72:cam.aspect<1.32?63:56
 cam.updateProjectionMatrix()
}
window.addEventListener('resize',resize)
resize()
let last=performance.now(),lastHUD=-1
function animate(now){
 requestAnimationFrame(animate)
 const dt=Math.max(.001,Math.min(.095,(now-last)/1000));last=now
 if(document.hidden)return
 const paused=!!openDialog()
 environment.audio(now,elapsed,paused)
 if(paused)return
 elapsed+=dt
 const count=Math.ceil(dt/.0167)
 for(let i=0;i<count;i++)step(dt/count)
 weather.update(dt)
 if(room){
   const lamp=localToMap(room,-.5,.18)
   interior.position.set(lamp.x,3.22,lamp.z)
 }
 interior.intensity=T.MathUtils.damp(interior.intensity,room?(weather.isDusk?5.8:3.4):0,7,dt)
 voyage.update(elapsed,actor)
 camera(dt)
 // Rebuild the cached map when the walker's actual shadow moves. Hide
 // off-island actors from this pass (the water uses its own shading).
 const casting=actor.visible&&!voyage.active
 if(casting!==shadowActor || (casting&&actor.position.distanceToSquared(shadowAt)>.085**2)){
   renderer.shadowMap.needsUpdate=true
   shadowAt.copy(actor.position);shadowActor=casting
 }
 town.coast.userData.follow(cam)
 town.update(elapsed,attention>0?'cat':near?.id,weather.state)
 environment.update(elapsed,cam,player,voyage.active,!!room,render.fine)
 flag.visible=trail.length>0
 flag.material.opacity=.76+Math.sin(elapsed*5)*.22
 render(weather.isDusk)
 labels()
 if(elapsed-lastHUD>.085){
   if(voyage.active){
     const back=voyage.target===berth
     const docked=Math.hypot(voyage.pos.x-berth.x,voyage.pos.z-berth.z)<2.75
     $('trip').hidden=!voyage.target||back
     if(!$('trip').hidden)$('cancelTrip').querySelector('span').textContent='驶向'+(voyage.target.title||'标记处')
     $('act').querySelector('span').textContent=back?'取消返航':docked?'靠岸下船':'自动返航'
     $('area').textContent=$('seaTitle').textContent
   }
   map.draw($('radar'),yaw,trail);lastHUD=elapsed
   $('game').dataset.location=voyage.active?'sea':room?.id||near?.id||'street'
 }
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();window.failTown()})
animate(last)
$('loading').hidden=true;$('hud').hidden=false;canvas.focus({preventScroll:true})
