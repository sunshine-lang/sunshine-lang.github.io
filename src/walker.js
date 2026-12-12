import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,PI,abs,min,max}=Math, tau=PI*2
const skin=0xf7b67e, hair=0x211e24, coat=0xd38a48, dark=0x96512f, jeans=0x25435b, seam=0x3d6175
const white=0xfff3dd, lemon=0xffd054, teal=0x176270, blue=0x288997, leather=0xec7333
export function createWalker(){
  const root=new T.Group()
  root.name='Sunshine'
  const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.8})
  let shapes=[]
  function part(parent,name,x=0,y=0,z=0){
    const m=new T.Mesh(mergeGeometries(shapes),cloth)
    for(const g of shapes)g.dispose()
    shapes=[]
    m.name=name;m.position.set(x,y,z);m.castShadow=m.receiveShadow=true
    parent.add(m)
    return m
  }
  function add(geometry,tint,x,y,z,rx=0,ry=0,rz=0){
    const g=geometry.index?geometry.toNonIndexed():geometry
    if(geometry!==g)geometry.dispose()
    const c=new T.Color(tint), colors=new Float32Array(g.attributes.position.count*3)
    for(let i=0;i<colors.length;i+=3)c.toArray(colors,i)
    g.setAttribute('color',new T.BufferAttribute(colors,3))
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
    shapes.push(g)
  }
  const box=(m,x,y,z,w,h,d,r,...rot)=>add(new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z,...rot)
  const ball=(m,x,y,z,w,h,d,rx=0,ry=0,rz=0,n=12)=>add(new T.SphereGeometry(1,n,Math.ceil(n*.68)).scale(w,h,d),m,x,y,z,rx,ry,rz)
  const tube=(m,r,points,n=8)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),n,r,6,false),m,0,0,0)
  const sides=[-1,1]
  const drum=(m,x,y,z,r,l,angle=0)=>add(new T.CylinderGeometry(r,r,l,24),m,x,y,z,angle)
  box(jeans,0,.018,0,.348,.181,.237,.075)
  const hip=part(root,'hips',0,.723,0)
  box(coat,0,.254,0,.412,.533,.304,.091)
  box(dark,0,.023,0,.413,.055,.294,.027)
  box(white,0,.258,.141,.142,.437,.051,.022)
  drum(skin,0,.538,0,.081,.142)
  for(const s of sides){
    box(0xe6a662,s*.139,.247,.128,.145,.456,.059,.024,0,s*.16)
    tube(dark,.008,[[s*.08,.025,.156],[s*.071,.407,.171],[s*.115,.51,.129]])
    tube(teal,.031,[[s*.142,.113,-.132],[s*.195,.194,.125],[s*.164,.442,.147],[s*.156,.529,.025],[s*.14,.439,-.171]])
    box(lemon,s*.178,.318,.163,.045,.033,.019,.006)
    box(coat,s*.102,.495,.062,.108,.091,.179,.026,-.24,0,-s*.33)
  }
  const body=part(hip,'jacket',0,.016,0)
  // Quilted teal daypack, stitched sun, leather straps and side pockets.
  tube(teal,.013,[[-.065,.185,0],[-.05,.238,0],[.05,.238,0],[.065,.185,0]])
  box(teal,0,0,0,.388,.421,.213,.065)
  box(0x104753,0,-.156,-.01,.389,.10,.215,.041)
  box(blue,0,.103,-.066,.405,.201,.145,.051)
  box(0x237885,0,-.091,-.119,.316,.146,.074,.035)
  box(0x144c55,0,-.083,-.156,.257,.012,.009,.003)
  box(leather,.081,-.099,-.165,.025,.049,.015,.005)
  for (const s of sides){
    box(teal,s*.196,-.081,.002,.071,.179,.151,.029)
    box(leather,s*.132,.102,-.136,.036,.204,.019,.012)
    box(lemon,s*.132,.032,-.151,.055,.058,.018,.008)
    box(dark,s*.132,.033,-.161,.03,.03,.009,.004)
    box(leather,s*.127,-.161,-.15,.041,.063,.018,.005)
  }
  drum(white,.198,.033,0,.035,.104)
  drum(0x9eb8b9,.198,.095,0,.029,.026)
  drum(0x104752,0,.102,-.143,.087,.015,PI/2)
  drum(white,0,.102,-.153,.077,.008,PI/2)
  drum(0xff861f,0,.102,-.162,.036,.01,PI/2)
  for(let i=0;i<10;i++){
    const a=tau*i/10
    box(0xe9621b,.055*sin(a),.102+.055*cos(a),-.161,.011,.019,.009,.004,0,0,-a)
  }
  const pack=part(body,'rucksack',0,.279,-.198)
  // Head, ears and sculpted short hair tapering toward the neck.
  ball(skin,0,.152,.016,.202,.212,.185,0,0,0,26)
  ball(skin,0,.093,.196,.019,.017,.019)
  tube(0x944932,.0045,[[-.045,.051,.176],[0,.042,.177],[.045,.051,.176]])
  for(const s of sides){
    ball(skin,s*.197,.122,.005,.037,.054,.029)
    ball(0xea905f,s*.212,.121,.027,.015,.027,.006)
    ball(0xdf8660,s*.111,.09,.162,.027,.011,.007,0,s*.45)
    tube(hair,.009,[[s*.034,.177,.201],[s*.078,.186,.191],[s*.107,.176,.177]])
  }
  ball(hair,0,.213,-.036,.211,.217,.195,0,0,0,25)
  ball(0x171b22,0,.254,.002,.217,.162,.207,0,0,0,21)
  for(const s of sides)ball(hair,s*.178,.207,.019,.037,.084,.102)
  for(let i=-4;i<=4;i++){
    const n=abs(i/4)
    ball(i%3?hair:0x30282a,i*.039,.343-.043*n,.084,.061,.093,.108,.38,0,-.43+i*.029)
  }
  for(let i=-3;i<=3;i++)ball(hair,i*.047,.281-.029*abs(i),-.127,.051,.099,.074,-.1,0,-.21)
  const head=part(body,'head',0,.559,.012)
  for(const s of sides){
    ball(0x32221d,s*.072,0,.193,.016,.024,.011)
    ball(white,s*.072+.004,.007,.203,.005,.006,.004)
  }
  const eyes=part(head,'eyes',0,.132,0)
  const limbs=sides.map(s=>{
    ball(coat,0,-.105,0,.087,.179,.091)
    ball(0xb56a38,0,-.217,0,.074,.065,.076)
    ball(lemon,s*.085,-.118,0,.007,.044,.043)
    for(const k of sides)ball(dark,s*.092,-.108,k*.013,.004,.007,.004)
    tube(dark,.003,[[s*.092,-.127,-.02],[s*.092,-.136,0],[s*.092,-.127,.02]])
    const shoulder=part(body,'shoulder',s*.235,.441,0)
    ball(coat,0,-.076,0,.075,.143,.082)
    drum(dark,0,-.19,0,.066,.052)
    const elbow=part(shoulder,'elbow',0,-.226,0)
    ball(skin,0,-.037,0,.038,.061,.049)
    for(let i=0;i<4;i++)ball(skin,-s*.003,-.081,(i-1.5)*.022,.021,.041-abs(i-1)*.005,.013,0,0,-s*.21,8)
    ball(skin,-s*.029,-.046,.037,.018,.041,.021,.31)
    const hand=part(elbow,'wrist',0,-.21,0)
    add(new T.CylinderGeometry(.098,.076,.302,12),jeans,0,-.146,0)
    ball(jeans,0,-.30,0,.078,.076,.079)
    tube(seam,.004,[[s*.096,-.06,0],[s*.088,-.159,0],[s*.076,-.302,0]])
    const leg=part(hip,'thigh',s*.093,0,0)
    add(new T.CylinderGeometry(.078,.059,.284,12),jeans,0,-.141,0)
    ball(jeans,0,-.012,0,.079,.072,.079)
    drum(seam,0,-.241,0,.069,.045)
    drum(white,0,-.29,0,.054,.066)
    const knee=part(leg,'shin',0,-.316,0)
    box(0x894b32,0,-.088,.041,.143,.021,.27,.01)
    box(white,0,-.066,.041,.15,.043,.281,.02)
    box(0xf4e3cd,0,-.026,.041,.145,.082,.27,.04)
    box(white,0,-.002,-.003,.128,.091,.167,.03)
    box(leather,0,-.021,-.096,.068,.041,.012,.006)
    for(let i=0;i<3;i++)box(white,0,.017-i*.008,.065+i*.022,.086,.011,.012,.005)
    const foot=part(knee,'sneaker',0,-.316,0)
    return {s,shoulder,elbow,hand,leg,knee,foot}
  })
  let phase=0,last=0,pace=0,jump=0
  function animate(time,speed=0,airborne=false,helm=false){
    const dt=min(.065,max(0,time-last))
    last=time
    if(helm){pace=0;jump=0}
    const speedAbs=min(abs(speed),7)
    pace+=(speedAbs-pace)*(1-Math.exp(-18*dt))
    jump+=(Number(airborne)-jump)*(1-Math.exp(-23*dt))
    const motion=min(1,pace/1.7)
    const run=min(1,max(0,(pace-2.6)/3.6))
    const stance=.55-.265*min(1,pace/6.2)
    const reach=.278+.078*run
    phase=(phase+dt*min(2.53,pace*stance/(2*reach))*(1-jump))%1
    const a=tau*phase, swing=sin(PI*stance-a+.08)
    hip.position.y=.723-(.052+.017*run)*motion-.032*motion*cos(2*a)-.029*jump
    // Keep a slight knee bend as the heel hits the ground, including at a sprint.
    const stridePhase=phase%.5
    if(stridePhase<=stance && !airborne){
      const forward=motion*(1-2*stridePhase/stance)
      const maxHeight=.098+.09*(forward>0?.095:.176)*abs(forward)
        +Math.sqrt(.629**2-(forward*reach)**2)
      hip.position.y=min(hip.position.y,maxHeight)
    }
    hip.rotation.y=-.107*swing*motion
    body.rotation.set(.014+.045*motion+.21*run+.012*sin(time*2.3),.229*swing*motion,.026*motion*sin(a))
    if(helm)body.rotation.set(.12+.016*sin(time*2.1),0,.014*sin(time*1.7))
    pack.rotation.x=.041*sin(2*a+.5)*motion
    pack.position.y=.279+.012*motion*cos(2*a+.5)
    head.rotation.set(-.6*body.rotation.x+.018*motion*sin(2*a),-.096*motion*swing+.096*sin(time*1.13)*(1-motion),-.021*sin(a)*motion)
    eyes.scale.y=1-.97*Math.pow(max(0,cos(time*1.88+1.4)),270)
    for(const {s,leg,knee,foot,shoulder,elbow,hand} of limbs){
      // Work backwards from the planted shoe so the knee absorbs each landing.
      const t=(phase+(s<0?.5:0))%1
      const u=max(0,(t-stance)/(1-stance))
      const lift=sin(PI*u)
      const front=t<stance ? 1-2*t/stance : -cos(PI*u)
      const z=motion*reach*front*(1-jump)+jump*s*.145
      const pitch=(motion*(lift*(.69+.48*run)*(1.2-u)-.09*front))*(1-jump)+jump*(.33-.19*s)
      const clearance=.0985*cos(pitch)+max(-.095*sin(pitch),.176*sin(pitch))
      const ankle=clearance+motion*lift*lift*(.11+.105*run)+jump*(.108+.056*s)
      const y=hip.position.y-ankle
      const bend=Math.acos(min(1,Math.hypot(y,z)/.632))
      leg.rotation.x=Math.atan2(-z,y)-bend
      knee.rotation.x=2*bend
      foot.rotation.set(pitch-leg.rotation.x-knee.rotation.x,.089*s,0)
      shoulder.rotation.x=.11+motion*(.16+.22*run)+s*(.57+.23*run)*motion*swing
      shoulder.rotation.z=s*(.122+.022*sin(time*2)+jump*.58)
      elbow.rotation.x=-.225-motion*(.36+.78*run)-.25*jump
      hand.rotation.x=-.06+.072*motion*s*swing
      if(helm){
        shoulder.rotation.set(-.92,0,-s*.12)
        elbow.rotation.x=-.86
        hand.rotation.x=.12
      }
    }
  }
  root.userData.update=animate
  animate(0)
  return root
}
