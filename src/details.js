import * as T from 'three'

// Baked groups share the village's instance buffers. Only the cloth and the
// small light sprites need work after the first render.
export function addDetails({scene,clusters,treePlaces,lampPlaces,flagPieces,box,ball,pole,put,rockG,blob}){
 let seed=824
 const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646
 const pick=list=>list[Math.floor(rand()*list.length)]
 const brass='#d0a15e',iron='#21454a',wood='#985836',leafs=['#458248','#70a543','#99b846','#7aab35']
 for(const [x,y,z,s,warm] of clusters){
   for(let i=0;i<15;i++){
     const a=rand()*6.28,h=rand()*1.75-.86,r=Math.sqrt(1-h*h)*s*.98
     const u=x+Math.cos(a)*r,v=z+Math.sin(a)*r
     const shade=warm?pick(['#efa237','#db7428','#fbbc44']):pick(leafs)
     put(rockG,u,y+h*s,v,.183*s,.095*s,.155*s,shade,a,.3,.35+h)
   }
 }
 for(const [x,z,s] of treePlaces){
   for(let k=0;k<7;k++){
     const a=k*6.28/7
     put(rockG,x+Math.sin(a)*.19*s,.16*s,z+Math.cos(a)*.19*s,.1*s,.32*s,.19*s,'#77462d',a,0,-.31)
   }
 }
 const flowers=['#ef603a','#ffeda7','#f3a62a','#fff9e2','#de6d79']
 function tub(x,z,s){
   blob(x,z,1.55*s,1.19*s)
   pole(x,.193*s,z,.39*s,.38*s,'#b96537')
   for(let j=0;j<14;j++){
     const a=j*6.28/14
     box(x+.39*s*Math.sin(a),.218*s,z+.39*s*Math.cos(a),.157*s,.436*s,.038*s,j%2?'#bd7042':'#ae613a',a)
   }
   for(const y of [.093,.34])pole(x,y*s,z,.42*s,.052*s,iron)
   for(let i=0;i<7;i++){
     const a=i*2.4,r=rand()*.21+.1,dx=x+s*r*Math.sin(a),dz=z+s*r*Math.cos(a)
     ball(dx,.49*s,dz,.215*s,.18*s,.19*s,pick(leafs))
     const color=pick(flowers),y=(.64+rand()*.14)*s
     pole(dx,y-.08*s,dz,.014*s,.24*s,'#47743b')
     for(let j=0;j<5;j++)put(rockG,dx+Math.cos(1.257*j)*s*.069,y+Math.sin(1.257*j)*s*.066,dz,.06*s,.059*s,.054*s,color,a)
     put(rockG,dx,y,dz+.04*s,.049*s,.049*s,.045*s,'#ffb51a')
   }
 }
 for(const side of [-1,1]){
   tub(side*4.53,7.55,.93);tub(side*4.1,10.75,.86)
   tub(side*1.97,-7.73,.97);tub(side*5.25,2.68,.83)
   for(let j=0;j<50;j++){
     const x=side*(3.26+rand()*3.5), z=11+rand()*1.54
     put(rockG,x,.1,z,.04,.16,.055,pick(leafs),rand(),rand())
     if(j%2)put(rockG,x,.223,z,.073,.075,.066,pick(flowers))
   }
 }
 for(const [x,y,z] of lampPlaces){
   pole(x,y-.50,z,.11,.042,brass)
   pole(x,y+.314,z,.308,.041,brass)
   pole(x,y+.639,z,.023,.16,iron)
   ball(x,y+.711,z,.053,.063,.053,brass)
 }
 // Jetty details are kept outside the walking lane.
 for(const z of [4.13,7.87]){
   for(let i=0;i<4;i++){
     const x=-26.44-i*2.03
     for(let k=0;k<4;k++)pole(x,.37+k*.061,z,.164,.05,'#dfbe88')
   }
   for(const x of [-29,-33.5]){
     const t=new T.TorusGeometry(.33,.107,6,32)
     const ring=new T.Mesh(t,new T.MeshStandardMaterial({color:'#df5b2d'}))
     ring.position.set(x,.42,z);scene.add(ring)
     for(const side of [-1,1]){box(x,.42+side*.33,z,.134,.214,.204,'#fff1cc');box(x+.33*side,.42,z,.213,.13,.217,'#fff1cc')}
   }
 }
 for(let j=0;j<28;j++)for(const z of [4.51,7.49])pole(-23-j*.423,.027,z,.032,.014,iron)
 const flagGeo=new T.BufferGeometry(),points=[],colors=[]
 for(const {a,b,c,color} of flagPieces){
   const col=new T.Color(color)
   for(const v of [a,b,c]){points.push(v.x,v.y,v.z);colors.push(col.r,col.g,col.b)}
 }
 const attr=new T.Float32BufferAttribute(points,3)
 attr.setUsage(T.DynamicDrawUsage)
 flagGeo.setAttribute('position',attr)
 flagGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 flagGeo.computeVertexNormals()
 const cloth=new T.Mesh(flagGeo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 scene.add(cloth)
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96
 const c=canvas.getContext('2d'),fade=c.createRadialGradient(48,48,0,48,48,48)
 for(const [stop,col] of [[0,'#fff9cd'],[.145,'#ffcf65c4'],[.33,'#ffa12b51'],[1,'#ff711000']])fade.addColorStop(stop,col)
 c.fillStyle=fade;c.fillRect(0,0,96,96)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 const glow=new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0})
 const lamps=new T.Group()
 for(const [x,y,z] of lampPlaces){
   const g=new T.Sprite(glow);g.position.set(x,y,z);g.scale.setScalar(2.13);lamps.add(g)
   const light=new T.Mesh(new T.CylinderGeometry(.189,.189,.554,10),new T.MeshBasicMaterial({color:'#fff1a6'}))
   light.position.set(x,y,z);lamps.add(light)
 }
 lamps.visible=false;scene.add(lamps)
 const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches
 return {
   light(value){lamps.visible=value>.1;glow.opacity=value*.96},
   update(time){
     if(!animate)return
     flagPieces.forEach(({c},i)=>{
       const t=4*time+c.x*1.24+c.z
       attr.setXYZ(i*3+2,c.x+.043*Math.sin(t),c.y+.053*Math.cos(t),c.z+.22*Math.sin(t)+.035*Math.sin(t*2.7))
     })
     attr.needsUpdate=true
   }
 }
}
