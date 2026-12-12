import * as THREE from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const pi=Math.PI, half=pi/2
const schemes={
  valet:{wall:'#f8e5be',accent:'#16736b',roof:'#327f7c',shade:'#19494a',trim:'#c99050',paper:'#154b49',text:'#ffedc0',title:'Valet'},
  sfumato:{wall:'#ffe1ac',accent:'#bf4925',roof:'#ce5632',shade:'#80432f',trim:'#ed9651',paper:'#a53c21',text:'#fff2cc',title:'Sfumato'},
  library:{wall:'#ffebc5',accent:'#4f7890',roof:'#3a6983',shade:'#223f54',trim:'#c48b50',paper:'#1f445a',text:'#fff2c9',title:'灯塔书屋'}
}
function surface(draw,width=1024,height=256){
  if(typeof document==='undefined')return new THREE.MeshBasicMaterial({color:0xefe1c4})
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  const c=canvas.getContext('2d')
  draw(c,width,height)
  const map=new THREE.CanvasTexture(canvas)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  return new THREE.MeshBasicMaterial({map})
}
function nameplate(s,id){
  return surface((c,w,h)=>{
    c.fillStyle=s.paper;c.fillRect(0,0,w,h)
    c.strokeStyle=s.text;c.lineWidth=4;c.strokeRect(12,12,w-24,h-24)
    c.fillStyle=s.text;c.textAlign='center';c.textBaseline='middle'
    c.font=id==='library'?'900 159px "Songti SC", "Noto Serif CJK SC", serif':id==='valet'?'bold 183px Georgia,serif':'bold 174px Georgia,serif'
    c.fillText(s.title,w/2,h/2+10,w-295)
    for(const x of [87,w-87]){
      c.save();c.translate(x,h/2)
      c.beginPath()
      for(let j=0;j<8;j++){
        const r=j%2?10:32
        c.lineTo(r*Math.sin(j*pi/4),r*Math.cos(j*pi/4))
      }
      c.fill();c.restore()
    }
  })
}
function printArt(id,variation){
  return surface((c,w,h)=>{
    c.fillStyle='#fff0c9';c.fillRect(0,0,w,h)
    const colorSets=[['#e5733e','#779e90','#347280','#1c4852'],['#e5af52','#e18455','#9b5332','#573b34']]
    const pal=colorSets[variation]
    c.fillStyle=pal[0];c.beginPath();c.arc(variation?159:93,99,58,0,2*pi);c.fill()
    if(id==='valet'){
      for(let j=0;j<6;j++){
        c.lineWidth=6;c.strokeStyle=pal[(j%3)+1];c.beginPath()
        for(let x=0;x<=w;x+=2)c.lineTo(x,130+j*21+Math.sin(x*.035+.6*j)*34)
        c.stroke()
      }
    }else{
      pal.slice(1).forEach((t,i)=>{
        c.fillStyle=t;c.beginPath();c.moveTo(0,h)
        for(let x=0;x<=w;x++)c.lineTo(x,140+35*i+Math.sin(x*.031+2*i)*29)
        c.lineTo(w,h);c.closePath();c.fill()
      })
    }
    c.fillStyle='#fff0c9';c.fillRect(0,265,w,55);c.fillStyle=pal[3]
    c.font='bold 14px monospace';c.textAlign='center'
    c.fillText('S U N S H I N E',128,294)
  },256,320)
}
// Local +z faces the street. All pieces sharing a finish are baked into one draw.
export function createShop(id){
  const g=new THREE.Group(),s=schemes[id],library=id==='library',press=id==='sfumato',tech=id==='valet'
  g.name=id+' shop'
  const pieces=new Map()
  const plaster=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.87})
  const joinery=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7})
  const inner=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,emissive:0x6a4527,emissiveIntensity:.4})
  const metal=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.45,metalness:.28})
  const bulb=new THREE.MeshBasicMaterial({vertexColors:true})
  const glass=new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.37,side:THREE.DoubleSide,metalness:.15,roughness:.24,depthWrite:false})
  const badge=nameplate(s,id),prints=library?[]:[printArt(id,0),printArt(id,1)]
  const gold='#e5aa54',ivory='#fff2cc',wood='#895336',dark='#533526',leaf=['#56983f','#7aaf37','#297355','#385f38']
  let seed=press?21:tech?44:27
  const rand=()=>((seed=(seed*16807)%2147483647)-1)/2147483646
  const pick=a=>a[Math.floor(rand()*a.length)]
  let frame=new THREE.Matrix4()
  const noopRotation=new THREE.Euler()
  function at(x,y,z,rot,fn){
    const saved=frame
    frame=frame.clone().multiply(new THREE.Matrix4().makeRotationY(rot).setPosition(x,y,z))
    fn()
    frame=saved
  }
  function add(geo,m,color,x,y,z,rot=noopRotation){
    const a=geo.index?geo.toNonIndexed():geo
    a.applyMatrix4(frame.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(rot).setPosition(x,y,z)))
    if(m.vertexColors){
      const rgb=new THREE.Color(color),data=new Float32Array(a.attributes.position.count*3)
      for(let j=0;j<data.length;j+=3)rgb.toArray(data,j)
      a.setAttribute('color',new THREE.BufferAttribute(data,3))
    }
    if(!pieces.has(m))pieces.set(m,[])
    pieces.get(m).push(a)
    if(a!==geo)geo.dispose()
  }
  function box(x,y,z,w,h,d,color,m=joinery,rx=0,ry=0,rz=0){
    add(new THREE.BoxGeometry(w,h,d),m,color,x,y,z,new THREE.Euler(rx,ry,rz))
  }
  function cylinder(x,y,z,r,h,color,ax='y',n=12,m=joinery,r2=r){
    add(new THREE.CylinderGeometry(r,r2,h,n),m,color,x,y,z,new THREE.Euler(ax==='z'?half:0,0,ax==='x'?half:0))
  }
  function ball(x,y,z,w,h,d,color,m=joinery,rz=0){
    add(new THREE.IcosahedronGeometry(1,0).scale(w,h,d),m,color,x,y,z,new THREE.Euler(0,0,rz))
  }
  const face=(x,y,z,w,h,m)=>add(new THREE.PlaneGeometry(w,h),m,0xffffff,x,y,z)
  function beam(ax,ay,bx,by,z,width,d,color){
    box((ax+bx)/2,(ay+by)/2,z,Math.hypot(ax-bx,ay-by),width,d,color,joinery,0,0,Math.atan2(by-ay,bx-ax))
  }
  function wall(a,b,bot,top,m=s.wall){
    box((a+b)/2,(bot+top)/2,0,b-a,top-bot,.22,m,plaster)
    if(bot===0){
      box((a+b)/2,.224,0,b-a,.448,.274,s.shade)
      box((a+b)/2,.48,0,b-a,.085,.306,s.trim)
    }
  }
  function windowUnit(x,w,front){
    const base=1.05,top=2.88,mid=(base+top)*.5
    wall(x-w/2,x+w/2,0,base)
    wall(x-w/2,x+w/2,top,4.29)
    box(x,mid,0,w,top-base,.025,'#90d1cd',glass)
    for(const k of [-1,1]){
      box(x+k*w/2,mid,0,.13,1.96,.325,s.shade)
      box(x+k*(w/2-.087),mid,.091,.055,1.86,.078,ivory)
      box(x,mid+k*.915,0,w+.20,.115,.32,s.shade)
    }
    box(x,mid,0,.06,1.84,.141,ivory)
    box(x,2.35,0,w,.062,.135,ivory)
    box(x,1.006,.064,w+.32,.12,.472,wood)
    if(!front){
      for(const k of [-1,1]){
        box(x+k*(w/2+.25),mid,.152,.324,1.738,.067,s.accent)
        for(let i=0;i<5;i++)box(x+k*(w/2+.25),1.32+i*.32,.191,.28,.108,.047,s.shade)
      }
    }else{
      const stripes=tech?7:9
      for(let i=0;i<stripes;i++){
        const ww=(w+.27)/stripes,xx=x+(i+.5-stripes*.5)*ww,col=i%2?ivory:s.accent
        box(xx,2.955,.246,ww+.001,.067,.497,col,joinery,.471)
        box(xx,2.79,.462,ww+.001,.17,.038,col)
        cylinder(xx,2.707,.462,ww/2,.042,col,'z',12)
      }
      box(x,.87,.273,w+.13,.272,.315,wood)
      box(x,.991,.273,w+.18,.06,.36,s.trim)
      for(let i=0;i<21;i++){
        const xx=x+(rand()-.5)*w, yy=1.12+rand()*.155,zz=.26+rand()*.121
        ball(xx,yy-.043,zz,.16,.18,.114,pick(leaf),joinery,(rand()-.5)*1.35)
        if(i%2===0)ball(xx,yy+.068,zz+.025,.081,.071,.085,pick(['#ffe059','#ff815d','#fff4e8','#e04b43']))
      }
    }
  }
  // A continuous floor and lintels leave the middle 2.65 m of the facade open.
  for(let i=0;i<20;i++)box(0,-.009,-3.1+i*.32,7.92,.088,.316,pick(['#c88551','#cea16e','#cc915b','#d39a5b']),inner)
  box(0,4.169,0,7.91,.137,6.44,'#f5dfb3',inner)
  // Exposed roof beams and warm milk-glass pendants.
  for(const z of [-2.54,0,2.54])box(0,4.04,z,7.88,.165,.172,wood,inner)
  for(const x of [-2.37,2.37]){
    cylinder(x,3.804,0,.031,.435,dark,'y',8)
    cylinder(x,3.552,0,.10,.30,s.shade,'y',16,metal,.386)
    cylinder(x,3.389,0,.385,.062,gold,'y',16,metal)
    cylinder(x,3.338,0,.299,.078,'#ffe2a5','y',16,bulb,.216)
  }
  for(const k of [-1,1]){
    box(k*3.836,.229,0,.121,.39,6.36,wood,inner)
    box(k*3.836,3.779,0,.112,.15,6.36,s.trim,inner)
  }
  // A flush mat leaves the entire walk-through threshold unobstructed.
  box(0,.041,2.57,2.218,.011,.89,s.shade,inner)
  for(const k of [-1,1]){
    box(k*1.035,.049,2.57,.036,.006,.767,s.trim,inner)
    box(0,.049,2.57+k*.37,2.09,.006,.036,s.trim,inner)
  }
  for(const x of [-.299,0,.299])box(x,.05,2.57,.122,.009,.122,gold,inner,0,pi/4)
  at(0,0,3.25,0,()=>{
    wall(-1.325,1.325,3.1,4.29)
    for(const k of [-1,1]){
      for(const [a,b] of [[1.325,1.841],[3.541,4]])wall(k===1?a:-b,k===1?b:-a,0,4.29)
      windowUnit(k*2.691,1.70,true)
      box(k*1.411,1.55,.015,.17,3.1,.429,s.shade)
      box(k*1.421,1.55,.222,.097,3.1,.045,s.trim)
      box(k*1.427,.265,.035,.192,.53,.452,s.accent)
      box(k*1.528,2.655,.276,.042,.382,.293,s.shade)
      cylinder(k*1.528,2.574,.361,.102,.21,'#fff0ab','y',8,bulb)
      cylinder(k*1.528,2.739,.361,.045,.115,s.shade,'y',8,metal,.128)
      cylinder(k*1.528,2.451,.361,.107,.047,s.shade,'y',8,metal)
    }
    box(0,3.125,.023,2.88,.14,.422,s.shade)
    box(0,3.618,.212,4.21,1.018,.236,dark)
    box(0,3.618,.345,4.13,.976,.055,gold,metal)
    face(0,3.618,.376,4.035,.91,badge)
    for(const k of [-1,1])box(k*2.84,3.511,.173,1.15,.059,.117,s.trim)
  })
  for(const sign of [1,-1])at(sign*4,0,0,sign*half,()=>{
    wall(-3.25,-2.37,0,4.29)
    windowUnit(-1.552,1.636,false)
    wall(-.734,.734,0,4.29)
    windowUnit(1.552,1.636,false)
    wall(2.37,3.25,0,4.29)
    for(let i=0;i<12;i++)box((i%2===0?-1:1)*2.956, .63+Math.floor(i/2)*.55,.118,.44,.278,.114,s.trim)
    for(let j=-3;j<=3;j++){
      box(j*.95,3.914,.149,.167,.392,.254,s.shade)
      box(j*.95,4.029,.247,.198,.125,.369,s.trim)
    }
  })
  at(0,0,-3.25,pi,()=>{
    wall(-4,4,0,4.29)
    for(let i=0;i<19;i++)box(-3.78+i*.42,1.986,.126,.032,2.778,.053,s.trim)
    box(0,3.51,.173,6.88,.178,.17,s.shade)
    box(0,.716,.173,6.88,.178,.17,s.shade)
  })
  for(const k of [-1,1]){
    for(const j of [-1,1]){
      box(3.973*k,2.127,3.214*j,.25,4.254,.265,s.shade)
      box(3.973*k,.42,3.214*j,.289,.84,.294,s.accent)
    }
    box(0,4.174,3.25*k,8.42,.197,.374,s.trim)
    box(4*k,4.174,0,.363,.197,6.76,s.trim)
    box(0,4.263,3.342*k,8.52,.112,.391,s.shade)
    box(4.097*k,4.263,0,.38,.112,7.08,s.shade)
  }
  function roof(){
    const height=tech?1.63:2.15
    const pitch=Math.atan2(height,4.36)
    for(const k of [-1,1]){
      // Stop the library ridge behind the tower, keeping the dial and hands clear.
      const cut=library ? .52 : 0
      box(k*2.18,4.36+height/2,-cut/2,Math.hypot(4.36,height)+.08,.193,7.23-cut,s.roof,joinery,0,0,-k*pitch)
      for(let j=0;j<26;j++){
        const z=(j-12.5)*(.279-cut/25)-cut/2
        add(new THREE.CylinderGeometry(.082,.082,Math.hypot(4.36,height),8),joinery,j%3===0?s.accent:s.roof,k*2.18,4.47+height/2,z,new THREE.Euler(0,0,half-k*pitch))
      }
      const v=library?1.22:0
      if(library)box(k*2.79,4.36+height*.36,3.293,Math.hypot(3.16,height*.72),.193,.49,s.roof,joinery,0,0,-k*pitch)
      beam(k*v,4.36+height-v*Math.tan(pitch),k*4.39,4.36,library?3.546:3.629,.18,.114,s.shade)
      beam(0,4.36+height,k*4.39,4.36,-3.629,.18,.114,s.shade)
      const shape=new THREE.Shape()
      shape.moveTo(-4.14,4.24);shape.lineTo(4.14,4.24);shape.lineTo(0,4.36+height);shape.closePath()
      add(new THREE.ExtrudeGeometry(shape,{depth:.13,bevelEnabled:false}),plaster,s.wall,0,0,k*3.24-.064)
      beam(k*v,4.36+height-.18-v*Math.tan(pitch),k*4.09,4.36,k*3.33,.095,.107,s.trim)
    }
    cylinder(0,4.42+height,library?-.35:0,.166,library?6.69:7.39,s.shade,'z')
  }
  roof()
  if(library){
    box(0,6.72,1.89,2.52,4.91,2.65,s.wall)
    box(0,5.88,3.262,2.30,2.5,.113,s.wall)
    for(const k of [-1,1])box(k*1.154,6.73,3.261,.165,4.77,.18,s.shade)
    for(const y of [4.56,7.147,8.91])box(0,y,1.94,2.81,.122,2.936,s.accent)
    cylinder(0,6.01,3.287,.961,.218,s.shade,'z',44)
    cylinder(0,6.01,3.412,.868,.06,ivory,'z',44)
    for(let i=0;i<12;i++)box(Math.sin(i*pi/6)*.745,6.01+Math.cos(i*pi/6)*.745,3.465,.072,.158,.039,s.shade,joinery,0,0,-i*pi/6)
    beam(0,6.01,.52,6.29,3.49,.068,.043,s.shade)
    beam(0,6.01,-.31,6.38,3.49,.095,.042,s.shade)
    cylinder(0,6.01,3.54,.087,.094,gold,'z',12,metal)
    for(let side=0;side<4;side++)at(0,0,1.89,side*half,()=>{
      const offset=side%2?1.264:1.328
      for(let i=-1;i<=1;i++){
        box(i*.56,7.912,offset,.353,1.093,.074,s.shade)
        cylinder(i*.56,8.455,offset,.176,.073,s.shade,'z',12)
        box(i*.56,7.92,offset+.048,.042,1.012,.066,s.trim)
        for(const h of [7.71,8.24])box(i*.56,h,offset+.049,.318,.041,.061,s.trim)
      }
      box(0,9.041,offset,2.756,.135,.27,ivory)
    })
    add(new THREE.CylinderGeometry(.23,2.17,1.72,4),joinery,s.roof,0,9.96,1.94,new THREE.Euler(0,pi/4,0))
    ball(0,10.89,1.94,.225,.225,.225,gold,metal)
  }else{
    const faceY=tech?5.03:5.223
    cylinder(0,faceY,3.34,.579,.227,s.shade,'z',32)
    cylinder(0,faceY,3.469,.481,.047,tech?'#ffce68':'#a5dccc','z',32,bulb)
    if(tech){
      // Radio workshop: porthole, copper rivets, twin rooftop ventilators.
      for(let j=0;j<8;j++)cylinder(.536*Math.cos(j*pi/4),faceY+.536*Math.sin(j*pi/4),3.48,.033,.072,gold,'z',8,metal)
      beam(-.33,faceY+.21,-.1,faceY,3.523,.09,.069,s.shade)
      beam(-.33,faceY-.21,-.1,faceY,3.523,.09,.069,s.shade)
      box(.188,faceY-.153,3.522,.308,.083,.069,s.shade)
      for(const [x,z] of [[-2.698,-1.68],[-2.139,-1.68]]){
        cylinder(x,5.31,z,.187,1.362,s.shade,'y',12,metal)
        cylinder(x,5.887,z,.221,.068,gold,'y',12,metal)
        cylinder(x,5.992,z,.09,.192,s.trim,'y',12,metal,.271)
      }
    }else{
      // Printing wheel and masonry chimney.
      cylinder(0,faceY,3.54,.116,.112,gold,'z',16,metal)
      for(let j=0;j<4;j++)box(0,faceY,3.516,.973,.056,.045,s.shade,joinery,0,0,j*pi/4)
      box(2.655,5.406,-1.79,.69,1.754,.87,'#a95736')
      for(let j=0;j<6;j++)box(2.655,5.1+j*.205,-1.79,.708,.036,.89,'#da8655')
      box(2.655,6.273,-1.79,.842,.17,.975,s.shade)
      box(2.655,6.39,-1.79,.769,.088,.918,s.trim)
    }
    for(const k of [-1,1])beam(.721*k,4.38,1.524*k,4.978,3.377,.134,.14,s.trim)
  }
  if(library){
    function shelves(w){
      box(0,1.77,0,w,3.462,.39,dark,inner)
      for(let i=0;i<6;i++){
        box(0,.164+.665*i,.134,w+.042,.069,.59,wood,inner)
        if(i===5)continue
        for(let x=-w/2+.158;x<w/2-.105;x+=.175){
          const h=.32+rand()*.234
          box(x,.199+h/2+i*.665,.265,.156,h,.295,pick([s.accent,'#368875','#dd6f46','#e49e56','#88694d',ivory]),inner)
          if(x%1>.1)box(x,.262+i*.665,.414,.138,.024,.008,gold,inner)
        }
      }
    }
    at(0,0,-2.927,0,()=>shelves(6.53))
    for(const k of [-1,1])at(3.61*k,0,-.05,-k*half,()=>shelves(4.84))
    box(-2.45,.549,-.92,1.517,1.021,.95,wood,inner)
    box(-2.45,1.109,-.92,1.6,.099,1.052,s.trim,inner)
    for(let i=0;i<3;i++){
      box(-2.178,1.223+i*.114,-.808,.561,.104,.359,pick([s.shade,s.accent,wood]),inner,0,i*.12)
      box(-2.178,1.223+i*.114,-.808,.52,.065,.367,ivory,inner,0,i*.12)
    }
    cylinder(-2.871,1.191,-.944,.145,.067,gold,'y',16,metal)
    cylinder(-2.871,1.452,-.944,.021,.547,gold,'y',8,metal)
    cylinder(-2.871,1.733,-.944,.154,.212,s.accent,'y',14,inner,.233)
    cylinder(-2.871,1.63,-.944,.198,.028,'#ffdfa7','y',14,bulb)
  }else for(const k of [-1,1]){
    box(2.17*k,2.45,-3.077,1.61,1.979,.128,wood,inner)
    face(2.17*k,2.45,-3.003,1.474,1.847,prints[k<0?0:1])
  }
  for(const [mat,list] of pieces){
    const combined=mergeGeometries(list)
    if(!combined)throw new Error('Incompatible shop geometry')
    const m=new THREE.Mesh(combined,mat)
    m.castShadow=mat===plaster||mat===joinery||mat===metal
    m.receiveShadow=m.castShadow
    g.add(m);list.forEach(geo=>geo.dispose())
  }
  return g
}
