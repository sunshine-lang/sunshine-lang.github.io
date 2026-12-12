// A pair of screen prints for each studio. These use the same two existing
// wall materials indoors and out, so the extra prints cost no new draw calls.
export function poster(c,w,h,id,side){
  const tech=id==='valet', ink=tech?'#164944':'#203850'
  const paper='#ffedc8',orange='#d75b2d',sea='#42837f',gold='#edb046'
  const palette=[ink,sea,orange,gold]
  const fill=(color,x,y,a,b)=>{c.fillStyle=color;c.fillRect(x,y,a,b)}
  const dot=(color,x,y,r)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  c.scale(w/480,h/600)
  fill(paper,0,0,480,600)
  c.fillStyle=ink;c.font='bold 20px monospace'
  c.fillText(tech?'VALET':'SFUMATO AI',31,43)
  c.textAlign='right';c.fillText(side?'02 / 02':'01 / 02',449,43)
  c.save();c.beginPath();c.rect(30,63,420,460);c.clip()
  if(tech){
    if(!side){
      fill(ink,30,63,420,460)
      for(let y=80;y<520;y+=20)for(let x=40;x<450;x+=20)dot('#548881',x,y,1.55)
      // Inputs converge on the tool, then branch out into the result.
      for(let k=0;k<3;k++){
        const from=128+k*156,to=440-k*136
        c.beginPath();c.moveTo(30,from)
        c.bezierCurveTo(192,from,132,284,240,284)
        c.bezierCurveTo(364,284,294,to,450,to)
        c.lineWidth=11;c.strokeStyle=[gold,paper,'#e57953'][k];c.stroke()
        dot(ink,72,from,19);dot([gold,paper,'#e57953'][k],72,from,13)
      }
      dot(ink,240,284,61);dot(gold,240,284,46);dot(ink,240,284,17)
    }else{
      fill('#94b7a1',0,0,480,600)
      for(let i=0;i<9;i++){
        const h=44+[38,92,161,98,275,202,332,219,119][i]
        fill(i===4?orange:ink,51+i*43,506-h,34,h)
        fill(paper,51+i*43,506-h+13,34,4)
      }
      dot(gold,141,168,74)
      for(let i=0;i<5;i++)fill(ink,40,209+i*11,214,3)
    }
  }else if(!side){
    fill('#92c2bd',0,0,480,600)
    dot(orange,165,219,109)
    for(let i=0;i<9;i++)fill('#ffe1b3',0,227+i*10,330,2+i*.55)
    for(const [j,color] of [paper,'#719897',sea,ink].entries()){
      c.fillStyle=color;c.beginPath();c.moveTo(0,600)
      for(let x=0;x<480;x++)c.lineTo(x,274+49*j+Math.sin(x*.017+j*1.74)*43+Math.sin(x*.044+j*.2)*19)
      c.lineTo(480,600);c.fill()
    }
  }else{
    fill('#edc9a2',0,0,480,600)
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const x=107+i*133,y=145+j*148
      const col=palette[(i+j*3)%4]
      if((i+j)%2){fill(col,x-61,y-61,122,122);dot(paper,x,y,40)}
      else{dot(col,x,y,62);dot('#edc9a2',x,y,24)}
    }
  }
  c.restore()
  c.textAlign='left';c.fillStyle=ink;c.font='bold 19px monospace'
  c.fillText(tech?(side?'TOOL CALLS':'AGENT TRACE'):(side?'COLOUR STUDY':'SUNSET PRINT'),32,569)
  palette.forEach((t,i)=>fill(t,342+i*28,550,22,22))
  let seed=37
  for(let i=0;i<19000;i++){
    seed=(seed*16807)%2147483647
    fill(i%2?'#835b3322':'#fffdf22b',seed%480,(seed>>9)%600,1.3,1.3)
  }
}

// All the three-dimensional details use the parent shop's bake helpers.
// Keep the aisles and sight line through the centre of the shop clear.
export function dressShop({s,tech,press,library,at,box,cylinder,ball,beam,face,
                            inner,metal,bulb,gold,dark,wood,ivory,badge}){
  const green='#416632', light='#90a63b', blue='#285363', copper='#ba6030'
  const flowers=tech?['#ffe9b3','#f27648']:press?['#fff3c4','#f5ad26']:['#e4879a','#fff8df']

  // Brass sign fixings, panelled jambs and sculpted capitals.
  for(const k of [-1,1]){
    for(const h of [3.238,3.999])cylinder(2.072*k,h,3.606,.029,.046,gold,'z',8,metal)
    box(k*1.46,3.004,3.48,.256,.102,.105,s.shade)
    box(k*1.46,2.935,3.478,.204,.038,.076,gold,metal)
    box(k*1.432,.541,3.454,.208,.078,.053,gold,metal)
    for(const y of [.765,1.489,2.274])cylinder(k*1.425,y,3.501,.028,.042,gold,'z',8,metal)
    for(const y of [.768,.958])box(k*2.691,y,3.686,1.845,.034,.022,dark)
    for(const x of [1.953,3.429]){
      box(k*x,.863,3.708,.075,.277,.026,s.shade)
      cylinder(k*x,.881,3.727,.022,.023,gold,'z',7,metal)
    }
    // The window boxes have coloured blossoms with raised centres.
    for(let j=0;j<6;j++){
      const x=k*(2.004+j*.273),y=1.162+.052*Math.sin(j*5.2)
      for(let petal=0;petal<5;petal++){
        const a=petal*1.25664
        ball(x+Math.sin(a)*.047,y+Math.cos(a)*.044,3.694,.041,.05,.031,flowers[j%2],inner,-a)
      }
      ball(x,y,3.719,.029,.031,.026,gold,inner)
    }
    // Fascia and sloped fretwork. The studio emblem in the centre remains clear.
    for(const z of [3.52,-3.52]){
      box(3.652*k,4.17,z,.204,.38,.173,s.shade)
      box(3.652*k,4.023,z,.223,.076,.189,gold,metal)
      beam(3.652*k,4.017,3.233*k,4.296,z,.098,.124,s.shade)
      cylinder(3.652*k,4.151,z+Math.sign(z)*.079,.041,.059,gold,'z',8,metal)
    }
    if(!library){
      const rise=tech?1.63:2.15
      for(let j=0;j<4;j++){
        const x=1.121+j*.491,h=rise*(1-x/4.36)-.26
        box(x*k,4.34+h*.5,3.312,.069,h,.057,s.trim)
      }
      beam(.98*k,4.523,3.197*k,4.523,3.402,.075,.079,s.shade)
      cylinder(3.872*k,4.542,3.609,.074,.114,gold,'z',12,metal)
    }
    // Copper rainwater collection along the eaves and vertical downpipe.
    cylinder(4.275*k,4.256,0,.089,6.956,copper,'z',10,metal)
    cylinder(4.217*k,2.318,-3.055,.073,3.957,copper,'y',10,metal)
    for(const y of [.514,2.204,4.062])cylinder(4.217*k,y,-3.055,.086,.064,gold,'y',10,metal)
    at(k*4,0,0,k*Math.PI/2,()=>{
      // Side walls have hanging pots suspended from timber brackets.
      box(0,3.324,.225,.078,.108,.402,s.shade)
      for(const v of [-1,1])beam(0,3.27,v*.196,2.674,.218,.018,.019,dark)
      cylinder(0,2.569,.218,.209,.237,copper,'y',12,inner,.156)
      cylinder(0,2.682,.218,.221,.061,ivory,'y',12,inner)
      for(let i=-3;i<=3;i++){
        const x=i*.062
        ball(x,2.757+.043*Math.cos(i),.244,.092,.149,.095,i%2?light:green,inner,x*2)
        if(i%2)ball(x,2.837,.284,.072,.082,.069,flowers[0],inner)
      }
    })
  }
  // Reverse facade: painted shop board, shallow louvres and decorative vents.
  at(0,0,-3.25,Math.PI,()=>{
    box(0,2.757,.191,3.176,.852,.079,s.shade)
    box(0,2.757,.237,3.099,.763,.023,gold,metal)
    face(0,2.757,.257,3.029,.692,badge)
    for(const k of [-1,1]){
      box(k*2.592,2.034,.196,1.276,1.928,.137,s.shade)
      for(let j=0;j<8;j++)box(2.592*k,1.284+j*.211,.288,1.083,.133,.109,s.accent,inner,.235)
      box(k*2.592,1.027,.255,1.424,.128,.291,wood)
    }
    cylinder(0,5.039,.096,.443,.161,s.shade,'z',26)
    cylinder(0,5.039,.192,.368,.057,gold,'z',26,metal)
    for(let j=-2;j<=2;j++)box(0,5.039+j*.115,.226,.626-.053*j*j,.053,.038,s.shade)
  })
  // Woven entrance runner with gold edging, in the floor's original height budget.
  for(const k of [-1,1]){
    box(k*.848,.049,2.57,.026,.006,.655,ivory,inner)
    for(let j=-2;j<=2;j++)box(k*.938,.049,2.57+j*.122,.061,.006,.061,ivory,inner,0,Math.PI/4)
  }
  if(library){
    for(const x of [-2.18,0,2.18]){
      box(x,1.778,-2.406,.103,3.491,.13,wood,inner)
      box(x,3.497,-2.411,.154,.084,.148,gold,metal)
      box(x,3.655,-2.699,2.182,.179,.654,wood,inner)
    }
    // A brass rolling ladder and an open book, both outside the aisle.
    cylinder(0,3.272,-2.322,.039,6.485,gold,'x',10,metal)
    for(const x of [1.128,1.738]){
      box(x,1.688,-2.273,.078,3.273,.086,s.shade,inner)
      cylinder(x,.112,-2.277,.09,.094,dark,'x',10)
      cylinder(x,3.324,-2.268,.052,.105,gold,'x',10,metal)
    }
    for(let j=0;j<9;j++)box(1.433,.395+.326*j,-2.265,.584,.059,.097,wood,inner)
    for(const k of [-1,1]){
      box(-2.145+k*.209,1.213,-.692,.427,.064,.322,ivory,inner,0,0,k*.124)
      for(let j=0;j<5;j++)box(-2.145+k*.209,1.251,-.602-j*.047,.296,.007,.013,'#ad8e65',inner,0,0,k*.124)
    }
    return
  }
  for(const k of [-1,1]){
    const span=tech?1.34:1.724
    at(k*(tech?2.68:2.488),0,0,0,()=>{
      // Shallow stock drawers fit entirely inside the rear wall's collision strip.
      box(0,.57,-2.901,span,1.043,.46,wood,inner)
      box(0,1.106,-2.897,span+.07,.088,.528,s.trim,inner)
      for(let j=0;j<3;j++){
        const y=.252+j*.327
        box(0,y,-2.652,span-.131,.293,.064,j===1?'#a85c36':'#b96f41',inner)
        for(const x of [-.411,.411])box(x,y,-2.599,.219,.049,.056,gold,metal)
      }
      if(tech){
        // Spare components on one side, a vintage measuring instrument on the other.
        if(k===1){
          box(0,1.417,-2.888,.982,.533,.39,blue,inner)
          box(-.123,1.431,-2.677,.594,.369,.047,'#4f9480',inner)
          for(let i=0;i<5;i++)box(-.333+i*.107,1.43,-2.651,.018,.294,.011,'#39695b',inner)
          for(let i=0;i<8;i++)box(-.353+i*.062,1.424+Math.sin(i*1.1)*.084,-2.636,.068,.035,.009,'#aff7ac',bulb,0,0,Math.cos(i*1.1)*.82)
          for(const y of [1.32,1.534])cylinder(.318,y,-2.651,.071,.137,gold,'z',10,metal)
        }else for(let i=-1;i<=1;i++){
          const h=.245+(i+1)*.109
          cylinder(i*.344,1.146+h*.5,-2.882,.119,h,i===0?blue:dark,'y',10,inner)
          for(const y of [1.169,1.146+h])cylinder(i*.344,y,-2.882,.148,.04,gold,'y',12,metal)
        }
      }else{
        // Ink pots, a brush crock and four loose colour proofs.
        if(k===1){
          for(let i=-2;i<=2;i++){
            const x=i*.296
            cylinder(x,1.269,-2.857,.113,.241,[blue,'#b85337','#e2b646','#41302a',green][i+2],'y',12,inner)
            cylinder(x,1.409,-2.857,.123,.045,gold,'y',12,metal)
            box(x,1.278,-2.741,.126,.074,.012,ivory,inner)
          }
        }else{
          for(let i=0;i<4;i++)box(-.168,1.177+.049*i,-2.875,.744,.047,.415,[blue,ivory,gold,ivory][i],inner,0,.073*i)
          cylinder(.48,1.347,-2.867,.119,.396,blue,'y',10,inner,.091)
          for(let i=0;i<4;i++)beam(.45,1.411,.292+i*.107,1.819+.131*Math.sin(i*2),-2.84,.023,.029,wood)
        }
      }
    })
    // A gallery rail, deep mitred surrounds, pinheads and a slim picture light.
    const x=2.17*k
    box(x,3.71,-2.984,2.047,.079,.131,wood,inner)
    for(const dir of [-1,1]){
      box(x+.778*dir,2.45,-2.988,.066,1.983,.071,dark,inner)
      box(x,2.45+dir*.957,-2.984,1.507,.066,.068,dark,inner)
      box(x+dir*.73,2.45,-2.989,.014,1.845,.046,gold,metal)
      box(x+dir*.291,3.618,-2.958,.043,.194,.185,gold,metal)
      cylinder(x+dir*.749,3.4,-2.935,.02,.031,gold,'z',8,metal)
    }
    cylinder(x,3.579,-2.838,.06,.993,gold,'x',12,metal)
    box(x,3.526,-2.82,.853,.02,.045,'#ffe5a8',bulb)
  }
}
