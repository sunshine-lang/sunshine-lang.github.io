// XZ coordinates are metres. Store the drawable buildings and their wall footprint together.
export const houses=[
 {id:'valet',x:-8.7,z:-1.65,a:.54},
 {id:'sfumato',x:8.7,z:-1.65,a:-.54},
 {id:'library',x:0,z:-12.1,a:0}
]
export function localToMap(h,x,z){
 const c=Math.cos(h.a),s=Math.sin(h.a)
 return {x:h.x+c*x+s*z,z:h.z+c*z-s*x}
}
export const places=[
 {id:'valet',title:'Valet 电脑工坊',note:'分步回放一次 Agent 运行',color:'#166456',...localToMap(houses[0],-.62,1.91),face:-.376,icon:'monitor'},
 {id:'sfumato',title:'Sfumato 印刷店',note:'看笔记、分镜与图文成品',color:'#b94920',...localToMap(houses[1],-.42,2.08),face:.653,icon:'printer'},
 {id:'library',title:'灯塔书屋',note:'两篇开发手记',color:'#345d90',...localToMap(houses[2],0,.93),face:0,icon:'book'},
 {id:'tower',title:'东岸灯塔',note:'瞭望全岛，认识 Sunshine',color:'#b14e2b',x:18,z:-10.95,face:0,icon:'sun'},
 {id:'pier',title:'西岸码头',note:'驾船出海 · 开源贡献',color:'#166977',x:-32.9,z:6,face:-Math.PI/2,icon:'merge'},
 {id:'cat',title:'橘猫的午后',note:'一位晒太阳的朋友',color:'#ad621d',x:4.39,z:5.54,face:.69,icon:'cat'}
]
export const start={x:0,z:11.8}
export function makeNavigation(){
 const solids=[]
 // A circular character against rounded corners on oriented boxes.
 function wall(x,z,width,depth,a=0,height=5){
   const rect={x,z,w:width/2,d:depth/2,c:Math.cos(a),s:Math.sin(a),height}
   rect.reach=Math.hypot(rect.w,rect.d)+1
   solids.push(rect)
 }
 function disk(x,z,r,height=4){solids.push({x,z,r,reach:r+1,height})}
 for(const house of houses){
   const add=(x,z,w,d,h)=>{
     const at=localToMap(house,x,z);wall(at.x,at.z,w,d,house.a,h)
   }
   add(0,-3,8.25,.88)
   for(const sign of [-1,1]){
     add(sign*3.77,0,.99,6.74)
     add(sign*2.70,3.23,2.875,.47)
   }
   if(house.id==='valet')add(0,-1.44,3.95,2.84,2.7)
   if(house.id==='sfumato')add(0,-1.34,2.16,2.17,2.75)
   if(house.id==='library'){
      add(0,-2.72,7.5,.55,3.8)
      add(-2.45,-.92,1.68,1.08,1.55)
   }
 }
 for(const side of [-1,1])for(const [x,z] of [[4.53,7.55],[4.1,10.75],[1.97,-7.73],[5.25,2.68]])disk(x*side,z,.36,.75)
 for(const x of [-4.32,4.32])disk(x,3.06,.10,5.8)
 disk(18,-14,2.16,14)
 disk(5.75,5.04,.67,.66)
 function blocked(x,z,r=.34,y=0){
   if(y===0&&x*x+z*z>(25.47-r)**2 && !(x<=-21.8&&x>=-34.86+r&&Math.abs(z-6)<1.82-r))return true
   for(const o of solids){
     if(y>o.height)continue
     const dx=x-o.x,dz=z-o.z
     if(Math.abs(dx)>o.reach||Math.abs(dz)>o.reach)continue
     if(o.r){if(dx*dx+dz*dz<(r+o.r)**2)return true;continue}
     const u=Math.max(0,Math.abs(dx*o.c-dz*o.s)-o.w)
     const v=Math.max(0,Math.abs(dx*o.s+dz*o.c)-o.d)
     if(u*u+v*v<r*r)return true
   }
   return false
 }
 function inside(x,z){
   return houses.find(h=>Math.abs((x-h.x)*Math.cos(h.a)-(z-h.z)*Math.sin(h.a))<3.82&&Math.abs((x-h.x)*Math.sin(h.a)+(z-h.z)*Math.cos(h.a))<3.23)
 }
 const route=routePlanner(blocked,.38,164,140,-35.5,-26)
 return {disk,wall,blocked,inside,route,solids}
}

export function routePlanner(blocked,cell,W,H,x0,z0){
 function clear(a,b,r=.39){
   const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.13)
   for(let i=1;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,r))return false
   return true
 }
 // Cached walkability grid. Routes never cross a diagonal wall or snap through a doorway.
 const N=W*H,walk=new Uint8Array(N)
 const point=i=>({x:i%W*cell+x0,z:Math.floor(i/W)*cell+z0})
 let didBake=false
 function route(from,to){
   if(clear(from,to))return [to]
   if(!didBake){
     for(let i=0;i<N;i++){const a=point(i);walk[i]=+!blocked(a.x,a.z,.435)}
     didBake=true
   }
   function nearest(p,origin=false){
     let best=Infinity,key=-1
     for(let i=0;i<N;i++){
       if(!walk[i])continue
       const a=point(i),d=(a.x-p.x)**2+(a.z-p.z)**2
       if(d<best&&(!origin||(d<1.8&&clear(p,a,.337)))){best=d;key=i}
     }
     return key
   }
   const first=nearest(from,true),dest=nearest(to)
   if(first<0||dest<0)return []
   const queue=new Int32Array(N),parent=new Int32Array(N).fill(-1)
   let n=0,k=1;queue[0]=first;parent[first]=first
   while(n<k&&parent[dest]===-1){
     const a=queue[n++]
     const column=a%W
     for(const delta of [1,-1,W,-W]){
       // Open water reaches the grid edges. Adjacent array indices across
       // a row break are on opposite sides of the chart.
       if((delta===1&&column===W-1)||(delta===-1&&column===0))continue
       const b=a+delta
       if(!walk[b]||parent[b]!==-1)continue
       parent[b]=a;queue[k++]=b
     }
   }
   if(parent[dest]===-1)return []
   const raw=[]
   for(let i=dest;i!==first;i=parent[i])raw.unshift(point(i))
   raw.unshift(point(first))
   if(clear(point(dest),to))raw.push(to)
   const result=[]
   for(let j=0;j<raw.length;){
     let end=raw.length-1
     while(end>j&&!clear(result.at(-1)||from,raw[end]))end--
     result.push(raw[end]);j=end+1
   }
   return result
 }
 return route
}
