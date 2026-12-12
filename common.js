'use strict'
const $=id=>document.getElementById(id)
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon))

const slides=[['cover','怎样把大模型画出来？','这组图用一台机器讲大模型如何回答问题。左边送入一句话，右边输出一张纸。中间这些彩色小块是什么？'],['token','一句话里有多少块？','纸带被切成小块，每一块代表一个 Token。它可能是一个字、一个词的一部分，甚至一个标点。'],['generation','一次只接一块','每次选出一个 Token，放回上下文，再预测下一个。图里的机械臂就这样接出一整句话。']]
let n=0
function turn(step){n=(step+3)%3;const [file,title,caption]=slides[n];$('plate').src='assets/'+file+'.webp';$('plate').alt=title;$('heading').textContent=title;$('caption').textContent=caption;$('counter').textContent=(n+1)+' / 3'}
$('previous').onclick=()=>turn(n-1);$('following').onclick=()=>turn(n+1)
$('sfumato').onkeydown=e=>{if(e.key==='ArrowLeft')turn(n-1);if(e.key==='ArrowRight')turn(n+1)}
function show(id){if(id==='sfumato')turn(0);$(id).showModal();$(id).scrollTop=0}
document.querySelectorAll('dialog').forEach(d=>d.onclick=e=>{if(e.target===d)d.close()})

document.querySelectorAll('[data-open]').forEach(button=>{
  button.setAttribute('aria-haspopup','dialog')
  button.addEventListener('click',()=>show(button.dataset.open))
})
let startTouch=null
$('plate').addEventListener('touchstart',e=>{startTouch=e.changedTouches[0].clientX},{passive:true})
$('plate').addEventListener('touchend',e=>{
  const dist=e.changedTouches[0].clientX-startTouch
  if(startTouch!==null&&Math.abs(dist)>44)turn(n-Math.sign(dist))
  startTouch=null
},{passive:true})


window.showWork=show
