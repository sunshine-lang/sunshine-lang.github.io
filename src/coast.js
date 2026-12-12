import * as THREE from 'three'
import {sailboats} from './offshore.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

import {createSky} from './sky.js'
import {addCliffs,coastTexture} from './cliffs.js'

const waterVertex = `
varying vec3 pos;
uniform float time;
void main(){
  vec3 patchPos=position;
  patchPos.xy*=abs(patchPos.xy)/400.+.035;
  pos=(modelMatrix*vec4(patchPos,1.)).xyz;
  vec2 p=pos.xz;
  float swell=.52*sin(p.x*.87+p.y*.55+time*1.7)+.42*sin(p.y*.73-p.x*.21-time*1.3);
  pos.y+=.12*swell*smoothstep(3.,15.,distance(p,cameraPosition.xz));
  gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}`
const waterFragment = `
uniform float time;
uniform float dusk;
uniform sampler2D reefMap;
varying vec3 pos;
float hash(vec2 p){
  vec3 p3=fract(p.xyx*vec3(.1031,.103,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
             mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
void main(){
  vec2 p=pos.xz;
  float d=length(p)-26.;
  vec2 st=.5+p/320.;
  float barrier=texture2D(reefMap,st).r;
  d=min(d,(1.-barrier)*11.+.025);
  float dist=length(cameraPosition-pos);
  float band=noise(p*.5+vec2(.15,.07)*time);
  float foam=noise(p*vec2(2.,4.)+.25*time);
  vec2 ray=normalize(p-cameraPosition.xz+vec2(.0001));
  vec2 streak=vec2(dot(p,vec2(.863,.506)),dot(p,vec2(-.506,.863)));
  float wave=noise(streak*vec2(.85,2.2)+vec2(-.27,.77)*time+.92*band);
  float ridges=noise(streak*vec2(1.15,4.1)+vec2(.32,.99)*time-vec2(wave,band*2.3));
  float glitter=noise(streak*vec2(2.4,5.9)+vec2(-.28,1.18)*time);
  float detail=1.-smoothstep(16.,63.,dist);
  float shoal=1.-smoothstep(0.,11.,d+band*1.27);
  vec3 sea=mix(vec3(.015,.211,.432),vec3(.025,.551,.586),shoal);
  sea=mix(sea,vec3(.31,.865,.69),1.-smoothstep(0.,4.8,d+.86*band));
  float swell=.34*sin(d*3.-time*1.34+foam*.84+band*2.);
  float edge=1.-smoothstep(.38,2.38,d+.65*foam+band+swell);
  float laciness=step(.41,foam+swell*.47);
  float white=(.24+.76*laciness)*edge+smoothstep(.76,.95,wave*.64+ridges*.36)*.34;
  white+=smoothstep(.67,.82,ridges)*.08+smoothstep(.76,.89,glitter)*smoothstep(.51,.83,wave)*.71;
  sea+=vec3(.03,.09,.09)*(wave-.5)*detail;
  sea+=vec3(.022,.06,.055)*(smoothstep(.36,.55,band)-.45);
  sea=mix(sea,vec3(.89,.996,.99),min(white,1.)*detail);
  float reflection=pow(max(dot(ray,normalize(vec2(-.375,-1.))),0.),23.);
  vec3 evening=mix(vec3(.042,.102,.21),vec3(.13,.3,.36),shoal);
  evening+=vec3(.14,.07,.055)*wave+vec3(.28,.16,.085)*white;
  evening+=reflection*vec3(1.3,.49,.13)*(.14+smoothstep(.56,.88,mix(wave,ridges,.4))*detail+.25*glitter);
  sea=mix(sea,evening,dusk);
  sea=mix(sea,mix(vec3(.59,.83,.89),vec3(1.,.50,.26),dusk),smoothstep(42.,144.,dist));
  gl_FragColor=vec4(sea,1.);
  #include <colorspace_fragment>
}`

export function createCoast(){
  const root=new THREE.Group()
  root.name='Sunshine coast'
  const pi=Math.PI, tau=pi*2
  let seed=1609
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=a=>a[Math.floor(rng()*a.length)]
  const noHit=()=>{}
  const shine={value:0},dusk={value:0}
  const horizon=createSky(dusk,shine)
  const ocean=new THREE.Mesh(new THREE.PlaneGeometry(800,800,128,128),new THREE.ShaderMaterial({
    uniforms:{time:shine,dusk,reefMap:{value:coastTexture()}},vertexShader:waterVertex,fragmentShader:waterFragment
  }))
  ocean.position.y=-1
  ocean.rotation.x=-pi/2
  ocean.raycast=noHit
  root.add(horizon,ocean)
  const chalk=0xffedc9, navy=0x194352, coral=0xd94525, gold=0xe7ac52
  const lit=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.83})
  const raw=new THREE.MeshBasicMaterial({vertexColors:true,fog:false})
  const twin=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})
  const pieces=[]
  function shape(g,m,x,y,z,rx=0,ry=0,rz=0){
    const geo=g.index?g.toNonIndexed():g
    geo.deleteAttribute('uv')
    if(!geo.attributes.normal)geo.computeVertexNormals()
    geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)))
    geo.translate(x,y,z)
    const count=geo.attributes.position.count, data=new Float32Array(count*3)
    const color=new THREE.Color(m)
    for(let i=0;i<count;i++)color.toArray(data,i*3)
    geo.setAttribute('color',new THREE.BufferAttribute(data,3))
    pieces.push(geo)
    if(geo!==g)g.dispose()
    return geo
  }
  const box=(m,x,y,z,w,h,d,rx,ry,rz)=>shape(new THREE.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz)
  const cyl=(m,x,y,z,r,t,h,n=24,rx=0,ry=0,rz=0)=>shape(new THREE.CylinderGeometry(r,t,h,n),m,x,y,z,rx,ry,rz)
  const ball=(m,x,y,z,a,b,c,n=0,ry=0)=>shape(new THREE.DodecahedronGeometry(1,n).scale(a,b,c),m,x,y,z,0,ry)
  function triangle(m,...coords){
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3))
    shape(g,m,0,0,0)
  }
  function finish(material=lit,parent=root,shadow=false){
    const geo=mergeGeometries(pieces)
    const obj=new THREE.Mesh(geo,material)
    pieces.forEach(p=>p.dispose());pieces.length=0
    obj.castShadow=shadow
    obj.receiveShadow=material===lit
    if(!shadow)obj.raycast=noHit
    parent.add(obj)
    return obj
  }
  const turf=new THREE.MeshStandardMaterial({color:0xaccc72,roughness:1})
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas');c.width=c.height=512
    const ctx=c.getContext('2d')
    ctx.fillStyle='#efefda';ctx.fillRect(0,0,512,512)
    for(let i=0;i<160;i++){
      const x=rng()*512,y=rng()*512,r=13+rng()*66
      const grad=ctx.createRadialGradient(x,y,0,x,y,r)
      grad.addColorStop(0,pick(['#fffdc93a','#6d9c6342','#64905d28']))
      grad.addColorStop(1,'#c0db9800')
      ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,2*r,2*r)
    }
    for(let i=0;i<1850;i++){
      const x=rng()*512,y=rng()*512
      ctx.fillStyle=pick(['#547e5045','#486f372f','#ffffb89e','#ffffc675'])
      ctx.fillRect(x,y,1.2,2.8)
      if(i%3===0)ctx.fillRect(x+2,y-.5,1,2.)
    }
    const tex=new THREE.CanvasTexture(c)
    tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(6,6)
    turf.map=tex
  }
  const lawn=new THREE.Mesh(new THREE.CircleGeometry(26,160),turf)
  lawn.rotation.x=-pi/2;lawn.receiveShadow=true
  lawn.raycast=noHit
  root.add(lawn)
  cyl(0x8fac52,0,-.145,0,26,26.08,.286,160)
  cyl(0xc6a176,0,-.765,0,26.07,26.36,1.07,160)
  for(let i=0;i<190;i++){
    const angle=i*tau/190, f=Math.cos(angle),s=Math.sin(angle)
    const x=26*f,z=26*s
    if(x<0&&z>3.1&&z<8.9)continue
    ball(pick([0xcdaa81,0xd0b799,0xb08e73,0xcd9b6c]),x,-.68+rng()*.2,z,.47+rng()*.47,.36+rng()*.37,.66+rng()*.49,0,-angle)
    if(i%4===0){
      const r=26.6+rng()*1.4
      ball(0x9c866e,r*f,-.92,r*s,.37+rng()*.35,.45,.65,0,angle)
    }
    if(i%5===0){
      for(let j=0;j<8;j++){
        const r=24.85+rng()*.85
        const posX=r*f+rng()*.38, posZ=r*s+rng()*.38
        const h=.17+rng()*.38
        cyl(pick([0x6b9e46,0xa3bf45,0x7bb962]),posX,h*.38,posZ,.008,.07,h,5,0,0,rng()-.5)
        if(j%3===0)ball(pick([chalk,gold,coral]),posX,h*.85,posZ,.087,.074,.087)
      }
    }
  }
  finish(lit)
  addCliffs(root)
  const boats=[]
  for(const {x,z,yaw,accent,scale} of sailboats){
    const boat=new THREE.Group()
    boat.position.set(x,-.96,z);boat.rotation.y=yaw;boat.scale.setScalar(scale);root.add(boat)
    shape(new THREE.CylinderGeometry(1,.7,.69,12).scale(2.85,1,1),navy,0,.255,0)
    shape(new THREE.CylinderGeometry(1,1,.16,12).scale(2.88,1,1.025),chalk,0,.67,0)
    box(0xa5794c,0,3.42,0,.082,5.56,.082)
    triangle(chalk,-.09,1,0,-.09,6,0,-2.31,1,0)
    triangle(accent,.11,1.23,0,2.55,1.23,0,.11,5.34,0)
    triangle(accent,-.01,6.2,0,.02,6.74,0,-.89,6.58,0)
    finish(twin,boat);boats.push(boat)
  }

  const tower=new THREE.Group()
  tower.name='lighthouse';tower.position.set(18,0,-14);root.add(tower)
  cyl(0xbf966a,0,.17,0,1.95,2,.34,48)
  cyl(0x785444,0,.45,0,1.82,1.871,.22,48)
  cyl(0xffebc4,0,.64,0,1.79,1.84,.2,48)
  for(let i=0;i<5;i++){
    const bottom=1.75-.132*i
    cyl(i%2?coral:0xfff0d9,0,1.53+i*1.6,0,bottom-.132,bottom,1.6,48)
  }
  // Recessed entrance, transom and warm carriage lamps.
  box(0x995236,0,1.175,1.644,1.713,2.03,.296)
  cyl(0x995236,0,2.16,1.603,.858,.858,.307,27,pi/2)
  box(navy,0,1.21,1.767,1.4,2.024,.141)
  cyl(navy,0,2.165,1.728,.699,.699,.156,27,pi/2)
  for(let i=0;i<7;i++)box(0x276675,-.57+i*.19,1.28,1.853,.164,1.858,.022)
  box(0xeeb059,0,2.23,1.87,1.38,.06,.05)
  cyl(0xffcb68,0,2.46,1.814,.171,.171,.047,14,pi/2)
  ball(gold,.438,1.31,1.914,.075,.075,.075,1)
  for(const a of [-1,1]){
    box(navy,1.029*a,1.77,1.374,.17,.29,.335)
    cyl(0xffc36b,1.029*a,1.89,1.576,.137,.112,.33,8)
    cyl(navy,1.029*a,2.105,1.576,.035,.18,.124,8)
    cyl(navy,1.029*a,1.694,1.576,.131,.046,.075,8)
  }
  for(let i=0;i<3;i++){
    const y=4.6+i*1.61
    const r=1.77-(y-.73)*.0825
    for(let j=0;j<4;j++){
      const t=j*pi/2+i*.43
      for(const [extra,diam,m] of [[0,.317,gold],[.041,.245,navy],[.06,.184,0x4b9298]]){
        cyl(m,Math.sin(t)*(r+extra),y,Math.cos(t)*(r+extra),diam,diam,.088,20,pi/2,0,-t)
      }
    }
  }
  cyl(navy,0,8.97,0,1.69,1.08,.5,36)
  cyl(0xf8ebd2,0,9.24,0,1.733,1.733,.157,36)
  for(let i=0;i<18;i++){
    const t=i*tau/18
    cyl(navy,Math.cos(t)*1.6,9.7,Math.sin(t)*1.6,.027,.045,.79,8)
  }
  for(const y of [9.71,10.1])shape(new THREE.TorusGeometry(1.6,.044,5,48),navy,0,y,0,pi/2)
  cyl(coral,0,9.583,0,1.03,1.08,.55,28)
  cyl(navy,0,9.867,0,1.066,1.08,.093)
  for(let i=0;i<10;i++){
    const t=i*tau/10
    cyl(navy,Math.cos(t)*.959,10.511,Math.sin(t)*.959,.051,.067,1.23,7)
  }
  cyl(navy,0,11.151,0,1.212,1.145,.159,36)
  cyl(coral,0,11.61,0,.237,1.208,.839,32)
  ball(gold,0,12.103,0,.192,.192,.192,1)
  cyl(navy,0,12.54,0,.03,.051,.799,8)
  triangle(0xe6502d,0,12.87,0,-.999,12.695,0,0,12.51,0)
  triangle(0xe6502d,0,12.87,.002,0,12.51,.002,-.999,12.695,.002)
  const towerBody=finish(lit,tower,true);towerBody.name='lighthouse'
  const beacon=new THREE.Group();beacon.position.y=10.54;tower.add(beacon)
  cyl(0xffd370,0,0,0,.49,.49,1.13,18)
  ball(0xfffee3,0,0,.44,.496,.544,.319,1)
  const bulb=finish(raw,beacon)
  const glimmer=new THREE.Mesh(new THREE.ConeGeometry(.88,5.4,18,1,true).rotateX(-pi/2).translate(0,0,3.02),
    new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,side:THREE.DoubleSide,
      vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 v; void main(){gl_FragColor=vec4(1.,.919,.612,.14*v.y*v.y);}'
    }))
  glimmer.raycast=noHit
  beacon.add(glimmer)

  // A small flock circles above the waterfront. All wings share the same shape.
  const gulls=[]
  triangle(0xfff9e8,-.03,0,.01,.32,.22,-.16,.38,.19,.115)
  triangle(0xfff9e8,.32,.22,-.16,.76,.131,-.15,.38,.19,.115)
  triangle(navy,.65,.15,-.069,.76,.131,-.15,.9,.05,-.163)
  const wing=finish(twin)
  root.remove(wing)
  for(let i=0;i<8;i++){
    const bird=new THREE.Group()
    const l=wing.clone(),r=wing.clone()
    l.scale.x=-1;l.raycast=r.raycast=noHit
    bird.add(l,r);root.add(bird)
    gulls.push(bird)
  }
  root.userData.dusk=value=>{
    dusk.value=value
    raw.color.setScalar(1+value*.5)
  }
  // Recenter geometry only. The water shader samples world coordinates, so
  // waves and foam do not move with the boat.
  root.userData.follow=(camera)=>{
    ocean.position.x=camera.position.x
    ocean.position.z=camera.position.z
  }
  root.userData.update=(t=0)=>{
    shine.value=t%16384
    beacon.rotation.y=t*.93
    bulb.scale.setScalar(1+.06*Math.sin(t*3))
    for(let i=0;i<boats.length;i++){
      boats[i].position.y=-.96+Math.sin(t*1.13+i*2.19)*.095
      boats[i].rotation.z=.054*Math.sin(t*.89+i)
    }
    for(let i=0;i<gulls.length;i++){
      const bird=gulls[i],a=t*.106+i*.163+(i>3?2.2:0),r=28+Math.sin(i*7.86)*5
      bird.position.set(r*Math.cos(a),9+i*.85+Math.sin(a*3+i),r*Math.sin(a))
      bird.rotation.y=-a
      const flap=.36*Math.sin(t*4.38+i*2.437)*Math.max(0,Math.sin(t*.89+i*5))
      bird.children[0].rotation.z=-flap;bird.children[1].rotation.z=flap
    }
  }
  root.userData.update(0)
  return root
}
