import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const cream='#fff1cd', blue='#137e8c', deep='#193e50', orange='#f2632b'
const brass='#eba34e', oak='#b76a3a', line='#e8bb7d', pi=Math.PI
const paint=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:.72})

// Bake the painted parts into a single mesh per independently moving piece.
function workshop(){
  const parts=[]
  function add(g,color,x=0,y=0,z=0){
    if(g.index)g=g.toNonIndexed()
    g.deleteAttribute('uv')
    g.translate(x,y,z)
    const rgb=new T.Color(color), data=new Float32Array(g.attributes.position.count*3)
    for(let i=0;i<data.length;i+=3)rgb.toArray(data,i)
    g.setAttribute('color',new T.BufferAttribute(data,3))
    parts.push(g)
  }
  function quad(color,a,b,c,d){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3))
    g.computeVertexNormals()
    add(g,color)
  }
  function box(color,x,y,z,w,h,l){add(new T.BoxGeometry(w,h,l),color,x,y,z)}
  function disc(color,x,y,z,r,h,top=r){add(new T.CylinderGeometry(top,r,h,16),color,x,y,z)}
  function ring(color,x,y,z,r,t,tilt=pi/2){add(new T.TorusGeometry(r,t,6,20).rotateX(tilt),color,x,y,z)}
  function rod(color,a,b,r){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a))
    const g=new T.CylinderGeometry(r,r,v.length(),8)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
    add(g,color,...a.map((n,i)=>(n+b[i])/2))
  }
  function finish(){
    const mesh=new T.Mesh(mergeGeometries(parts),paint)
    mesh.castShadow=mesh.receiveShadow=true
    return mesh
  }
  return {add,quad,box,disc,ring,rod,finish}
}

export function createSkiff(){
  const boat=new T.Group()
  const {add,quad,box,disc,ring,rod,finish}=workshop()
  // Longitudinal stations: stern to stem, half beam, sheer height.
  const stations=[[-1.44,.56,.69],[-1.12,.635,.675],[-.55,.68,.665],[.22,.69,.68],
    [.79,.64,.71],[1.22,.51,.77],[1.56,.30,.82],[1.825,.025,.88]]
  const perimeter=[...stations,...stations.slice().reverse().map(([z,w,h])=>[z,-w,h])]
  function section([z,w,h]){
    return [[.48*w,-.23,z*.87],[.83*w,.08,z*.94],[.85*w,.13,z*.95],
      [.965*w,h-.16,z*.99],[w,h-.05,z],[w,h,z],[.87*w,h,z],[.87*w,.42,z]]
  }
  const colors=[deep,orange,cream,blue,oak,'#edac65',cream]
  perimeter.forEach((p,i)=>{
    const a=section(p),b=section(perimeter[(i+1)%perimeter.length])
    colors.forEach((c,j)=>quad(c,a[j],b[j],b[j+1],a[j+1]))
  })
  for(let i=1;i<stations.length;i++){
    const [z,w]=stations[i-1],[end,v]=stations[i]
    const point=(x,width,depth)=>[x*width*.87,.43,depth]
    for(let j=-4;j<=4;j++){
      const l=(j-.5)/4.5,r=(j+.5)/4.5
      quad(['#cd834c','#e2a166','#d89254'][(j+4)%3],point(l,w,z),point(l,v,end),point(r,v,end),point(r,w,z))
    }
  }
  for(const s of [-1,1]){
    // Rope lashings and two striped cork fenders per gunwale.
    for(const [z,w,h] of [[-.79,.73,.67],[.63,.731,.70]]){
      const x=s*w
      rod(line,[x*.79,h-.04,z],[x*.94,h+.042,z],.018)
      rod(line,[x*.94,h+.042,z],[x,.49,z],.017)
      ring(line,x*.94,h+.035,z,.032,.014,0)
      disc(blue,x,.36,z,.072,.266)
      disc(cream,x,.36,z,.078,.181)
      disc(orange,x,.36,z,.079,.036)
      disc(line,x,.51,z,.052,.04,.023)
    }
    const rail=[[.59*s,.71,.79],[.47*s,.77,1.22],[.27*s,.82,1.56],[0,.88,1.79]]
    rail.forEach(([x,y,z],i)=>{
      if(i<3)rod(brass,[x,y,z],[x,y+.2,z],.017)
      if(i){const [a,b,c]=rail[i-1];rod(cream,[a,b+.2,c],[x,y+.2,z],.021)}
    })
    box(deep,s*.46,.807,1.22,.12,.074,.14)
    box(s===1?'#26bf95':orange,s*.46,.857,1.22,.10,.04,.11)
    box(oak,s*.47,.52,-1.03,.08,.2,.32)
  }
  rod(brass,[0,.87,1.79],[0,1.08,1.79],.019)
  // Aft bench, life preserver and a coil of mooring line.
  box(oak,0,.625,-1.03,1.1,.058,.38)
  for(let i=-1;i<2;i++)box('#e59b56',0,.658,-1.03+i*.125,1.1,.022,.115)
  ring(orange,-.286,.72,-1.03,.15,.052)
  for(const s of [-1,1]){
    box(cream,-.286+s*.15,.72,-1.03,.107,.105,.061)
    box(cream,-.286,.72,-1.03+s*.15,.061,.105,.107)
  }
  for(let i=0;i<4;i++)ring(line,.31,.693+i*.027,-1.03,.124-i*.009,.019)
  rod(line,[.42,.76,-1.03],[.54,.707,-1.36],.016)
  // Varnished console and a six-spoke wheel facing aft.
  box(blue,0,.86,.574,.46,.86,.32)
  box(cream,0,1.196,.56,.54,.32,.35)
  box(oak,0,1.373,.56,.59,.065,.405)
  disc(deep,0,1.43,.637,.084,.056)
  disc(brass,0,1.462,.637,.068,.018)
  rod(deep,[0,1.42,.36],[0,1.31,.57],.051)
  ring(oak,0,1.44,.351,.205,.026,.28)
  for(let i=0;i<6;i++){
    const x=Math.cos(i*pi/3),y=Math.sin(i*pi/3)
    rod(brass,[0,1.44,.351],[x*.21,1.44+y*.202,.351+y*.058],.013)
  }
  rod(brass,[0,1.449,.321],[0,1.43,.38],.049)
  rod(deep,[.35,.98,.54],[.35,1.315,.36],.022)
  disc(orange,.35,1.335,.36,.044,.062)
  box(brass,.275,1,.54,.154,.12,.12)
  // Rounded enamel engine housing and rear cooling vents.
  box(deep,0,.32,-1.577,.195,.93,.19)
  box(brass,0,.6,-1.461,.345,.08,.257)
  for(const [color,y,h,r,t] of [[deep,.543,.16,.14,.21],[orange,.66,.074,.21,.21],
    [cream,.79,.186,.21,.21],[blue,.922,.078,.21,.163]]){
    add(new T.CylinderGeometry(t,r,h,12).scale(1.08,1,1),color,0,y,-1.615)
  }
  for(let i=0;i<3;i++)box(deep,0,.747+.042*i,-1.815,.157,.017,.02)
  const hull=finish()
  boat.add(hull)
  const foam=new T.InstancedMesh(new T.CircleGeometry(1,8).rotateX(-pi/2),
    new T.MeshBasicMaterial({color:'#ebfff9',transparent:true,opacity:.76,depthWrite:false}),48)
  foam.frustumCulled=false
  foam.raycast=()=>{}
  foam.count=0
  boat.add(foam)
  const m=new T.Matrix4()
  boat.userData.update=(time,speed=0)=>{
    const k=Math.min(1,Math.abs(speed)/9)
    hull.rotation.x=-.031*k+.008*Math.sin(time*2.2)
    hull.rotation.z=.018*Math.sin(time*1.7)
    foam.count=k>.035?48:0
    if(!foam.count)return
    const level=Math.round(boat.position.y)-boat.position.y+.018
    for(let i=0;i<48;i++){
      const side=i%2?1:-1, jet=i>=32
      const f=(Math.floor(i/2)/(jet?8:16)+time*(.63+.77*k))%1
      const size=k*(1-f)*(.58+.34*Math.sin(i*31+time*4))
      const spread=jet ? .1+.4*f : .62+1.2*f
      const z=jet?-1.63-f*(1+4*k):.74-f*(3+3*k)
      m.makeScale(size*.185,1,size*.57)
      m.setPosition(side*(spread+.065*Math.sin(i*17)),level,z)
      foam.setMatrixAt(i,m)
    }
    foam.instanceMatrix.needsUpdate=true
  }
  return boat
}

export function createBuoy(color=orange){
  const buoy=new T.Group()
  const {disc,ring,finish}=workshop()
  disc(deep,0,.005,0,.39,.35,.55)
  ring(deep,0,.18,0,.515,.062)
  disc(color,0,.295,0,.52,.23,.435)
  disc(cream,0,.475,0,.435,.13,.36)
  disc(color,0,.68,0,.36,.28,.19)
  disc(brass,0,.863,0,.18,.086)
  disc(deep,0,1.81,0,.046,1.84)
  disc(cream,0,1.4,0,.049,.33)
  disc(brass,0,2.742,0,.08,.116,.055)
  buoy.add(finish())
  const flag=workshop()
  let last=[0,2.64,0],bottom=[0,1.92,0]
  for(let i=1;i<=8;i++){
    const f=i/8,z=.112*Math.sin(f*7.6),x=1.42*f
    const a=[x,2.64-.18*f,z],b=[x,1.92+.255*f,z]
    flag.quad(i===3?cream:color,last,a,b,bottom)
    last=a;bottom=b
  }
  const cloth=flag.finish()
  buoy.add(cloth)
  buoy.userData.update=time=>{cloth.rotation.y=.46+.2*Math.sin(time*3.3+buoy.position.x)}
  return buoy
}
