import {places,houses} from './navigation.js'
import {berth,buoys} from './waters.js'

export function atlas(walkTo,reset,player,voyage,embark){
 const $=id=>document.getElementById(id), canvas=$('chart'), map=$('map')
 const visited=new Set(),save=!new URLSearchParams(location.search).has('preview')
 try{if(save)for(const id of JSON.parse(localStorage.getItem('sunshine.town.visits.v1')||'[]'))if(places.some(p=>p.id===id))visited.add(id)}catch{}
 const distance=p=>Math.hypot(player.x-p.x,player.z-p.z)
 const s=940/67,cx=524,cz=470
 const routes=[...buoys,berth]
 const marine=routes.map((p,i)=>{
   const b=document.createElement('button')
   b.dataset.harbor=p.id
   b.innerHTML='<i style="--t:'+p.color+'">'+(i===3?'↩':String.fromCharCode(65+i))+'</i><span><b>'+p.title+'</b><small>'+p.note+'</small></span><em></em>'
   b.onclick=()=>{map.close();voyage.go(p)}
   $('destinations').append(b)
   return b
 })
 $('seaRoute').onclick=()=>{map.close();embark()}
 const markers=places.map((p,i)=>{
   const b=document.createElement('button')
   b.dataset.dest=p.id
   b.innerHTML='<i style="--t:'+p.color+'">'+(i+1)+'</i><span><b>'+p.title+'</b><small>'+p.note+'</small></span><em></em>'
   b.onclick=()=>{map.close();walkTo(p)}
   $('destinations').append(b)
   return b
 })
 function update(){
   const afloat=voyage.active
   document.querySelector('.chart').style.background=afloat?'#6eb7c7':''
   canvas.setAttribute('aria-label',afloat?'点浮标或海面自动驾驶':'点目的地自动步行')
   $('progress').textContent=afloat?'海旗　'+voyage.seen.size+' / 3':'足迹　'+visited.size+' / '+places.length
   $('seaRoute').hidden=afloat
   $('spawn').hidden=afloat
   document.querySelector('.maptext h2').textContent=afloat?'选择航向':'想去哪里？'
   document.querySelector('.maptext p').textContent=afloat?'选择浮标自动驾驶，也可以点海面设定航向。靠近海旗即可留下记录。':'点一个地方，我带你走过去。途中随时可以自己接着走。'
   marine.forEach((button,i)=>{
     const b=routes[i]
     button.hidden=!afloat
     button.querySelector('em').textContent=voyage.seen.has(b.id)?'已到访':Math.ceil(Math.hypot(voyage.pos.x-b.x,voyage.pos.z-b.z))+' m'
   })
   markers.forEach((button,i)=>{
     const p=places[i]
     button.hidden=afloat
     button.querySelector('em').textContent=visited.has(p.id)?'已到访':Math.ceil(distance(p))+' m'
   })
 }
 function visit(p){
   if(visited.has(p.id))return false
   visited.add(p.id);update()
   try{if(save)localStorage.setItem('sunshine.town.visits.v1',JSON.stringify([...visited]))}catch{}
   return true
 }
 const layer=document.createElement('canvas');layer.width=layer.height=940
 function drawBase(){
   const c=layer.getContext('2d')
   c.fillStyle='#9bd4d9';c.fillRect(0,0,940,940)
   c.translate(cx,cz);c.scale(s,s)
   function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
   circle(0,0,28,'#afe7e4');circle(0,0,26.8,'#c2eeea');circle(0,0,26,'#eac488');circle(0,0,24.7,'#99bd7a')
   c.fillStyle='#c79453';c.fillRect(-35,4.3,11.8,3.4)
   c.lineJoin='round';c.lineCap='round'
   for(const pts of [[[0,-20],[0,23]],[[-24,6],[-10,6],[0,4],[14,6],[23,6]],[[0,4],[-8.7,-1.65]],[[0,4],[8.7,-1.65]],[[0,-6],[17.7,-11],[19,6]],[[-6,-13],[-16,-8],[-16,6]],[[-14,6],[-12,14],[0,17],[10,15],[15,6]]]){
     c.beginPath();c.strokeStyle='#f7e6b9';c.lineWidth=pts.length===2?3:2.6
     pts.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));c.stroke()
   }
   circle(0,1.4,6,'#f7e6b9')
   for(const h of houses){
     c.save();c.translate(h.x,h.z);c.rotate(-h.a)
     c.fillStyle=places.find(p=>p.id===h.id).color;c.fillRect(-4,-3.25,8,6.5)
     c.fillStyle='#FFFFFF46';c.fillRect(-4,-3.25,8,3.25);c.restore()
   }
   for(const [x,z] of [[-19,0],[13,-2],[5,-19],[11,13],[-12,10],[-5,19],[7,20],[-7,-18]])circle(x,z,1.85,'#578653')
   circle(18,-14,1.95,'#b55139');circle(18,-14,1.2,'#fff8dd')
 }
 drawBase()
 function oceanView(el){
   const c=el.getContext('2d'),scale=el.width/940,mini=el!==canvas
   c.setTransform(scale,0,0,scale,0,0)
   c.fillStyle='#6eb7c7';c.fillRect(0,0,940,940)
   c.save();c.translate(470,470)
   c.fillStyle='#9bd4d9';c.beginPath();c.arc(0,0,410,0,Math.PI*2);c.fill()
   c.save();c.clip()
   c.drawImage(layer,-cx*8.5/s,-cz*8.5/s,940*8.5/s,940*8.5/s)
   c.restore()
   c.lineWidth=2;c.strokeStyle='#fff7de9c';c.setLineDash([6,12])
   c.beginPath();c.arc(0,0,326,0,Math.PI*2);c.stroke()
   c.setLineDash([])
   c.lineCap='round';c.lineJoin='round'
   const x=voyage.pos.x*8.5,z=voyage.pos.z*8.5
   if(voyage.route.length){
     c.beginPath();c.moveTo(x,z)
     for(const p of voyage.route)c.lineTo(p.x*8.5,p.z*8.5)
     c.strokeStyle='#fff9db';c.lineWidth=mini?14:8;c.stroke()
   }
   routes.forEach((p,i)=>{
     c.fillStyle=p.color;c.beginPath();c.arc(8.5*p.x,8.5*p.z,mini?45:31,0,Math.PI*2);c.fill()
     c.strokeStyle='white';c.lineWidth=mini?9:4;c.stroke()
     c.fillStyle='white';c.textBaseline='middle';c.textAlign='center';c.font='bold '+(mini?51:35)+'px system-ui'
     c.fillText(i===3?'↩':voyage.seen.has(p.id)?'✓':String.fromCharCode(65+i),8.5*p.x,8.5*p.z)
   })
   c.translate(x,z);c.rotate(voyage.bearing)
   if(mini)c.scale(1.5,1.5)
   c.beginPath();c.moveTo(0,-32);c.lineTo(19,21);c.lineTo(-19,21);c.closePath()
   c.lineWidth=7;c.strokeStyle='#fff';c.stroke();c.fillStyle='#ea6929';c.fill()
   c.restore()
 }
 function draw(el,yaw,trail=[]){
   if(voyage.active){
     $('progress').textContent='海旗　'+voyage.seen.size+' / 3'
     oceanView(el);return
   }
   const c=el.getContext('2d'),k=el.width/940,mini=el!==canvas
   c.setTransform(k,0,0,k,0,0);c.drawImage(layer,0,0)
   c.lineCap='round';c.lineJoin='round'
   if(trail.length){
     c.beginPath();c.moveTo(cx+player.x*s,cz+player.z*s)
     for(const p of trail)c.lineTo(cx+p.x*s,cz+p.z*s)
     c.lineWidth=15;c.strokeStyle='#fff';c.stroke()
     c.lineWidth=8;c.strokeStyle='#cc512a';c.stroke()
   }
   for(const [i,p] of places.entries()){
     const px=cx+p.x*s,pz=cz+p.z*s
     c.beginPath();c.arc(px,pz,mini?40:30,0,Math.PI*2)
     c.fillStyle=p.color;c.fill();c.strokeStyle='#fffdec';c.lineWidth=mini?9:6;c.stroke()
     c.fillStyle='white';c.textAlign='center';c.textBaseline='middle';c.font='700 '+(mini?49:35)+'px system-ui'
     c.fillText(visited.has(p.id)?'✓':String(i+1),px,pz)
   }
   c.save();c.translate(cx+player.x*s,cz+player.z*s);c.rotate(yaw)
   const f=mini?1.66:1;c.scale(f,f)
   c.beginPath();c.moveTo(0,-29);c.lineTo(19,20);c.lineTo(0,12);c.lineTo(-19,20);c.closePath()
   c.fillStyle='#ff601c';c.strokeStyle='white';c.lineWidth=8;c.stroke();c.fill();c.restore()
   c.fillStyle='#214e52';c.font='700 '+(mini?56:39)+'px Georgia';c.textAlign='center';c.fillText('N',mini?473:832,mini?53:91)
 }
 function open(yaw,trail){
   update();map.showModal();map.scrollTop=0;draw(canvas,yaw,trail)
 }
 canvas.onclick=e=>{
   const b=canvas.getBoundingClientRect()
   const px=(e.clientX-b.left)/b.width*940,pz=(e.clientY-b.top)/b.height*940
   if(voyage.active){
     const x=(px-470)/8.5,z=(pz-470)/8.5
     const dest=routes.find(p=>Math.hypot(p.x-x,p.z-z)<4.4)
     if(dest||Math.hypot(x,z)>28&&Math.hypot(x,z)<48){map.close();voyage.go(dest||{x,z})}
     return
   }
   const x=(px-cx)/s,z=(pz-cz)/s
   const at=places.find(p=>Math.hypot(p.x-x,p.z-z)<3.1)
   if(at){map.close();walkTo(at)}
   else if(Math.hypot(x,z)<25){map.close();walkTo({x,z})}
 }
 $('spawn').onclick=()=>{map.close();reset()}
 update()
 return {visited,visit,draw,open,update}
}
