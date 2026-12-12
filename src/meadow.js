import * as T from 'three'
import {houses} from './navigation.js'

// Grow in tufts on the same mask that was used to lay out the paths.
// A single vertex buffer holds the blades; the bases stay rooted in the soil.
export function meadow(scene,paths){
 const size=paths.width
 const mask=paths.getContext('2d').getImageData(0,0,size,size).data
 const coords=[],tones=[],tips=[]
 let seed=1342
 const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646
 const foot=new T.Color('#3e713a'),lemon=new T.Color('#c8db62')
 for(let i=0;i<10400;i++){
   const x=rand()*50-25,z=rand()*50-25
   if(x*x+z*z>628||mask[4*(Math.floor((x+26)*size/52)+size*Math.floor((z+26)*size/52))+3]>96)continue
   if(houses.some(b=>{
     const c=Math.cos(b.a),s=Math.sin(b.a),u=x-b.x,v=z-b.z
     return Math.abs(c*u-s*v)<4.25&&Math.abs(s*u+c*v)<3.57
   }))continue
   const density=(Math.sin(x*2.5+z*.75)+Math.sin(z*4.8)+Math.sin(x*.85-z*1.4))*.12+.52
   const green=new T.Color().lerpColors(foot,lemon,density*.77+rand()*.18)
   const glow=green.clone().lerp(lemon,rand()*.62+.23)
   const under=green.clone().lerp(foot,.64)
   for(let j=0;j<5;j++){
     const a=rand()*6.28,u=x+.12*Math.cos(a),v=z+.12*Math.sin(a)
     const dx=Math.cos(a)*.044,dz=Math.sin(a)*.044,h=.04+(.08+rand()*.25)*density
     const tx=u+dz*2.6,tz=v-dx*2.6
     coords.push(u+dx,-.012,v+dz,u-dx,-.012,v-dz,tx,h,tz)
     tones.push(under.r,under.g,under.b,green.r,green.g,green.b,glow.r,glow.g,glow.b)
     tips.push(0,0,h)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 g.setAttribute('tip',new T.Float32BufferAttribute(tips,1))
 const wind={value:0},evening={value:0},cloud={value:0}
 const mat=new T.ShaderMaterial({
   side:T.DoubleSide,vertexColors:true,uniforms:{time:wind,dusk:evening,cloud},
   vertexShader:`
     attribute float tip;
     uniform float time,dusk,cloud;
     varying vec3 shade;
     void main(){
       vec3 p=position;
       float phase=dot(p.xz,vec2(1.83,.83));
       float bend=sin(time*1.94+phase)*.24+sin(time*3.19+phase*2.9)*.12;
       float proximity=1.-smoothstep(20.,38.,distance(cameraPosition,p));
       p.x+=tip*(.32+bend+cloud*(.22+bend*.44));p.z+=tip*bend*.4;
       p.y*=proximity;
       shade=color*mix(vec3(1.,1.,1.),vec3(.73,.48,.53),dusk)*(.93+.18*bend)*mix(vec3(1.),vec3(.46,.68,.81),cloud);
       gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
     }`,
   fragmentShader:`
     varying vec3 shade;
     void main(){
       gl_FragColor=vec4(shade,1.);
       #include <colorspace_fragment>
     }`
 })
 const grass=new T.Mesh(g,mat)
 grass.raycast=()=>{}
 scene.add(grass)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 return {
   update(t,shade){if(!reduce)wind.value=t;cloud.value=shade},
   setDusk(value){evening.value=value}
 }
}
