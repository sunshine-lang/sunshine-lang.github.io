import {places,houses} from './navigation.js'

export function atlas(walkTo,reset,player){
 const $=id=>document.getElementById(id), canvas=$('chart'), map=$('map')
 const visited=new Set(),save=!new URLSearchParams(location.search).has('preview')
 try{if(save)for(const id of JSON.parse(localStorage.getItem('sunshine.town.visits.v1')||'[]'))if(places.some(p=>p.id===id))visited.add(id)}catch{}
 const distance=p=>Math.hypot(player.x-p.x,player.z-p.z)
 const s=940/67,cx=524,cz=470
 const markers=places.map((p,i)=>{
   const b=document.createElement('button')
   b.dataset.dest=p.id
   b.innerHTML='<i style="--t:'+p.color+'">'+(i+1)+'</i><span><b>'+p.title+'</b><small>'+p.note+'</small></span><em></em>'
   b.onclick=()=>{map.close();walkTo(p)}
   $('destinations').append(b)
   return b
 })
 function update(){
   $('progress').textContent='足迹　'+visited.size+' / '+places.length
   markers.forEach((button,i)=>{
     const p=places[i]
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
 function draw(el,yaw,trail=[]){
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
   const x=((e.clientX-b.left)/b.width*940-cx)/s,z=((e.clientY-b.top)/b.height*940-cz)/s
   const at=places.find(p=>Math.hypot(p.x-x,p.z-z)<3.1)
   if(at){map.close();walkTo(at)}
   else if(Math.hypot(x,z)<25){map.close();walkTo({x,z})}
 }
 $('spawn').onclick=()=>{map.close();reset()}
 update()
 return {visited,visit,draw,open}
}
