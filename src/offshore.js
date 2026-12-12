// The render, nautical chart and collision code use one deterministic layout.
// Keep the island seed separate from the beach, so edits on land don't move rocks.
function archipelago(){
  let seed=4105144314
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const groups=[
    [-38,-48,15,10,9],[17,-61,19,14,12],[50,-25,10,8,13],
    [62,19,15,13,21],[-10,61,22,11,9],[-54,34,12,7,14],
    [-79,-8,19,16,14],[42,50,13,8,8],[-21,-70,17,13,10]
  ]
  const out=[]
  for(const [cx,cz,sx,h,sz] of groups){
    for(let i=0;i<7;i++){
      const x=cx*1.5+sx*(rng()-.5)*1.45,z=cz*1.5+sz*(rng()-.5)*1.34
      const tall=h*(.42+rng()*.76)
      const rx=sx*(.19+.19*rng()),rz=sz*(.19+.23*rng()),yaw=rng()*Math.PI*2
      const stone=[0xa68f80,0x997f68,0x998e78][Math.floor(rng()*3)]
      const grass=[0x698852,0x5c8d61,0x759d55][Math.floor(rng()*3)]
      const trees=Array.from({length:3},()=>[
        x+(rng()-.5)*rx*.67,tall*.986-.35,z+(rng()-.5)*rz*.65,
        .035,.51+rng()*.4,1.75+rng()*2.5,6
      ])
      out.push({x,z,tall,rx,rz,yaw,stone,grass,trees})
    }
  }
  return out
}
export const reefs=archipelago()
export const sailboats=[
 [-42,-10,-.5,0xd94525,.88],[-35,17,1,0xe7ac52,.67],[-15,-37,-.24,0xd75f5a,1],
 [36,-1,1.15,0xd94525,1.1],[19,39,2.85,0xe7ac52,.9],[40,21,.51,0x164f6c,.74],
 [-34,-29,.97,0xe49a44,.62],[-25,38,-.55,0xce6647,.56]
].map(([x,z,yaw,accent,scale])=>{
 const k=59/Math.hypot(x,z)
 return {x:x*k,z:z*k,yaw,accent,scale}
})
