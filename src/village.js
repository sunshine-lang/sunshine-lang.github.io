import * as T from 'three'
import {createShop} from './shops.js'
import {createDesk} from './desk.js'
import {createCat} from './cat.js'
import {createPress} from './press.js'
import {createCoast} from './coast.js'
import {addDetails} from './details.js'
import {houses} from './navigation.js'

const V=(...a)=>new T.Vector3(...a),PI=Math.PI,TAU=2*PI
let seed=6785
const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646
const pick=list=>list[Math.floor(rand()*list.length)]
function surface(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h
 paint(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function tiles(){
 return surface(2048,2048,(c,w,h)=>{
   const layer=document.createElement('canvas');layer.width=512;layer.height=512
   const ctx=layer.getContext('2d')
   ctx.fillStyle='#bd9f7b';ctx.fillRect(0,0,512,512)
   for(let y=0;y<16;y++)for(let x=-1;x<9;x++){
     ctx.fillStyle=pick(['#e9cc9f','#e6c399','#efd5ae','#e5c69f','#edd3ad','#eacf9e','#eaca9e'])
     ctx.beginPath();ctx.roundRect(x*64+(y%2)*32,y*32,62.8,30.8,3);ctx.fill()
   }
   for(let i=0;i<41000;i++){ctx.fillStyle=rand()>.55?'#fff3cf44':'#8d785519';ctx.fillRect(rand()*512,rand()*512,1.7,2)}
   const pattern=c.createPattern(layer,'repeat')
   pattern.setTransform(new DOMMatrix().scale(.48,.57))
   c.translate(w/2,h/2);const m=w/52;c.scale(m,m)
   pattern.setTransform(new DOMMatrix().scale(.0105,.0117))
   c.lineJoin=c.lineCap='round'
   const roads=[[[0,-20],[0,23]], [[-24.4,6],[-14,6],[-3,4],[4,4],[15,6],[23,6]],[[0,3],[-7,0]],[[0,3],[7,0]],[[0,-6],[9,-9],[17.6,-11]],[[19,6],[19,-11]], [[-16,6],[-16,-8],[-6,-13]], [[-14,6],[-12,14],[0,17],[10,15],[15,6]]]
   for(const [i,fill] of ['#ae8961','#f6e1bc','#b1916a',pattern].entries()){
     for(const [j,line] of roads.entries()){
       c.beginPath();c.strokeStyle=fill;c.lineWidth=[5.3,3.85,4,4,2.7,2.6,2.6,2.9][j]-[0,.06,.49,.54][i]
       line.forEach(([x,z],k)=>k?c.lineTo(x,z):c.moveTo(x,z));c.stroke()
     }
     c.beginPath();c.fillStyle=fill;c.arc(0,1.45,6.13-[0,.04,.26,.30][i],0,TAU);c.fill()
   }
   // An inlaid compass rose marks the crossroads.
   c.translate(0,2.2)
   for(const [radius,color] of [[2.6,'#986849'],[2.52,'#f5e4bb'],[2.35,'#577872'],[2.08,'#f1dbac']]){
     c.fillStyle=color;c.beginPath();c.arc(0,0,radius,0,TAU);c.fill()
   }
   for(let i=0;i<16;i++){
     c.rotate(PI/8);c.fillStyle='#f8d49b';c.fillRect(-.06,-2.29,.12,.12)
     c.fillStyle=i%2?'#507b74':'#c07447'
     c.beginPath();c.moveTo(0,i%2?-1.47:-1.97);c.lineTo(.19,-.64);c.lineTo(-.19,-.64);c.closePath();c.fill()
   }
   c.fillStyle='#d2823c';c.beginPath();c.arc(0,0,.64,0,TAU);c.fill()
 })
}
export function village(scene,nav){
 const coast=createCoast();scene.add(coast)
 const ground=new T.Mesh(new T.PlaneGeometry(52,52),new T.MeshStandardMaterial({map:tiles(),alphaTest:.42,roughness:.94}))
 ground.rotation.x=-PI/2;ground.position.y=.016;ground.receiveShadow=true;scene.add(ground)
 const props=new T.Group();scene.add(props)
 const batches=new Map(),dummy=new T.Object3D()
 const boxG=new T.BoxGeometry(),leavesG=new T.IcosahedronGeometry(1,1),rockG=new T.IcosahedronGeometry(1,0),branchG=new T.CylinderGeometry(.73,1,1,10),rodG=new T.CylinderGeometry(1,1,1,10)
 const solid=new T.MeshStandardMaterial({roughness:.89,flatShading:true})
 function put(geo,x,y,z,w,h,d,color,ry=0,rz=0,rx=0){
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix()
   if(!batches.has(geo))batches.set(geo,[])
   batches.get(geo).push([dummy.matrix.clone(),color])
 }
 const box=(...args)=>put(boxG,...args),ball=(...args)=>put(leavesG,...args),pole=(x,y,z,r,h,m)=>put(rodG,x,y,z,r,h,r,m)
 function line(a,b,r,m,narrow=false){
   const dir=b.clone().sub(a)
   const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize())
   const e=new T.Euler().setFromQuaternion(q,'YXZ')
   put(narrow?branchG:rodG,...a.clone().lerp(b,.5).toArray(),r,dir.length(),r,m,e.y,e.z,e.x)
 }
 const smap=surface(96,96,c=>{
   const g=c.createRadialGradient(48,48,0,48,48,48)
   g.addColorStop(0,'rgba(45,29,8,.53)');g.addColorStop(.6,'rgba(54,26,20,.22)');g.addColorStop(1,'rgba(64,34,10,0)');c.fillStyle=g;c.fillRect(0,0,96,96)
 })
 const shadowM=new T.MeshBasicMaterial({map:smap,transparent:true,depthWrite:false})
 const patches=[]
 const blob=(x,z,w,d)=>{dummy.position.set(x,.028,z);dummy.rotation.set(-PI/2,0,0);dummy.scale.set(w,d,1);dummy.updateMatrix();patches.push(dummy.matrix.clone())}
 const treePlaces=[],lampPlaces=[],flagPieces=[],clusters=[]
 const trunk='#865035',iron='#214449',oak='#b56a37',cream='#ffdfac',gold='#ca933a'
 const greens=['#608d33','#467e43','#7ea73b','#93ab38','#337149','#6d9c42']
 function tree(x,z,s=1,kind=0){
   nav.disk(x,z,.235*s,5.4*s)
   treePlaces.push([x,z,s,kind])
   blob(x,z,s*4,s*3.5)
   put(branchG,x,s*1.5,z,.235*s,3*s,.235*s,trunk)
   if(kind!==2)for(let b=0;b<4;b++){
     const a=b*1.58+.23
     line(V(x,1.25*s+b*.18*s,z),V(x+Math.cos(a)*s,3.23*s,z+Math.sin(a)*s),.108*s,trunk,true)
   }
   if(kind===2){
     for(let i=0;i<5;i++)ball(x,(2.33+.76*i)*s,z,(.91-i*.126)*s,1.43*s,(.91-i*.126)*s,i%2?'#407445':'#396b43')
     return
   }
   const colors=kind?['#e18b34','#eaa536','#eaba49','#d48729']:greens
   for(let j=0;j<13;j++){
     const a=j*2.4,r=j<9?1.05:.48
     const px=x+Math.cos(a)*s*r,pz=z+Math.sin(a)*s*r,y=s*(3.14+rand()*.52+(j<9?0:1.04)),scale=s*(.75+rand()*.58)
     ball(px,y,pz,scale,scale*.99,scale,pick(colors),a,.25)
     if(Math.abs(x)<13&&z>-10)clusters.push([px,y,pz,scale,kind])
     if(!kind&&j%2===0)for(let k=0;k<3;k++){
       const u=a+rand()*1.9-.9
       ball(px+Math.cos(u)*scale*.93,y-scale*.37,pz+Math.sin(u)*scale*.93,.106*s,.11*s,.106*s,'#ff9220')
     }
   }
 }
 function bush(x,z,s=1,flowers=true){
   const col=pick(greens)
   for(let j=0;j<3;j++)ball(x+(j-1)*s*.42,s*(j===1?.51:.3),z+rand()*.22,s*.58,s*.47,s*.54,col,j*.5)
   if(flowers)for(let i=0;i<9;i++)put(rockG,x+(rand()-.5)*s*1.55,s*(.52+rand()*.28),z+s*(.33+rand()*.24),s*.1,s*.095,s*.1,pick(['#f8b252','#fff3d7','#d85b39']))
 }
 function lamp(x,z,h=3.22){
   nav.disk(x,z,.14,h+.54)
   lampPlaces.push([x,h+.06,z])
   blob(x,z,1.12,1.12);pole(x,h/2,z,.069,h,iron)
   for(const [y,r,l,col] of [[.15,.208,.3,iron],[.36,.131,.28,iron],[.46,.142,.06,gold],[h-.4,.1,.064,gold],[h-.25,.251,.083,iron],[h+.06,.181,.57,'#ffe3a4'],[h+.38,.296,.089,iron]])pole(x,y,z,r,l,col)
   for(const dx of [-.15,.15])for(const dz of [-.15,.15])pole(x+dx,h+.08,z+dz,.024,.62,iron)
   put(branchG,x,h+.5,z,.258,.23,.258,iron);ball(x,h+.654,z,.079,.107,.079,gold)
 }
 function bench(x,z,rot=0){
   const c=Math.cos(rot),s=Math.sin(rot)
   const piece=(dx,y,dz,w,h,d,m)=>box(x+dx*c+dz*s,y,z-dx*s+dz*c,w,h,d,m,rot)
   for(let i=0;i<4;i++)piece(0,.54,i*.17-.259,2.45,.108,.148,oak)
   for(let i=0;i<3;i++)piece(0,.777+i*.164,-.35,2.45,.139,.094,oak)
   for(const side of [-.93,.93]){
     piece(side,.77,0,.061,.075,.78,iron);piece(side,.634,.285,.067,.33,.068,iron)
     piece(side,.806,.006,.113,.055,.794,oak)
     for(let i=0;i<3;i++)piece(side,.777+i*.164,-.295,.04,.04,.02,gold)
     piece(side,.58,-.351,.094,1.16,.09,iron);piece(side,.253,.26,.09,.52,.1,iron);piece(side,.438,0,.091,.09,.76,iron)
   }
   nav.wall(x,z,2.48,.8,rot,1.26);blob(x,z,2.9,1.3)
 }
 // Leave the centre of the promenade open for keyboard and touch movement.
 for(const t of [[-7.96,7.3,1.11],[7.96,7.3,1.1],[5.2,14.6,.9,1],[-5.7,15.5,.99],[-3.14,-7.15,.9,2],[3.2,-7.28,.97,2],[-11.9,3.4,1],[-15.1,-4.95,.92,1],[14.57,-7.15,.8],[15.8,1,.95,1],[14.7,-11.89,.82,2],[-10,-10,1.32],[9.5,-14,1,2],[11.3,-13,1.1,2],[-7.8,-16.8,.82,2],[6.84,-16.4,.9],[2.9,-21,.91,1],[-5.7,-21,.87],[3.2,19.6,.94,2],[-3.52,19.8,.91,2],[-18,2.17,.99],[-17.9,9.3,.97,1],[18.9,9.52,1.18],[11.55,18.1,1,1],[-11.2,18,.9],[-14,14.6,.96],[21.75,.42,1.07],[-20.3,-6.6,1]])tree(...t)
 for(const x of [-1,1]){
   lamp(x*3.53,4.43);lamp(x*3.24,15.48);lamp(x*2.25,-6.98,2.82)
   bench(x*4.7,8.99,-x*1.28)
   for(let j=0;j<3;j++)bush(x*(5.66+j*.97),6.87,.72)
   for(let i=0;i<5;i++)bush(x*(4.06+i*.83),12.76,.72+rand()*.38)
   lamp(x*13,7.88)
 }
 for(let i=0;i<46;i++){
   const a=i*2.4,x=Math.cos(a)*(18+rand()*6),z=Math.sin(a)*(18+rand()*6)
   if(Math.abs(x)>3&&Math.abs(z-6)>2.6&&Math.hypot(x-18,z+14)>4)bush(x,z,.67+rand()*.48)
 }
 for(let i=0;i<490;i++){
   const x=rand()*48-24,z=rand()*48-24
   if(Math.hypot(x,z)>24.5||Math.abs(x)<3.25||Math.abs(z-5)<3.5||Math.hypot(x,z)<7.8||Math.abs(z+10)<1.75||Math.abs(z-15)<2.1||Math.abs(x-19)<2.2||Math.abs(x+16)<2||houses.some(h=>Math.hypot(h.x-x,h.z-z)<5.45))continue
   for(let k=0;k<3;k++){
     const u=x+rand()*.34,v=z+rand()*.33,sz=.075+rand()*.18
     put(rockG,u,sz*.55,v,.06,sz*.7,.04,pick(greens),rand(),rand()*.5)
     if(i%4===0)ball(u,sz*1.27,v,.053,.043,.047,pick(['#ffb445','#fff6d5','#ea6535']))
   }
 }
 // Market bunting, each pennant has physically separate faces.
 function garland(x,z,y,x2,z2,height,count,drop){
   let last
   const palette=['#e95c32','#ffcb55','#fff3d0','#287f82']
   for(let j=0;j<=count;j++){
     const t=j/count
     const pt=V(x+(x2-x)*t,y+(height-y)*t-drop*4*t*(1-t),z+(z2-z)*t)
     if(last){
       line(last,pt,.018,'#544127')
       const a=last.clone().lerp(pt,.14),b=last.clone().lerp(pt,.85),c=a.clone().lerp(b,.5)
       c.y-=.48;c.z+=rand()*.18
       flagPieces.push({a,b,c,color:palette[j%4]})
     }
     last=pt
   }
 }
 for(const s of [-1,1])pole(s*4.32,2.91,3.06,.083,5.82,trunk)
 garland(-4.32,3.06,5.72,4.32,3.06,5.72,15,.86)
 garland(-4.2,-3.1,4.84,4.2,-3.1,4.84,14,.56)
 // Boardwalk and mooring posts.
 for(let i=0;i<29;i++)box(-22.82-i*.423,-.068,6,.41,.178,4,pick(['#b77745','#bc7949','#c58852']))
 for(let i=0;i<6;i++)for(const side of [-1,1]){
   const x=-24.41-2.03*i,z=6+side*1.88
   pole(x,-.44,z,.145,2.77,trunk);pole(x,.795,z,.155,.095,cream)
   if(i<5)box(x-1.015,.604,z,2.05,.078,.08,oak)
 }
 lamp(-22.56,3.77);bench(-20.23,9.53,PI)
 for(let i=0;i<2;i++)pole(-34.64,.31,4.83+2.34*i,.23,.64,iron)
 // Rows of houses beyond the three public buildings.
 function cottage(x,z,a,wall,roof){
   const part=(y,d,w,h,l,m,rx=0)=>box(x+Math.sin(a)*d,y,z+Math.cos(a)*d,w,h,l,m,a,0,rx)
   part(1.86,0,4.4,3.72,3.68,wall)
   part(.255,0,4.46,.51,3.74,'#bda787')
   part(3.28,1.875,4.5,.138,.21,roof)
   part(3.28,-1.875,4.5,.138,.21,roof)
   for(const k of [-2.1,2.1]){
     for(const dz of [1.86,-1.86])box(x+Math.cos(a)*k+Math.sin(a)*dz,1.83,z-Math.sin(a)*k+Math.cos(a)*dz,.155,3.7,.15,roof,a)
   }
   for(const s of [-1,1])part(4.19,1.08*s,4.91,.22,2.65,roof,.54*s)
   part(4.43,0,4.33,.69,1.41,wall);part(3.84,0,4.33,.67,2.86,wall)
   part(1.16,1.891,1,2.15,.13,roof)
   part(2.48,1.994,1.48,.119,.584,roof,.12)
   for(const k of [-1.28,1.28]){
     const xx=x+Math.cos(a)*k+Math.sin(a)*1.877,zz=z-Math.sin(a)*k+Math.cos(a)*1.877
     box(xx,1.84,zz,1.1,1.46,.097,cream,a)
     box(xx+Math.sin(a)*.06,1.84,zz+Math.cos(a)*.06,.916,1.29,.102,'#477079',a)
     box(xx+Math.sin(a)*.135,1.84,zz+Math.cos(a)*.135,.062,1.29,.063,cream,a)
     box(xx+Math.sin(a)*.135,1.96,zz+Math.cos(a)*.135,.914,.068,.063,cream,a)
     box(xx+Math.sin(a)*.18,1.1,zz+Math.cos(a)*.18,1.25,.22,.36,oak,a)
     for(const k of [-.38,0,.38]){
       const bx=xx+Math.sin(a)*.22+Math.cos(a)*k, bz=zz+Math.cos(a)*.22-Math.sin(a)*k
       ball(bx,1.26,bz,.215,.2,.18,'#618640')
       ball(bx,1.36,bz,.135,.126,.147,k?'#e96842':'#f6cb63')
     }
   }
   box(x+1,4.66,z,.53,1.77,.61,wall);box(x+1,5.58,z,.65,.17,.72,roof)
   nav.wall(x,z,4.49,3.92,a);blob(x,z,7,7)
 }
 cottage(-7.51,-16.51,.44,'#ffc590','#ae543c')
 cottage(7.48,-17.1,-.26,'#ffdfb3','#4f7e79')
 cottage(-10.43,10.49,2.41,'#ffd9a7','#bf6234')
 cottage(9.52,10.36,-2.44,'#ffe6bc','#547d8c')
 cottage(-6.85,19.5,PI,'#f6cb81','#b44e34')
 cottage(7.38,19.63,PI,'#f2dbb2','#347b7c')
 cottage(-19.59,-1.58,1.31,'#e5cda9','#ac5936')
 cottage(17.24,-3.69,-1.65,'#f4d589','#b35e3e')
 const detail=addDetails({scene,clusters,treePlaces,lampPlaces,flagPieces,box,ball,pole,put,rockG,blob})
 for(const [geom,entries] of batches){
   const m=new T.InstancedMesh(geom,solid,entries.length)
   entries.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,new T.Color(color))})
   m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();props.add(m)
 }
 const sh=new T.InstancedMesh(new T.PlaneGeometry(),shadowM,patches.length)
 patches.forEach((matrix,i)=>sh.setMatrixAt(i,matrix));props.add(sh)
 const desk=createDesk(),press=createPress(),cat=createCat()
 const shops=houses.map(h=>{
   const shop=createShop(h.id);shop.position.set(h.x,0,h.z);shop.rotation.y=h.a;shop.userData.dest=h.id
   scene.add(shop)
   if(h.id==='valet'){desk.position.set(0,.04,-2.036);desk.rotation.y=.22;shop.add(desk)}
   if(h.id==='sfumato'){press.position.set(0,.04,-1.34);press.rotation.y=-.34;shop.add(press)}
   return shop
 })
 cat.position.set(5.75,.061,5.04);cat.rotation.y=-.72;cat.userData.dest='cat';scene.add(cat)
 const catRug=new T.Mesh(new T.CylinderGeometry(1.05,1.08,.05,32),new T.MeshStandardMaterial({color:'#e7b658'}))
 catRug.position.set(5.75,.033,5.04);catRug.scale.z=.73;catRug.receiveShadow=true;scene.add(catRug)
 return {shops,cat,coast,props,detail,update(t,active){
   detail.update(t)
   cat.userData.update(t,active==='cat')
   press.userData.update(t,active==='sfumato')
   desk.userData.update(t,active==='valet')
   coast.userData.update?.(t)
 }}
}
