import * as T from 'three'
import {reefs} from './offshore.js'

// Distances to the actual islets let the water shader draw a line of foam
// and an aquamarine shelf without sampling dozens of islands per fragment.
export function coastTexture(){
 const n=768,k=n/320,pixels=new Uint8Array(n*n)
 for(const {x,z,rx,rz,yaw} of reefs){
   const c=Math.cos(yaw),s=Math.sin(yaw),r=Math.max(rx,rz)+12
   const endX=Math.min(n,Math.ceil((x+r+160)*k))
   const endZ=Math.min(n,Math.ceil((z+r+160)*k))
   for(let j=Math.max(0,Math.floor((z-r+160)*k));j<endZ;j++){
     for(let i=Math.max(0,Math.floor((x-r+160)*k));i<endX;i++){
       const dx=(i+.5)/k-160-x,dz=(j+.5)/k-160-z
       const a=dx*c-dz*s,b=dx*s+dz*c
       const dist=Math.hypot(a,b)*(1-.93/Math.max(.0001,Math.hypot(a/rx,b/rz)))
       const idx=j*n+i
       pixels[idx]=Math.max(pixels[idx],Math.min(255,255*(1-dist/11)))
     }
   }
 }
 const t=new T.DataTexture(pixels,n,n,T.RedFormat)
 t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true
 return t
}

// Jagged basalt faces, sunlit grass shelves and clusters of cypress trees.
// All islets are batched together and use the same footprints as the chart.
export function addCliffs(root){
 const points=[],colors=[]
 let seed=14539
 const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646
 function triangle(a,b,c,shade,lo,hi){
   const color=new T.Color(shade)
   points.push(...a,...b,...c)
   for(const factor of [lo,hi,hi])colors.push(color.r*factor,color.g*factor,color.b*factor)
 }
 for(const rock of reefs){
   const {x,z,tall,rx,rz,yaw,trees}=rock
   const c=Math.cos(yaw),s=Math.sin(yaw),phase=rand()*6.28
   const stone=new T.Color(rock.stone).lerp(new T.Color('#69798f'),.44)
   const heath=new T.Color(rock.grass).lerp(new T.Color('#a3bf56'),.44)
   const levels=[
     [-.16,1,0x526873,.63],[.035,.98,stone,.84],[.16,.91,stone,.86],
     [.21,.85,stone,.91],[.31,.86,stone,1],[.49,.76,stone,.83],
     [.54,.70,stone,1.04],[.59,.694,heath,.96],[.63,.72,heath,.97],
     [.73,.63,heath,1.13],[.89,.45,heath,1.16],[.99,.25,heath,1.16],[1.04,0,heath,1.2]
   ]
   const sides=14
   const angles=Array.from({length:sides},(_,i)=>{
     const a=2*Math.PI*(i+rand()*.24)/sides,r=.90+.13*rand()
     return {a,r,y:.91+.13*rand(),shade:.87+.21*rand()}
   })
   let previous
   for(const [height,radius,col,brightness] of levels){
     const row=angles.map(({a,r,y})=>{
       const inset=radius*r*(1+.044*Math.sin(height*33+a*3+phase))
       const u=rx*inset*Math.cos(a),v=rz*inset*Math.sin(a)
       const variation=radius*(height*(y-1)+.026*Math.sin(a*3+phase))
       return [x+c*u+s*v,-1+tall*(height+variation),z-s*u+c*v]
     })
     if(previous)for(let i=0;i<sides;i++){
       const next=(i+1)%sides,k=angles[i].shade*brightness
       triangle(previous[i],row[i],previous[next],col,k*.93,k)
       if(radius)triangle(previous[next],row[i],row[next],col,k*.94,k)
     }
     previous=row
   }
   for(const [tx,,tz,,width,height] of trees){
     const px=x+(tx-x)*.63,pz=z+(tz-z)*.63
     const base=tall*.77-1
     for(let l=0;l<3;l++){
       const r=width*(1-l*.23),y=base+l*height*.21
       const ring=Array.from({length:7},(_,i)=>[px+r*Math.cos(i*.898),y,pz+r*Math.sin(i*.898)])
       for(let i=0;i<7;i++)triangle(ring[i],[px,y+height*.78,pz],ring[(i+1)%7],l===0?0x285648:0x397358,.72,1.12)
     }
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 const mountains=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,flatShading:true}))
 mountains.raycast=()=>{}
 root.add(mountains)
}
