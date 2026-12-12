import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// The two sheets share the same little risograph print, including its ink grain.
function landscape() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 384; canvas.height = 480;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff3d4'; ctx.fillRect(0, 0, 384, 480);
  ctx.fillStyle = '#e66324';
  ctx.beginPath(); ctx.arc(218, 151, 77, 0, 2*Math.PI); ctx.fill();
  for (const [color, points] of [
    ['#88b1b0',[202,173,182,198,187,204,195,171,178]],
    ['#4d828b',[234,231,205,198,211,234,242,237,255]],
    ['#326177',[313,294,281,256,241,220,223,212,223]],
    ['#173c4b',[279,290,312,334,336,319,307,309,294]],
  ]) {
    ctx.beginPath(); ctx.moveTo(40, 376);
    points.forEach((y, i) => ctx.lineTo(40 + i*38, y));
    ctx.lineTo(344, 376); ctx.fillStyle = color; ctx.fill();
  }
  let seed = 937;
  for (let i=0; i<8800; i++) {
    seed = seed * 16807 % 2147483647;
    ctx.fillStyle = i % 2 ? '#78472820' : '#fffade42';
    ctx.fillRect(seed%384,(seed>>9)%480,1.4,1.4);
  }
  ctx.font = 'bold 12px monospace';
  ctx.fillStyle = '#314749'; ctx.fillText('S F U M A T O',40,411);
  ctx.fillStyle = '#c75b22'; ctx.fillRect(314,403,30,5);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  return map;
}

export function createPress() {
  const root = new T.Group(); root.name = 'Sfumato • etching press';
  const wheel = new T.Group(), feeder = new T.Group();
  const half = Math.PI / 2;
  // Assemble each rigid body by surface finish. Colour is baked into the vertices.
  const enamel = new T.MeshStandardMaterial({vertexColors:true,roughness:.33,metalness:.24});
  const metal = new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.54});
  const matte = new T.MeshStandardMaterial({vertexColors:true,roughness:.83});
  const ink = new T.MeshStandardMaterial({map:landscape(),roughness:.84});
  const iron = 0x28505a, light = 0x47737a, dark = 0x142e37, orange = 0xe45b20;
  const brass = 0xedaf54, bronze = 0xb87438, steel = 0xe4ded5;
  let batches = new Map();
  function add(shape, color, x,y,z, finish=enamel, rx=0,ry=0,rz=0) {
    const geometry = shape.index ? shape.toNonIndexed() : shape;
    geometry.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)));
    geometry.translate(x,y,z);
    if (finish.vertexColors) {
      const c = new T.Color(color);
      const count = geometry.attributes.position.count;
      const data = new Float32Array(3*count);
      for(let i=0;i<count;i++) c.toArray(data,3*i);
      geometry.setAttribute('color',new T.BufferAttribute(data,3));
    }
    if (!batches.has(finish)) batches.set(finish, []);
    batches.get(finish).push(geometry);
  }
  function bake(parent) {
    for (const [finish, pieces] of batches) {
      const merged = mergeGeometries(pieces);
      const mesh = new T.Mesh(merged,finish);
      mesh.castShadow = finish!==ink;
      mesh.receiveShadow = true;
      parent.add(mesh);
      pieces.forEach(g=>g.dispose());
    }
    batches.clear();
  }
  function box(color,x,y,z,w,h,d,r=.012,mat=enamel,rx=0,ry=0,rz=0) {
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d);
    add(g,color,x,y,z,mat,rx,ry,rz);
  }
  function drum(color,x,y,z,r,len,axis='x',mat=metal,sides=16) {
    add(new T.CylinderGeometry(r,r,len,sides),color,x,y,z,mat,axis==='z'?half:0,0,axis==='x'?half:0);
  }
  function print(x,y,z,w,h) {
    add(new T.PlaneGeometry(w,h),0xffffff,x,y,z,ink,-half);
  }
  // Raised cast frame, splayed uprights, floor shoes and lower drying shelf.
  const cx=-.105, baseZ=-.19;
  for (const s of [-1,1]) {
    for (const d of [-1,1]) {
      const x=cx+s*.755, z=baseZ+d*.655;
      box(dark,x,.028,z,.214,.056,.208,.012);
      box(iron,x,.087,z,.206,.087,.203,.018);
      box(iron,x-s*.024,.715,z-d*.019,.127,1.223,.13,.016,matte,-d*.032,0,s*.042);
      box(light,x-s*.025,.72,z-d*.018+.065,.06,1.19,.01,.004,enamel,-d*.032,0,s*.042);
      for(const h of [.34,1.20]) {
        drum(brass,x-s*(h*.04),h,z+d*.066-d*.031*h,.031,.031,'z',metal,8);
        drum(brass,x+s*.064-s*.04*h,h,z-d*.031*h,.03,.021,'x',metal,8);
      }
    }
    box(iron,cx,.34,baseZ+s*.65,1.50,.085,.085);
    box(iron,cx+s*.731,.34,baseZ,.075,.085,1.32);
    box(iron,cx,1.23,baseZ+s*.615,1.46,.136,.102);
    box(iron,cx+s*.70,1.23,baseZ,.11,.14,1.31);
    for(let n=-2;n<=2;n++) box(light,cx+s*.348,.34,baseZ+.223*n,.72,.05,.095,.008);
    box(iron,cx+s*.755,1.374,baseZ,.153,.135,1.45,.024);
    box(bronze,cx+s*.755,1.316,baseZ,.157,.019,1.44,.008,metal);
    for (const z of [-.75,.37]) drum(brass,cx+s*.84,1.37,z,.032,.029,'x',metal,8);
  }
  for(let i=0;i<8;i++){
    box(i%2?0xffe6ba:0xffefce,cx+.025*Math.cos(i),.402+i*.029,baseZ+.015*Math.sin(i),.99,.028,1.13,.006,matte);
  }
  print(cx+.019,.621,baseZ,.987,1.12);
  box(dark,cx,1.37,baseZ,1.55,.116,1.36,.022);
  box(light,cx,1.439,baseZ,1.57,.048,1.36);
  box(bronze,cx,1.357,.506,.627,.082,.016,.007,metal);
  for(let i=-1;i<=1;i+=2) drum(brass,cx+i*.269,1.359,.52,.019,.014,'z',metal,8);

  // The silhouette of each casting is a bevelled profile extruded along X.
  const side = new T.Shape();
  side.moveTo(-.47,1.43); side.lineTo(-.47,1.535);
  side.quadraticCurveTo(-.46,1.655,-.335,1.655);
  side.bezierCurveTo(.10,1.655,-.19,2.20,.145,2.292);
  side.lineTo(.17,2.421); side.lineTo(.615,2.421);
  side.lineTo(.675,2.307); side.bezierCurveTo(.86,2.181,.65,1.68,.85,1.59);
  side.lineTo(.85,1.435); side.closePath();
  for (const s of [-1,1]) {
    const x=cx+s*.757;
    const shape = new T.ExtrudeGeometry(side,{depth:.09,bevelThickness:.02,bevelSize:.016,bevelSegments:2,curveSegments:6});
    add(shape,iron,x-.045,0,0,enamel,0,half);
    box(light,x,2.446,-.385,.174,.078,.364,.017);
    drum(dark,x,2.49,-.385,.093,.076,'y',enamel);
    drum(brass,x,2.603,-.385,.046,.212,'y');
    for(let i=0;i<4;i++)drum(bronze,x,2.534+i*.027,-.385,.055,.01,'y');
    drum(brass,x,2.65,-.385,.175,.05,'y',metal,32);
    drum(bronze,x,2.68,-.385,.146,.018,'y',metal,24);
    drum(brass,x,2.71,-.385,.052,.077,'y',metal,8);
    add(new T.TorusGeometry(.16,.016,6,32),brass,x,2.668,-.385,metal,half);
    for(let n=0;n<16;n++){
      const a=n*Math.PI/8;
      box(0xbf803b,x+.172*Math.cos(a),2.649,-.385+.172*Math.sin(a),.009,.039,.015,0,metal,0,-a);
    }
    // Roller bearings and hex hardware.
    for(const [y,z] of [[2.395,-.189],[2.395,-.589],[2.089,-.33],[1.693,-.03],[1.527,.348]]) {
      const surface=x+s*.071;
      drum(dark,surface,y,z,.073,.041,'x',enamel);
      drum(bronze,surface+s*.023,y,z,.058,.031);
      drum(brass,surface+s*.046,y,z,.033,.028,'x',metal,6);
    }
  }
  for (const z of [-.189,-.589]) drum(light,cx,2.395,z,.046,1.548,'x',enamel);
  for(const [y,z,r,width,color] of [[2.089,-.33,.20,1.158,steel],[1.726,-.351,.156,1.20,0x34383a],[1.693,-.03,.085,1.15,0xffebbe],[1.525,-.295,.062,1.28,steel]]){
    drum(bronze,cx,y,z,.05,1.61);
    drum(color,cx,y,z,r,width,'x',color===steel?metal:matte,36);
    for(const s of [-1,1]) {
      drum(dark,cx+s*(width*.5+.025),y,z,r*.92,.051);
      drum(brass,cx+s*(width*.5+.052),y,z,r*.87,.026);
    }
  }
  // The plate travels down a shallow tilted platen, just below the feed roller.
  const angle=.094, bedY=1.566;
  box(0xa36630,cx,bedY-.05,.25,1.379,.086,1.69,.015,matte,angle);
  box(0xd99855,cx,bedY-.001,.25,1.36,.019,1.675,.006,matte,angle);
  for(const s of [-1,1]){
    box(bronze,cx+s*.65,bedY+.042,.25,.05,.081,1.64,.01,metal,angle);
    drum(brass,cx+s*.65,1.55,.84,.015,.041,'y');
  }
  box(bronze,cx,1.454,1.09,1.39,.104,.053,.01,metal);
  drum(dark,.859,2.089,-.33,.073,.32);
  bake(root);

  // Flywheel: a deep enamel rim with two rolled edges and six spokes.
  wheel.position.set(.951,2.089,-.33);
  for(const x of [-.048,.048])
    add(new T.TorusGeometry(.531,.044,10,48),orange,x,0,0,enamel,0,half);
  const rim = new T.CylinderGeometry(.574,.574,.095,48,1,true);
  add(rim,orange,0,0,0,enamel,0,0,half);
  const inner = new T.CylinderGeometry(.487,.487,.095,48,1,true);
  inner.scale(-1,1,1);
  const innerNormals=inner.attributes.normal;
  for(let i=0;i<innerNormals.count;i++) innerNormals.setXYZ(i,-innerNormals.getX(i),-innerNormals.getY(i),-innerNormals.getZ(i));
  add(inner,0xc44916,0,0,0,enamel,0,0,half);
  for(let n=0;n<3;n++) box(orange,0,0,0,.085,1.056,.066,.023,enamel,Math.PI*n/3);
  drum(orange,0,0,0,.143,.208,'x',enamel,32);
  drum(bronze,.102,0,0,.095,.045);
  drum(brass,.142,0,0,.078,.046,'x',metal,8);
  bake(wheel);
  feeder.rotation.x=angle;
  feeder.position.x=cx;
  box(0xfff1cf,0,0,0,1.058,.013,1.135,.004,matte);
  print(0,.008,0,1.056,1.133);
  bake(feeder);
  root.add(wheel,feeder);

  let phase=0,previous=0;
  root.userData.update=(time,active)=>{
    if(active)phase+=Math.min(.06,Math.max(0,time-previous))*2.85;
    previous=time;
    const z=.388-.105*Math.cos(phase);
    wheel.rotation.x=phase;
    feeder.position.z=z;
    feeder.position.y=bedY+.02-(z-.25)*Math.tan(angle);
  };
  root.userData.update(0,false);
  return root;
}
