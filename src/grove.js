import * as T from 'three'

// One continuous trunk mesh plus a wind-driven crown mesh. Clusters carry
// an upward colour gradient; two-sided leaf pairs break the silhouette.
export function addGrove(scene, trees){
 let seed=343021
 const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646
 const v=(...xyz)=>new T.Vector3(...xyz)
 const tau=Math.PI*2
 const Y=v(0,1,0)
 const leaf={positions:[],colors:[]},wood={positions:[],colors:[]}
 function tri(dest,a,b,c,color,shade=1){
   dest.positions.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z)
   for(let n=0;n<3;n++)dest.colors.push(color.r*shade,color.g*shade,color.b*shade)
 }
 function branch(a,b,r,R){
   const axis=b.clone().sub(a).normalize(),basis=axis.clone().cross(v(1,0,0)).normalize()
   const side=basis.clone().cross(axis)
   const ring=(p,h)=>Array.from({length:9},(_,i)=>p.clone().addScaledVector(basis,h*Math.cos(i*tau/9)).addScaledVector(side,h*Math.sin(i*tau/9)))
   const lo=ring(a,r),hi=ring(b,R)
   for(let i=0;i<9;i++){
     const next=(i+1)%9,c=new T.Color(i%3===0?'#7b482f':'#885233')
     tri(wood,lo[i],hi[i],hi[next],c)
     tri(wood,lo[i],hi[next],lo[next],c)
   }
 }
 const sphere=new T.IcosahedronGeometry(1,1).attributes.position
 const fruit=new T.IcosahedronGeometry(1,0).attributes.position
 function lump(center,axes,low,high,orange=false){
   const geo=orange?fruit:sphere
   const point=i=>v(geo.getX(i),geo.getY(i),geo.getZ(i))
   const toWorld=p=>p.multiply(axes).add(center)
   for(let j=0;j<geo.count;j+=3){
     const a=point(j),b=point(j+1),c=point(j+2)
     const blend=T.MathUtils.clamp(.52+.14*(a.y+b.y+c.y)+rand()*.13-.05,0,1)
     tri(leaf,toWorld(a),toWorld(b),toWorld(c),low.clone().lerp(high,blend),.88+rand()*.16)
   }
 }
 function scatter(center,axes,low,high,count,size){
   for(let j=0;j<count;j++){
     const a=rand()*tau,dy=2*rand()-1,r=Math.sqrt(1-dy*dy)
     const normal=v(Math.sin(a)*r,dy,Math.cos(a)*r)
     const p=normal.clone().multiply(axes).multiplyScalar(.94).add(center)
     const color=low.clone().lerp(high,T.MathUtils.clamp(.6+.31*dy+.45*(rand()-.45),0,1))
     const L=size*(.115+rand()*.139)
     const sideways=normal.clone().cross(Y).normalize()
     for(const side of [1,-1]){
       const dir=normal.clone().multiplyScalar(.63).addScaledVector(sideways,side*.73)
       dir.y+=.19+rand()*.42
       const edge=dir.clone().cross(v(.27,.95,rand()-.5)).normalize().multiplyScalar(L*.35)
       const end=p.clone().addScaledVector(dir,L)
       const mid=p.clone().lerp(end,.46);mid.y+=L*.18
       const l=mid.clone().add(edge),rr=mid.clone().sub(edge)
       tri(leaf,p,l,end,color,.87);tri(leaf,p,end,rr,color,1.15)
     }
   }
 }
 for(const [x,z,s,kind] of trees){
   const near=Math.abs(x)<12&&Math.abs(z)<14
   const point=(u,y,w)=>v(x+s*u,s*y,z+s*w)
   const avenue=Math.abs(z-7.3)<.05
   const lean=(rand()-.5)*.34
   const root=point(0,0,0),knot=point(lean*.48,1.12,.03),fork=point(lean,2.04,0)
   branch(root,knot,.268*s,.182*s)
   branch(knot,fork,.19*s,.165*s)
   if(kind===2){
     // Narrow, stacked cypress fans keep the bookstore entrance visible.
     for(let k=0;k<7;k++){
       const p=point(lean*.55,1.91+k*.515,0)
       const w=(.77-k*.074)*s
       const axes=v(w,.99*s,w),lo=new T.Color('#205345'),hi=new T.Color('#629446')
       lump(p,axes,lo,hi)
       scatter(p,axes,lo,hi,near?35:14,s*.85)
     }
     continue
   }
   const golden=kind===1
   const low=new T.Color(golden?'#a94a26':'#286045')
   const sun=new T.Color(golden?'#ffc344':'#a9c941')
   const bias=rand()*.7
   branch(fork,point(lean*.78,4.32,0),.15*s,.077*s)
   for(let j=0;j<16;j++){
     const a=bias+j*2.399,dx=Math.cos(a),dz=Math.sin(a)
     const top=j>=10
     const spread=top?.65:1.29
     const h=top?4.32+rand()*.57:2.93+rand()*.88
     const m=.78+rand()*.35
     const p=point(lean+dx*spread+(avenue?Math.sign(x)*.43:0),h+(avenue?.17:0),dz*spread)
     if(j<6){
       const crook=point(lean+dx*.82,2.51+rand()*.27,dz*.82)
       branch(fork,crook,.132*s,.09*s)
       branch(crook,p,.092*s,.038*s)
     }
     const axes=v(1.13*m*s,(top?.87:.75)*m*s,.97*m*s)
     const lo=low.clone().lerp(sun,top?.25:.02)
     const hi=low.clone().lerp(sun,(top?.85:.45)+rand()*.14)
     lump(p,axes,lo,hi)
     scatter(p,axes,lo,hi,near?45:13,s)
     if(!golden&&j%2===0&&!top){
       for(let k=0;k<3;k++){
         const u=a+k*.38
         const base=p.clone().add(v(Math.cos(u)*axes.x*.77,-axes.y*(.65+rand()*.24),Math.sin(u)*axes.z*.77))
         const r=(.085+.042*rand())*s
         lump(base,v(r,r,r),new T.Color('#cf5313'),new T.Color('#ffb429'),true)
       }
     }
   }
 }
 const breeze={value:0}
 for(const batch of [wood,leaf]){
   const geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(batch.positions,3))
   geom.setAttribute('color',new T.Float32BufferAttribute(batch.colors,3))
   geom.computeVertexNormals()
   const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
   if(batch===leaf){
     mat.onBeforeCompile=shader=>{
       shader.uniforms.breeze=breeze
       shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
          vec3 transformed = position;
          float flutter=sin(position.x*1.8+position.z+breeze*2.1);
          transformed.x+=.044*flutter+.017*sin(position.y*16.0+breeze*2.8);
          transformed.z+=.023*sin(position.y+position.x+breeze*1.85);
       `)
     }
   }
   const obj=new T.Mesh(geom,mat)
   obj.castShadow=obj.receiveShadow=true
   scene.add(obj)
 }
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
 return {update(t){if(!calm)breeze.value=t}}
}
