import * as T from 'three'
import {houses} from './navigation.js'

// The same impact pattern runs on the stone and the sea. A ring is born
// away from the cell edge so it disappears before it could be clipped.
export const impacts=`
 float drops(vec2 p,float t){
   vec2 tile=floor(p);
   vec3 r=fract(tile.xyx*vec3(.1031,.11369,.13787));
   r+=dot(r,r.yzx+19.19);
   r=fract((r.xxy+r.yzz)*r.zyx);
   float age=fract(t*(.89+r.x*.33)+r.z);
   vec2 center=.21+.58*r.xy;
   float d=length(fract(p)-center);
   float band=abs(d-age*(.12+.085*r.y));
   return (1.-smoothstep(.006,.026,band))*(1.-age)*smoothstep(.0,.12,age)*(.32+.63*r.x);
 }`

export function wetStone(material,lamps){
 const wet={value:0},rain={value:0},time={value:0},evening={value:0}
 const posts=lamps.map(([x,h,z])=>new T.Vector3(x,h,z))
 material.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{wet,rain,time,evening,posts:{value:posts}})
   shader.vertexShader='varying vec3 paving;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     paving=(modelMatrix*vec4(position,1.)).xyz;
   `)
   shader.fragmentShader=`
     varying vec3 paving;
     uniform float wet,rain,time,evening;
     uniform vec3 posts[${posts.length}];
     ${impacts}
   `+shader.fragmentShader.replace('#include <opaque_fragment>',`
     if(wet>.001){
       vec2 p=paving.xz;
       vec3 view=cameraPosition-paving;
       float nearFade=1.-smoothstep(7.,17.,length(view));
       float ripple=drops(p*1.7,time*1.54)*nearFade*rain;
       float film=.53+.19*sin(p.x*3.7+p.y*2.1)+.17*sin(p.y*7.2-p.x*.66)+.10*sin(p.y*39.);
       float shine=smoothstep(.15,.84,film);
       float grazing=pow(1.-clamp(normalize(view).y,0.,1.),3.);
       vec3 sky=mix(vec3(.39,.58,.72),vec3(.61,.35,.43),evening);
       vec3 reflection=sky*(.035+grazing*(.13+.27*shine));
       // Intersect the view ray with a virtual lamp below the paving.
       for(int i=0;i<${posts.length};i++){
         vec3 lamp=posts[i];
         vec2 mirrored=mix(cameraPosition.xz,lamp.xz,view.y/(view.y+lamp.y));
         vec2 offset=p-mirrored;
         vec2 dir=normalize(lamp.xz-cameraPosition.xz+vec2(.0001));
         vec2 delta=vec2(dot(offset,dir)*.37,dot(offset,vec2(-dir.y,dir.x)));
         float glint=1./(1.+dot(delta,delta)*41.);
         reflection+=vec3(1.,.55,.17)*glint*(.13+shine*.88)*max(rain*.59,evening);
       }
       outgoingLight=mix(outgoingLight,outgoingLight*(.72-.17*shine)+reflection,wet);
       outgoingLight+=vec3(.26,.34,.42)*ripple;
     }
     #include <opaque_fragment>
   `)
 }
 return (state,t)=>{
   wet.value=state.wet;rain.value=state.rain;time.value=t;evening.value=state.dusk
 }
}

// A single draw call, with drops fixed in world space even on a moving boat.
// Each seed describes a tapered ribbon. Only wrap it outside the visible disc.
export function shower(scene,reduced){
 let seed=25304
 const random=()=>((seed=seed*16807%2147483647)-1)/2147483646
 const coords=[],ends=[]
 for(let i=0;i<6200;i++){
   const x=random()*32,y=random()*18,z=random()*32
   coords.push(x,y,z,x,y,z,x,y,z)
   ends.push(-1,1,0)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 geo.setAttribute('edge',new T.Float32BufferAttribute(ends,1))
 const time={value:0},amount={value:0}
 const roofs=houses.map(h=>new T.Vector4(h.x,h.z,Math.cos(h.a),Math.sin(h.a)))
 const mat=new T.ShaderMaterial({
   uniforms:{time,amount,roofs:{value:roofs}},side:T.DoubleSide,transparent:true,depthWrite:false,
   vertexShader:`
     uniform vec4 roofs[${roofs.length}];
     uniform float time,amount;
     attribute float edge;
     varying float opacity;
     void main(){
       float seed=fract(position.z*13.37);
       float speed=8.6+3.8*seed;
       vec3 fall=vec3(1.65+.53*seed,-speed,.68);
       vec3 p=position+fall*time;
       p.xz=cameraPosition.xz+mod(p.xz-cameraPosition.xz+16.,32.)-16.;
       p.y=mod(p.y,18.)-1.;
       float dist=distance(p,cameraPosition);
       float fade=smoothstep(1.35,3.85,dist)*(1.-smoothstep(8.,15.9,dist));
       if(p.y<6.){
         for(int j=0;j<${roofs.length};j++){
           vec4 roof=roofs[j];
           vec2 q=p.xz-roof.xy;
           if(abs(dot(q,vec2(roof.z,-roof.w)))<4.32 && abs(dot(q,roof.wz))<3.6)fade=0.;
         }
       }
       float head=abs(edge);
       p-=fall*(.016+seed*.010)*(1.-head);
       vec4 eye=viewMatrix*vec4(p,1.);
       eye.x+=edge*(.0038+.00066*dist);
       gl_Position=projectionMatrix*eye;
       opacity=amount*fade*head*(.18+.31*seed);
     }`,
   fragmentShader:`
     varying float opacity;
     void main(){
       gl_FragColor=vec4(.78,.92,1.,opacity);
       #include <colorspace_fragment>
     }`
 })
 mat.forceSinglePass=true
 const drops=new T.Mesh(geo,mat)
 drops.frustumCulled=false
 drops.raycast=()=>{}
 scene.add(drops)
 return (t,state)=>{
   drops.visible=state.rain>.002&&!reduced
   if(!drops.visible)return
   geo.setDrawRange(0,(state.fine?6200:3700)*3)
   time.value=t;amount.value=state.rain
 }
}
