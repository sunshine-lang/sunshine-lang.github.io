import * as T from 'three'
import {reefs,sailboats} from './offshore.js'

const {sin,cos,atan2,hypot}=Math
const smooth=T.MathUtils.smoothstep

// Model space is beak-forward (+Z). Save lengths either side of the wrist so
// the outer feathers can lag behind the elbow without stretching the wing.
function model(){
 const points=[]
 function face(color,a,b,c,wing=false){
   const rgb=new T.Color(color)
   for(const [x,y,z] of [a,b,c]){
     const outer=wing?Math.max(0,Math.abs(x)-.45):0
     points.push({x,y,z,rgb,inner:wing?Math.abs(x)-outer:0,outer})
   }
 }
 return {points,face}
}

function bird(gull){
 const {points,face}=model()
 const back=gull?0xe8efe9:0x25405a,tip=gull?0x293d53:0x192e42
 const breast=gull?0xfffaed:0xecc6a1,feathers=gull?0xb8cbe0:0x344e64
 const head=[0,.04,.32],rump=[0,0,-.31],top=[0,.107,.14],belly=[0,-.088,.035]
 for(const s of [-1,1]){
   const side=[s*.09,.008,.105]
   face(back,head,top,side);face(back,side,top,rump)
   face(breast,head,side,belly);face(breast,side,rump,belly)
   face(gull?0xffac34:tip,[0,.037,.43],[0,.087,.255],[.057*s,.005,.252])
   face(back,rump,[s*.045,0,-.14],[s*.153,.035,gull?-.426:-.665])
   if(gull)face(feathers,rump,[s*.153,.035,-.426],[0,.04,-.47])
   const a=[0,0,.15],b=[0,0,-.123],c=[s*.45,0,.208],d=[s*.45,0,-.094]
   const e=[s*.76,0,.04],f=[s*.74,0,-.125]
   face(gull?breast:back,a,b,c,true);face(feathers,b,c,d,true)
   face(back,c,d,e,true);face(feathers,d,e,f,true)
   face(tip,e,f,[s,.005,gull?-.185:-.34],true)
   face(tip,f,[s*.942,.005,-.25],[s*.70,0,-.10],true)
 }
 return points
}

function butterfly(bright,shade){
 const {points,face}=model(),ink=0x392c42
 for(const s of [-1,1]){
   const a=[0,0,.2],b=[0,0,-.18],c=[s*.61,0,.62],d=[s*.9,0,.43]
   const e=[s*.76,0,-.04],f=[s*.67,0,-.49],g=[s*.29,0,-.64]
   face(bright,a,c,e,true);face(shade,a,e,b,true)
   face(ink,c,d,e,true);face(ink,c,d,[s*.92,0,.69],true)
   face(bright,b,e,f,true);face(shade,b,f,g,true)
   face(ink,g,f,[s*.61,0,-.66],true)
   face(ink,[0,0,.31],[s*.06,.044,.12],[0,0,-.48])
 }
 return points
}

// Each bed is just inside a flower tub, clear of benches and the shop fronts.
const beds=[[-3.42,10.91],[3.48,10.82],[-3.68,7.61],[3.64,7.66],
 [-1.65,-7.35],[1.58,-7.47],[-4.87,2.86],[5.03,2.98],
 [-3.38,11.88],[3.6,11.84],[-13.5,10.51],[13.61,10.08]]

// A flock rises on updrafts before reaching a headland or a ship's rigging.
function lift(x,z){
 let y=0
 for(const reef of reefs){
   const dx=reef.x-x,dz=reef.z-z
   if(Math.abs(dx)>22||Math.abs(dz)>22)continue
   const edge=hypot(dx,dz)-Math.max(reef.rx,reef.rz)
   y=Math.max(y,(reef.tall+1)*(1-smooth(edge,0,12)))
 }
 for(const boat of sailboats)y=Math.max(y,4*(1-smooth(hypot(boat.x-x,boat.z-z),2,10)))
 return y
}

// The flower beds come alive a second time at sundown. Give each insect
// its own pulse and a soft outer glow in the same point sprite.
function fireflies(scene){
 const seeds=[]
 for(const [x,z] of beds){
   for(let i=0;i<5;i++)seeds.push(x,.35+i*.21,z)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(seeds,3))
 const time={value:0},brightness={value:0}
 const mat=new T.ShaderMaterial({
   uniforms:{time,brightness},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
     uniform float time,brightness;
     varying float light;
     void main(){
       float i=float(gl_VertexID)*2.39996;
       float t=time*(.53+.09*sin(i))+i*7.;
       vec3 p=position+vec3(.95*cos(t)+.15*sin(t*3.),.21*sin(t*2.4),1.25*sin(t*1.57));
       vec4 eye=viewMatrix*vec4(p,1.);
       float depth=-eye.z;
       light=brightness*smoothstep(.75,2.6,depth)*(1.-smoothstep(8.,16.,depth));
       light*=pow(.5+.5*sin(t*4.+i),2.);
       gl_PointSize=clamp(133./max(depth,1.),6.,42.);
       gl_Position=projectionMatrix*eye;
     }`,
   fragmentShader:`
     varying float light;
     void main(){
       float r=length(gl_PointCoord-.5)*2.;
       float halo=.33*pow(max(1.-r,0.),3.)+.88*(1.-smoothstep(.06,.19,r));
       gl_FragColor=vec4(1.,.82,.26,light*halo);
       #include <colorspace_fragment>
     }`
 })
 const swarm=new T.Points(geo,mat)
 swarm.raycast=()=>{}
 scene.add(swarm)
 return (t,value)=>{
   swarm.visible=value>.01
   brightness.value=value;time.value=t
 }
}

export function wildlife(scene){
 const glow=fireflies(scene)
 const gull=bird(true),swallow=bird(false)
 const butterflies=[butterfly(0x79edff,0x228fce),butterfly(0xffeb75,0xe17522),butterfly(0xfffaf0,0xff94a6)]
 // One draw for every species. At most 25 sea cells, 3 birds per cell.
 const capacity=(25*3+3)*gull.length+5*swallow.length+beds.length*butterflies[0].length
 const geometry=new T.BufferGeometry()
 const buffer=()=>new T.BufferAttribute(new Float32Array(3*capacity),3).setUsage(T.DynamicDrawUsage)
 const position=buffer(),color=buffer()
 geometry.setAttribute('position',position)
 geometry.setAttribute('color',color)
 const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
 mesh.name='Swallows, gulls and butterflies'
 mesh.frustumCulled=false;mesh.raycast=()=>{}
 scene.add(mesh)
 const orientation=new T.Matrix4(),angles=new T.Euler(0,0,0,'YXZ'),v=new T.Vector3()
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 let count=0

 function pose(points,x,y,z,scale,yaw,pitch,bank,elbow,wrist){
   if(scale<.002)return
   orientation.makeRotationFromEuler(angles.set(-pitch,yaw,bank))
   const c=cos(elbow),s=sin(elbow),u=cos(wrist),w=sin(wrist)
   for(const p of points){
     if(p.inner)v.set(Math.sign(p.x)*(p.inner*c+p.outer*u),p.y+p.inner*s+p.outer*w,p.z)
     else v.set(p.x,p.y,p.z)
     v.applyMatrix4(orientation).multiplyScalar(scale)
     position.setXYZ(count,x+v.x,y+v.y,z+v.z)
     color.setXYZ(count++,p.rgb.r,p.rgb.g,p.rgb.b)
   }
 }

 return (t,cam,{rain,cloud,dusk,afloat,indoor,fine})=>{
   glow(t,(indoor||afloat||reduced)?0:dusk*(1-rain)*(fine?1:.64))
   mesh.visible=!indoor
   if(indoor)return
   if(reduced)t*=.38
   const eye=cam.position
   count=0
   mesh.material.color.setRGB(1-.21*cloud-.13*dusk,1-.19*cloud-.34*dusk,1-.13*cloud-.42*dusk)
   const fair=1-smooth(rain,.06,.61)
   if(!afloat&&fair>0){
     for(let i=0;i<(fine?beds.length:6);i++){
       const [cx,cz]=beds[i],a=t*(1.04+.14*sin(i))+i*2.39
       const x=cx+.47*cos(a)+.17*sin(2.3*a),z=cz+.32*sin(1.6*a)
       const y=1.13+.245*sin(a*1.57)+.11*sin(a*3.8)
       const dist=hypot(eye.x-x,eye.y-y,eye.z-z)
       const size=.143*fair*smooth(dist,.65,1.55)*(1-smooth(dist,12,20))*(1-dusk*(i%2?.38:.98))
       const flap=.54+.72*sin(t*(26+i*.61)+i+.9*sin(a*3))
       pose(butterflies[i%3],x,y,z,size,atan2(-.47*sin(a)+.39*cos(2.3*a),.512*cos(1.6*a)),
         .36+.19*cos(1.57*a),.25*sin(a),flap,flap-.1)
     }
   }
   if(fair>0){
     for(let i=0;i<(fine?5:3);i++){
       const a=t*(.391+i*.009)+i*.33-.49+(i>2?3.3:0)
       const x=sin(a)*(15+i),z=5-cos(a)*(10.5+i*.38)
       const y=8.6+.54*sin(3*a+i)+i*.32,flap=t*28+i*1.92
       const beat=.63*smooth(sin(a*4+i),-.38,.36)
       const scale=.38*fair*(1-smooth(hypot(x-eye.x,z-eye.z),32,48))
       pose(swallow,x,y,z,scale,atan2((15+i)*cos(a),(10.5+i*.38)*sin(a)),
         .14*cos(3*a+i),.41+.25*sin(a*3),.18+beat*sin(flap),-.21+beat*sin(flap-.75))
     }
   }

   // Loop around fixed sea coordinates, not the boat. Neighbouring cells
   // enter gently through the haze, even after sailing past the archipelago.
   function flock(cx,cz,phase){
     if(hypot(cx-eye.x,cz-eye.z)>74)return
     for(let j=0;j<(fine?3:2);j++){
       const a=t*(.395+.012*j)+phase+j*.39
       const rx=9+1.45*j,rz=11-j*.55
       const x=cx+rx*sin(a),z=cz-rz*cos(a)
       const dist=hypot(x-eye.x,z-eye.z)
       if(dist>=62)continue
       const y=4.1+j*1.07+1.27*sin(a*2+j)+lift(x,z)+rain*2
       const size=.95*smooth(hypot(dist,y-eye.y),2,4)*(1-smooth(dist,37,62))
       const flap=t*9.85+phase+j*1.67,beat=.52*smooth(sin(3*a+j),.25,.85)
       pose(gull,x,y,z,size,atan2(rx*cos(a),rz*sin(a)),.18*cos(2*a+j),.23+.18*sin(a*2),
         .33+beat*sin(flap),-.25+beat*sin(flap-.68))
     }
   }
   flock(-46,6,1.74)
   const ix=Math.round(eye.x/46),iz=Math.round(eye.z/46)
   for(let i=ix-2;i<=ix+2;i++)for(let j=iz-2;j<=iz+2;j++){
     if((i===0||i===-1)&&j===0)continue
     flock(i*46,j*46,9.46*sin(i*37.1+j*5.23))
   }
   mesh.visible=count>0
   geometry.setDrawRange(0,count)
   position.needsUpdate=color.needsUpdate=true
 }
}
