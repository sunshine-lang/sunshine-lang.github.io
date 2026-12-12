import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Local +Z points into the room. All furniture shares the same floor at y=0.
export function createDesk() {
  const root = new T.Group();
  root.name = 'Valet workbench';
  const half = Math.PI / 2;
  const group = (p,x,y,z,ry=0) => {
    const g = new T.Group();
    p.add(g); g.position.set(x,y,z); g.rotation.y=ry; return g;
  };
  function texture(w,h,paint) {
    if (typeof document === 'undefined') return null;
    const el=document.createElement('canvas');
    el.width=w; el.height=h;
    paint(el.getContext('2d'),w,h);
    const tex=new T.CanvasTexture(el);
    tex.colorSpace=T.SRGBColorSpace; tex.anisotropy=4;
    return tex;
  }
  let seed=229;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const grain = texture(512,256,(c,w,h)=>{
    c.fillStyle='#e5c19c'; c.fillRect(0,0,w,h);
    for(let i=0;i<940;i++){
      const y=rnd()*h, x=rnd()*w;
      c.strokeStyle=i%3?'rgba(87,40,6,0.12)':'rgba(255,242,205,0.20)';
      c.lineWidth=.2+rnd()*1.75;
      c.beginPath();
      for(let j=0;j<=540;j+=8){
        const b=Math.sin(j*.014+.4*y)*2+Math.sin(j*.0031+y*.1)*7;
        c.lineTo(x+j-260,y+b+rnd());
      }
      c.stroke();
    }
  });
  const finish = (color,roughness=.64,metalness=0,map=null) =>
    new T.MeshStandardMaterial({color,roughness,metalness,map});
  const walnut=finish(0xc38357,.48,0,grain), oak=finish(0xde9967,.46,0,grain);
  const shadow=finish(0x4d2a18), dark=finish(0x202825), gold=finish(0xe0a550,.34,.52);
  const orange=finish(0xd9612b,.82), cream=finish(0xffeaca,.48), clay=finish(0xc6a176);
  const green=finish(0x375b44,.30,.24), sage=finish(0x6b7552), coral=finish(0xc74e2c);
  const ink=finish(0x254452), light=new T.MeshBasicMaterial({color:0xffe8ac});
  function mesh(p,g,m,x,y,z){
    const obj=new T.Mesh(g,m);
    obj.position.set(x,y,z);p.add(obj);return obj;
  }
  function box(p,m,x,y,z,w,h,d,r=0){
    const geom = r ? new RoundedBoxGeometry(w,h,d,r>.045?3:1,r) : new T.BoxGeometry(w,h,d);
    return mesh(p,geom,m,x,y,z);
  }
  function drum(p,m,x,y,z,r,h,top=r,seg=20){
    return mesh(p,new T.CylinderGeometry(top,r,h,seg),m,x,y,z);
  }
  function ball(p,m,x,y,z,rx,ry,rz) {
    const o=mesh(p,new T.SphereGeometry(1,18,10),m,x,y,z);
    o.scale.set(rx,ry,rz);return o;
  }
  function rod(p,m,r,a,b,rt=r) {
    const s=new T.Vector3(...a), e=new T.Vector3(...b), mid=s.clone().lerp(e,.5);
    const o=drum(p,m,mid.x,mid.y,mid.z,r,s.distanceTo(e),rt,12);
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),e.sub(s).normalize());
    return o;
  }
  function cable(p,pts,r) {
    const curve=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)));
    mesh(p,new T.TubeGeometry(curve,28,r,6,false),dark,0,0,0);
  }

  // Cabinet, book pair and brass cup pulls.
  box(root,walnut,0,1.244,0,3.95,.152,1.55,.045);
  box(root,oak,0,1.166,0,3.87,.034,1.48,.011);
  box(root,walnut,0,.83,-.645,3.72,.7,.1,.013);
  box(root,walnut,1.79,.606,0,.138,1.176,1.39,.02);
  box(root,shadow,1.79,.034,0,.13,.068,1.32,.01);
  box(root,walnut,-1.45,.609,0,.902,1.133,1.382,.029);
  box(root,shadow,-1.45,.047,0,.844,.094,1.32,.018);
  box(root,shadow,-1.45,.618,.693,.817,1.065,.018);
  for(let i=0;i<3;i++){
    const y=.268+i*.351;
    box(root,oak,-1.45,y,.706,.803,.332,.072,.016);
    ball(root,shadow,-1.45,y-.005,.75,.109,.047,.01);
    mesh(root,new T.SphereGeometry(.102,16,7,0,Math.PI*2,0,half),gold,-1.45,y-.013,.743).scale.set(1,.8,.68);
  }
  function book(x,y,z,m,yaw,w,d,h) {
    const part=group(root,x,y,z,yaw);
    box(part,cream,0,h/2,0,w-.027,h-.021,d-.025,.009);
    for(const yy of [.008,h-.008])box(part,m,0,yy,0,w,.016,d,.007);
    box(part,m,0,h/2,d/2-.013,w,h,.027,.01);
    for(const xx of [-w*.37,w*.37])box(part,gold,xx,h/2,d/2,.011,h-.016,.008);
  }
  book(-1.424,1.322,.324,coral,.06,.69,.516,.122);
  book(-1.408,1.447,.331,sage,-.07,.641,.478,.116);

  // CRT and luminous trace, tilted to meet the viewer.
  const crt=group(root,.115,1.32,-.166,-.435);
  box(crt,clay,0,.042,0,1.084,.077,.676,.024);
  box(crt,cream,0,.115,0,1.14,.115,.734,.031);
  box(crt,shadow,0,.117,.366,.316,.032,.021,.01);
  drum(crt,clay,0,.211,0,.336,.087);
  box(crt,cream,0,.737,-.121,1.21,.96,.635,.097);
  box(crt,cream,0,.784,.193,1.342,1.094,.52,.098);
  for(let i=0;i<7;i++){
    for(const side of [-1,1])box(crt,shadow,side*.606,.728,-.33+i*.037,.01,.364,.015,.004);
  }
  box(crt,clay,0,.79,.451,1.181,.895,.044,.021);
  box(crt,dark,0,.79,.465,1.151,.852,.064,.03);
  const crtMap=texture(512,372,(c,w,h)=>{
    const bg=c.createRadialGradient(232,140,2,245,187,302);
    bg.addColorStop(0,'#236058');bg.addColorStop(1,'#081e26');
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=4){c.fillStyle='rgba(19,49,45,.28)';c.fillRect(0,y,w,1)}
    c.shadowColor='#26e7ad';c.shadowBlur=14;c.lineWidth=6;c.strokeStyle='#72ffcd';
    c.beginPath();
    c.moveTo(65,263);c.bezierCurveTo(73,161,119,113,198,156);
    c.bezierCurveTo(283,189,307,244,368,224);c.bezierCurveTo(471,219,469,93,349,89);
    c.bezierCurveTo(212,76,252,327,65,263);c.stroke();
    c.fillStyle='#93ffd8';
    for(const [x,y] of [[65,263],[158,142],[180,265],[349,89],[368,224],[442,159]]){
      c.beginPath();c.arc(x,y,16,0,Math.PI*2);c.fill();
    }
  });
  const phosphor=new T.MeshBasicMaterial({map:crtMap,color:0xffffff,toneMapped:false});
  const display=box(crt,phosphor,0,.79,.489,1.096,.799,.052,.026);
  display.name='display';
  drum(crt,green,.484,.309,.455,.018,.017).rotation.x=half;
  box(crt,clay,-.429,.307,.455,.122,.022,.013,.005);
  const kb=group(root,-.12,1.396,.531,-.12);
  kb.rotation.x=.128;
  box(kb,cream,0,0,0,1.22,.089,.392,.026);
  box(kb,clay,0,.045,0,1.142,.01,.342,.004);
  for(let row=0;row<4;row++){
    for(let col=0;col<13;col++){
      if(row===3 && col>3 && col<9)continue;
      const space=row===3 && col===3;
      const cap=row===0&&col===0?coral:(col===12||row===3&&!space)?clay:cream;
      box(kb,cap,(space?-0.5:col-6)*.087,.073,(row-1.5)*.084,space?.514:.078,.048,.071);
    }
  }
  cable(root,[[.79,1.35,.425],[.85,1.342,.203],[.82,1.342,.05],[.53,1.34,.004]],.009);
  ball(root,cream,.811,1.352,.496,.096,.077,.134);
  box(root,clay,.811,1.418,.46,.012,.012,.061,.004);

  // Green enamel task lamp with articulated brass joints.
  const lamp=group(root,-1.317,1.32,-.339);
  drum(lamp,green,0,.077,0,.268,.147,.236,32);
  drum(lamp,gold,0,.039,0,.267,.016,.268,32);
  drum(lamp,green,0,.19,0,.101,.129,.092);
  const joints=[[0,.277,0],[-.185,1.122,.004],[.413,1.663,0]];
  for(const [x,y,z] of joints) {
    drum(lamp,green,x,y,z,.104,.134).rotation.x=half;
    drum(lamp,gold,x,y,z+.073,.075,.034).rotation.x=half;
    drum(lamp,shadow,x,y,z+.093,.031,.012).rotation.x=half;
  }
  for(let i=0;i<2;i++)for(const z of [-.04,.04]){
    rod(lamp,green,.031,[joints[i][0],joints[i][1],z],[joints[i+1][0],joints[i+1][1],z]);
  }
  rod(lamp,gold,.026,joints[2],[.608,1.7,.12]);
  const shade=group(lamp,.649,1.598,.174);
  shade.rotation.z=.435;shade.rotation.x=-.23;
  drum(shade,green,0,.088,0,.106,.228,.083);
  drum(shade,green,0,-.068,0,.313,.194,.136,36);
  drum(shade,gold,0,-.16,0,.311,.024,.316,36);
  drum(shade,light,0,-.175,0,.288,.011,.288,36);
  ball(shade,light,0,-.176,0,.112,.072,.112);
  cable(lamp,[[.39,1.675,0],[.44,1.858,.053],[.539,1.907,.116],[.58,1.755,.135]],.015);
  // Ceramic pen cup.
  const mug=group(root,1.249,1.321,-.186);
  drum(mug,cream,0,.176,0,.143,.35,.18,28);
  drum(mug,shadow,0,.35,0,.157,.008,.157,28);
  mesh(mug,new T.TorusGeometry(.1,.021,8,18),cream,.216,.203,0).scale.y=1.2;
  [green,coral,oak,ink,gold,clay].forEach((m,i)=>{
    const angle=i*2.4;
    const a=Math.cos(angle),b=Math.sin(angle);
    const y=.57+rnd()*.235, t=.185+rnd()*.12;
    rod(mug,m,.023,[.039*a,.195,.039*b],[a*t,y,b*t]);
    rod(mug,oak,.023,[a*t,y,b*t],[a*(t+.022),y+.062,b*(t+.022)],.002);
  });

  const chair=group(root,.06,0,1.391,.13);
  box(chair,walnut,0,.654,0,1.003,.139,.78,.043);
  box(chair,orange,0,.79,0,1.116,.232,.926,.102);
  for(const s of [-1,1])for(const dir of [-1,1]){
    rod(chair,walnut,.034,[s*.491,.012,dir*.442],[s*.395,.637,dir*.303],.067);
  }
  box(chair,orange,0,1.439,.435,1.16,.629,.161,.079).rotation.x=.155;
  for(const s of [-1,1]){
    rod(chair,walnut,.043,[s*.408,.452,.407],[s*.408,1.475,.553],.055);
    drum(chair,gold,s*.408,1.425,.603,.03,.022).rotation.x=half;
  }

  // Merge all static meshes by finish, preserving the CRT object for the hotspot.
  root.updateMatrixWorld(true);
  const batches = new Map();
  root.traverse(o=>{
    if(!o.isMesh || o===display)return;
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
    g.applyMatrix4(o.matrixWorld);
    if(!batches.has(o.material))batches.set(o.material,[]);
    batches.get(o.material).push(g);
  });
  root.attach(display);
  for(const obj of [...root.children])if(obj!==display)root.remove(obj);
  for(const [mat,list] of batches){
    const o=mesh(root,mergeGeometries(list),mat,0,0,0);
    o.castShadow=o.receiveShadow=true;
    for(const g of list)g.dispose();
  }
  root.userData.update=(time,active)=>{
    phosphor.color.setScalar(active?1.37+.18*Math.sin(5.3*time):1);
  };
  return root;
}
