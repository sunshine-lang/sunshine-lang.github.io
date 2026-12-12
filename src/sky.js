import * as T from 'three'

// A seamless painted strip, sampled by direction. Left to right wraps once
// around the island; the brightest puffs sit above flatter shaded shelves.
function cloudBanks(){
 const w=4096,h=640
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d')
 let seed=41009
 function random(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646}
 function puff(x,y,rx,ry,color,tilt=0){
   c.fillStyle=color
   for(const ox of [0,-w,w]){
     if(x+ox+rx<0||x+ox-rx>w)continue
     c.beginPath();c.ellipse(x+ox,y,rx,ry,tilt,0,2*Math.PI);c.fill()
   }
 }
 for(let row=0;row<3;row++){
   const n=[26,14,10][row]
   for(let i=0;i<n;i++){
     const px=(i+.36+random()*.57)*w/n
     const py=h-([54,165,354][row]+random()*[84,107,182][row])
     const size=[.52,1,.69][row]*(.63+random()*.76)
     const v=86+random()*93
     const body=[]
     for(let k=0;k<11;k++){
       const t=k/10,s=Math.sin(t*Math.PI),radius=10+(19+random()*31)*s
       body.push([px+(t-.5)*v*size*1.6,py-size*s*(8+random()*22),size*radius])
     }
     const base=row===0?'#b8ccd9':'#99bed1'
     puff(px,py+7*size,v*size*.98,14*size,base)
     for(const [x,y,r] of body)puff(x,y,r*1.24,r,base)
     for(const [x,y,r] of body)puff(x-r*.09,y-r*.14,r*1.2,r*.93,'#d8e8ec')
     for(const [x,y,r] of body){
       puff(x-r*.17,y-r*.38,r*1.1,r*.75,'#fffbee')
       for(let j=0;j<5;j++){
         const f=random()*5.4,rx=x+r*Math.cos(f)*1.08,ry=y+r*Math.sin(f)*.8
         puff(rx,ry-r*.15,r*(.12+random()*.28),r*(.08+random()*.22),ry<y?'#fffbee':'#e4eff0')
       }
     }
     for(let j=0;j<14;j++){
       const x=px+(random()-.5)*v*size*2.4
       const y=py+(random()-.42)*size*54
       puff(x,y,(12+random()*58)*size,(.5+random()*3.5)*size,y>py?'#d0e3e9':'#fffbed',-.02)
     }
   }
 }
 const map=new T.CanvasTexture(canvas)
 map.wrapS=T.RepeatWrapping
 map.anisotropy=2
 return map
}

export function createSky(dusk,time,cloud){
 const material=new T.ShaderMaterial({
   uniforms:{dusk,time,cloud,clouds:{value:cloudBanks()}},
   side:T.BackSide,depthWrite:false,fog:false,
   vertexShader:`
     varying vec3 vDirection;
     void main(){
       vDirection=position;
       gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
       gl_Position.z=gl_Position.w*.99997;
     }`,
   fragmentShader:`
     uniform sampler2D clouds;
     uniform float dusk,time,cloud;
     varying vec3 vDirection;
     void main(){
       vec3 d=normalize(vDirection);
       float h=max(d.y,0.);
       vec3 noon=mix(vec3(.73,.91,.94),vec3(.062,.49,.81),smoothstep(.0,.37,h));
       noon=mix(noon,vec3(.022,.145,.475),smoothstep(.28,.87,h));
       vec3 gold=mix(vec3(1.,.56,.205),vec3(.96,.252,.17),smoothstep(.025,.34,h));
       gold=mix(gold,vec3(.205,.11,.37),smoothstep(.23,.60,h));
       gold=mix(gold,vec3(.029,.037,.17),smoothstep(.53,.91,h));
       vec3 rgb=mix(noon,gold,dusk);
       vec3 lightDir=normalize(mix(vec3(-.68,.59,.48),vec3(-.375,.234,-1.),dusk));
       float sun=max(0.,dot(lightDir,d));
       float halo=pow(sun,13.);
       rgb+=vec3(.54,.36,.11)*halo+vec3(.89,.56,.28)*pow(sun,112.);
       float u=atan(d.x,-d.z)/6.283185+.5-time*.00062;
       float v=h/.9;
       vec4 detail=texture2D(clouds,vec2(u,v));
       float cover=detail.a*smoothstep(.025,.155,h)*(1.-smoothstep(.66,.86,h));
       float lit=smoothstep(.57,.99,detail.r);
       vec3 tint=mix(vec3(.47,.73,.86),vec3(1.,1.,.94),lit);
       vec3 rose=mix(vec3(.39,.20,.38),vec3(1.,.60,.33),lit);
       vec3 paint=mix(tint,rose,dusk)+halo*vec3(.54,.29,.085);
       rgb=mix(rgb,paint,cover*(.88-.48*halo));
       float threshold=mix(.99945,.998,dusk);
       rgb=mix(rgb,vec3(1.,1.,.83),smoothstep(threshold,threshold+.00021,sun));
       if(cloud>.001){
         // A second bank slides across the bright gap before a shower.
         vec4 bank=texture2D(clouds,vec2(u*2.+.17-time*.00048,.07+h*.74));
         float thickness=bank.a*(1.-smoothstep(.74,1.,h));
         vec3 horizon=mix(vec3(.447,.587,.671),vec3(.545,.352,.356),dusk);
         vec3 ceiling=mix(vec3(.085,.162,.253),vec3(.105,.081,.187),dusk);
         vec3 overcast=mix(horizon,ceiling,smoothstep(.0,.42,h));
         overcast+=halo*mix(vec3(.24,.23,.17),vec3(.5,.21,.11),dusk);
         vec3 haze=mix(vec3(.22,.327,.455),vec3(.29,.2,.309),dusk);
         vec3 edge=mix(vec3(.64,.735,.77),vec3(.79,.465,.331),dusk);
         overcast=mix(overcast,mix(haze,edge,lit),cover*.83);
         overcast=mix(overcast,mix(haze*.67,edge*.77,bank.r),
                      thickness*smoothstep(.03,.24,h)*.79);
         rgb=mix(rgb,overcast,cloud);
       }
       gl_FragColor=vec4(rgb,1.);
       #include <colorspace_fragment>
     }`
 })
 const sky=new T.Mesh(new T.SphereGeometry(180,36,16),material)
 sky.frustumCulled=false;sky.renderOrder=-100
 sky.raycast=()=>{}
 return sky
}
