import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const ginger = new THREE.Color('#ed8b36')
const amber = new THREE.Color('#f8a14b')
const rust = new THREE.Color('#b84d17')
const cream = new THREE.Color('#fff2d9')
const brown = new THREE.Color('#46251c')
const rose = new THREE.Color('#e5806a')
const soft = THREE.MathUtils.smoothstep
const V = THREE.Vector3

// Paint markings in the local coordinates of each curved surface. The
// stripes follow the shape even when the camera circles around the room.
function paint(geometry, tint, shape) {
  const points = geometry.attributes.position
  const colors = new Float32Array(3 * points.count)
  const p = new V()
  for (let i = 0; i < points.count; i++) {
    p.fromBufferAttribute(points, i)
    const c = tint.isColor ? tint : tint(p, i)
    c.toArray(colors, 3 * i)
    if (shape) {
      shape(p)
      points.setXYZ(i, p.x, p.y, p.z)
    }
  }
  if (shape) geometry.computeVertexNormals()
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  return geometry
}

function oval(pos, radius, tint, res = 14, shape) {
  const g = new THREE.SphereGeometry(1, res, Math.max(8, Math.round(res * 0.58)))
  return paint(g, tint, shape).scale(...radius).translate(...pos)
}

function stroke(controls, radius, tint, steps = 10, segments = 6) {
  const curve = new THREE.CatmullRomCurve3(controls.map(xyz => new V(...xyz)))
  const geo = new THREE.TubeGeometry(curve, steps, radius, segments, false)
  return paint(geo, tint.isColor ? tint : (_, i) => tint(geo.attributes.uv.getX(i)))
}

function pelt({x,y,z}) {
  const bands = Math.cos(26*x + 1.7*Math.sin(3*y) + 1.5*z)
  const mask = soft(bands,0.35,0.94) * soft(y,-0.05,0.7)
  return amber.clone().lerp(ginger, 0.55).lerp(rust, 0.69*mask)
    .lerp(cream, 1-soft(y,-0.54,-0.35))
}

function facialFur({x,y,z}) {
  const u = Math.abs(x)
  const center = soft(z,0.15,0.68)
  const forehead = Math.cos(25*(u + 0.075*y))
  const tuft = soft(y,0.16 + 0.16*u,0.48) * soft(forehead,0.12,0.84)
  const side = soft(u,0.5,0.84) * soft(Math.cos(21*y+3*z),0.32,0.96)
  const blaze = (1 - soft(u,0.04,0.18)) * (1 - soft(y,0.13,0.49))
  const bib = (1 - soft(y + 0.3*u,-0.13,0.02))
  return amber.clone().lerp(ginger,0.42).lerp(rust,0.79*Math.max(side,tuft))
    .lerp(cream,center*Math.max(blaze,bib))
}

export function createCat() {
  const cat = new THREE.Group()
  cat.name = 'cat'
  const matte = new THREE.MeshStandardMaterial({ vertexColors:true, roughness:0.86 })
  // Batch stationary features together; only the articulated parts need
  // independent transforms (eight draw calls in total).
  function part(parent, name, shapes, x=0, y=0, z=0) {
    const mesh = new THREE.Mesh(mergeGeometries(shapes), matte)
    mesh.name = name
    mesh.position.set(x,y,z)
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }

  const back = part(cat, 'back', [
    oval([0,0.257,-0.09],[0.606,0.279,0.35],pelt,48,p=>{
      p.z += 0.46*p.x*p.x
      p.y = Math.max(-0.921,p.y - 0.21*p.x*p.x)
    }),
    oval([0.326,0.239,0.039],[0.315,0.236,0.297],pelt,32),
    oval([-0.407,0.198,-0.024],[0.235,0.195,0.233],pelt,24)
  ])

  // A soft ringed tail wraps around the haunch and ends by the paws.
  const rings = t => ginger.clone()
    .lerp(rust,0.72*soft(Math.cos(35*t),0.1,0.86))
    .lerp(cream,soft(t,0.85,0.91))
  part(cat,'tail',[
    stroke([[0.395,0.177,-0.083],[0.57,0.121,-0.033],[0.626,0.105,0.134],
      [0.539,0.107,0.277],[0.37,0.113,0.357],[0.199,0.113,0.38],[0.076,0.103,0.38]],
      0.104, rings,54,16),
    oval([0.076,0.103,0.38],[0.112,0.102,0.104],cream,18)
  ])

  const paws = [
    oval([-0.51,0.109,0.194],[0.152,0.108,0.199],pelt,20),
    oval([-0.256,0.092,0.245],[0.155,0.089,0.14],cream,18)
  ]
  for (const [x,z] of [[-0.474,0.35],[-0.311,0.367]]) {
    paws.push(oval([x,0.077,z],[0.102,0.074,0.092],cream,16))
    for (const k of [-1,0,1]) {
      const px=x+k*0.05
      paws.push(oval([px,0.058,z+0.057],[0.041,0.047,0.053],cream,10))
      paws.push(oval([px,0.024,z+0.083],[0.024,0.013,0.02],rose,8))
    }
  }
  part(cat,'paws',paws)

  const face = [
    oval([0,0,0],[0.261,0.213,0.217],facialFur,44,p=>{
      p.x *= 1.02-0.10*p.y
    }),
    oval([0,-0.104,0.169],[0.084,0.049,0.046],cream),
    oval([0,-0.047,0.234],[0.032,0.022,0.022],rose,14,p=>{p.x*=0.79+0.32*p.y}),
    stroke([[0,-0.052,0.24],[0,-0.079,0.239]],0.005,brown,3)
  ]
  const eyeShapes = []
  const ears = []

  for (const side of [-1,1]) {
    face.push(
      oval([side*0.055,-0.066,0.189],[0.083,0.061,0.053],cream,18),
      stroke([[0,-0.076,0.238],[side*0.023,-0.09,0.232],[side*0.047,-0.084,0.239]],
        0.005,brown,7),
      stroke([[side*0.048,0.011,0.215],[side*0.088,-0.004,0.206],
        [side*0.125,-0.002,0.195],[side*0.156,0.014,0.176]],0.009,brown,12)
    )
    for (const k of [-1,0,1]) {
      face.push(stroke([[side*0.082,-0.061+0.016*k,0.239],
        [side*0.192,-0.045+0.029*k,0.235],[side*0.315,-0.053+0.051*k,0.205]],
        0.0031,cream,8,5))
    }
    eyeShapes.push(
      oval([side*0.102,0,0.201],[0.039,0.041,0.022],brown,18),
      oval([side*0.102-0.008,0.012,0.222],[0.011,0.011,0.006],cream,10)
    )
    // Round the tips and bases instead of using open cones.
    const pinch = p=>{
      p.x = p.x*(0.91-0.59*p.y)+side*0.4*p.y
      p.z *= 0.93-0.27*p.y
    }
    ears.push([
      side,
      [
        oval([0,0,0],[0.095,0.121,0.072],ginger,20,pinch),
        oval([0,0.009,0.043],[0.063,0.086,0.035],rose,18,pinch)
      ]
    ])
  }
  const head = part(cat,'head',face,-0.318,0.291,0.158)
  const eyes = part(head,'eyes',eyeShapes,0,0.005,0)
  const pinnae = ears.map(([side, shapes]) =>
    part(head,side<0?'left ear':'right ear',shapes,side*0.163,0.175,0.008)
  )
  const lift = part(cat,'neck',[
    oval([0,0.143,0],[0.174,0.161,0.159],cream,18)
  ],-0.315,0.079,0.14)

  let previous, wake = 0
  cat.userData.update = (time,active=false)=>{
    const dt = previous === undefined ? 0 : Math.max(0,Math.min(time-previous,0.09))
    previous = time
    wake += (Number(Boolean(active))-wake)*(1-Math.exp(-dt*(active?7:3.3)))
    const pulse = Math.sin(2.8*time)
    back.scale.y = 1+0.023*pulse
    head.position.y = 0.291+0.006*pulse+0.132*wake
    head.rotation.set(-0.08-0.31*wake,0.39+0.085*wake*Math.sin(time*2),-0.075+0.18*wake)
    lift.scale.y=1+0.37*wake
    const blink = Math.pow(Math.max(0,Math.cos(1.9*time)),85)
    eyes.visible = wake>0.065
    eyes.scale.y = Math.max(0.01,wake*(1-blink))
    pinnae[0].rotation.z = 0.12+0.13*wake*Math.cos(5*time)
    pinnae[1].rotation.z = -0.11-0.19*Math.pow(Math.max(0,Math.sin(1.5*time)),22)
  }
  cat.userData.update(0)
  return cat
}
