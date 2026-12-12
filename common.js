'use strict'
const $ = id => document.getElementById(id)
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon))

// Interpret the existing prints without implying that private source notes are available.
const plates = [
  {
    file:'cover', title:'大模型怎样回答问题？',
    note:'先让读者看见全貌。模型接收一句话，最后生成一段回答。',
    scene:'左边送入纸带，中间把纸带拆成彩色小块，右边再送出一张纸。用一台机器串起后面两页。',
    copy:'从左往右看，纸带穿过机器，变成一颗颗彩色小块。下一页把镜头拉近，看看这些小块是什么。'
  },
  {
    file:'token', title:'一句话，怎么拆？',
    note:'模型会把文本拆成 Token。一个 Token 可能是一个字、一个词的一部分，甚至一个标点。',
    scene:'让纸带进入切纸机，从另一边送出长短不同的彩色小块。块的长度不同，提示读者留意切分方式。',
    copy:'看切纸机右边的彩色块。每块代表一个 Token，边界会随模型使用的分词方式变化。'
  },
  {
    file:'generation', title:'回答怎样接下去？',
    note:'模型会根据已有内容预测下一个 Token。每选出一个，下一步能参考的内容就多了一块。',
    scene:'机械臂每次只夹起一块，传送带把排好的内容送回机器。用回路画出重复预测的过程。',
    copy:'沿着底部的箭头看，模型把刚得到的 Token 接回已有内容，再继续预测，逐步组成回答。'
  }
]
const printDialog = $('sfumato')
const readout = printDialog.querySelector('.inside')
const plate = $('plate')
let n = 0, phase = 2
readout.insertAdjacentHTML('afterbegin',`
  <div class="ex-choices" role="group" aria-label="查看图文的不同阶段">
    <button data-phase="0">笔记要点</button><button data-phase="1">分镜</button><button data-phase="2">成品</button>
  </div>`)
$('heading').insertAdjacentHTML('beforebegin','<span class="ex-label" id="printLabel"></span>')
$('caption').insertAdjacentHTML('afterend','<button class="ex-next" id="printStage"></button>')
const phaseButtons = [...printDialog.querySelectorAll('[data-phase]')]
const stage = $('printStage')
const paper = plate.parentElement
const draft = document.createElement('div')
draft.className = 'ex-draft'
paper.append(draft)

// These visual notes and storyboards are reconstructions for this exhibit.
const concepts = [
  ['一句话的旅程','输入','一段文字','处理','模型逐步预测','输出','一段回答'],
  ['Token 有多长？','可能','一个字','也可能','一个词的一部分','还可能','一个标点'],
  ['每次选出一块','预测','下一个 Token','接上','选出的新内容','重复','带着新内容再预测']
]
function notePaper(i){
  const [title,...notes]=concepts[i]
  const rows=['输入与输出','分词的单位','循环生成']
  return `<div class="ex-memo memo-${i}">
    <small>成品反推 · 笔记示意　 0${i+1}</small>
    <b>${title}</b>
    <dl>${[0,2,4].map(j=>'<div><dt>'+notes[j]+'</dt><dd>'+notes[j+1]+'</dd></div>').join('')}</dl>
    <em>${rows[i]}</em>
  </div>`
}

const ribbon = '<path fill="#fae7bd" d="M8 40Q8 16 33 16H112V68H32Q8 68 8 46ZM31 16Q47 16 47 42T30 68M28 35Q23 51 32 51Q39 51 37 36Q35 21 17 30"/>'
const cubes = ['#e88b59','#f4c763','#87b9af','#d6a5a0'].map((color,i)=>
  '<rect x="'+(i*29)+'" width="22" height="22" rx="4" fill="'+color+'"/>').join('')
const cutter = `<rect x="0" y="16" width="92" height="110" rx="10" fill="#b5cdc2"/>
  <rect x="16" y="37" width="60" height="66" rx="4" fill="#fff9ea"/>
  <path d="M22 37H70V52L22 81Z" fill="#ed935f"/>
  <path d="M46 37V0H68M8 126V137M84 126V137"/>
  <circle cx="71" cy="0" r="6" fill="#ed935f"/>`
const arm = `<path d="M15 130L26 50L79 24L116 49M1 131H32M116 49V75M102 88L104 75H128L131 88"/>
  <path d="M8 124L18 46L79 15L121 44L111 54L78 33L34 55L22 124Z" fill="#b5cdc2"/>
  <g fill="#fff9ea"><circle cx="26" cy="50" r="12"/><circle cx="79" cy="24" r="12"/><circle cx="116" cy="49" r="9"/></g>
  <rect x="106" y="83" width="20" height="20" rx="4" fill="#ed935f"/>`
const drawings = [
  `<g transform="translate(8 58) scale(.84)">${ribbon}</g>
   <g transform="translate(92 22)">${cutter}</g>
   <g transform="translate(197 85) scale(.83)">${cubes}</g>
   <path d="M290 118V146H210L218 139M210 146L218 153"/>
   <rect x="106" y="176" width="200" height="44" rx="21" fill="#d8e0d2"/>
   <path d="M126 176v44M287 176v44M145 193h125M145 203h86"/> `,
  `<g transform="translate(1 80)">${ribbon}</g>
   <g transform="translate(106 43) scale(1.14)">${cutter}</g>
   <path d="M39 54h47l-9-8m9 8-9 8M231 172h47l-9-8m9 8-9 8"/>
   <g transform="translate(223 71) scale(.9)">${cubes}</g>
   <g transform="translate(230 103)"><rect width="40" height="22" rx="4" fill="#87b9af"/><rect x="46" width="32" height="22" rx="4" fill="#f4c763"/></g>
   <g transform="translate(223 135) scale(.9)">${cubes}</g>`,
  `<g transform="translate(108 10)">${arm}</g>
   <g transform="translate(22 112)">${cubes}</g>
   <path d="M224 122V148L217 141M224 148L231 141" stroke="#b9471e"/>
   <rect x="23" y="155" width="266" height="32" rx="16" fill="#b5cdc2"/>
   <circle cx="40" cy="171" r="9"/><circle cx="271" cy="171" r="9"/>
   <path d="M272 199Q274 226 230 226H55Q11 226 11 189V144L4 152M11 144L18 152" stroke="#b9471e"/>`
]
function storyPaper(i){
  const titles=['纸带穿过机器','把长纸带切开','机械臂接上一块']
  const framing=['全景　·　从输入到回答','特写　·　看纸带的切口','跟拍　·　顺着箭头走一圈']
  return `<div class="ex-story"><small>成品反推 · 分镜示意　 0${i+1}</small><b>${titles[i]}</b>
    <svg viewBox="0 0 320 240" aria-label="${titles[i]}" role="img">${drawings[i]}</svg>
    <em>${framing[i]}</em></div>`
}

function turn(step, mode=phase) {
  n = (step + plates.length) % plates.length
  phase = mode
  const item = plates[n]
  plate.src = 'assets/' + item.file + '.webp'
  plate.hidden=phase!==2
  draft.hidden=phase===2
  if(!draft.hidden)draft.innerHTML=phase===0?notePaper(n):storyPaper(n)
  plate.alt = item.title
  $('printLabel').textContent = ['封面','分词','生成'][n] + '　/　' + ['笔记示意 · 由成品反推','分镜示意 · 由成品反推','Sfumato AI 图文选页'][phase]
  $('heading').textContent = item.title
  $('caption').textContent = [item.note,item.scene,item.copy][phase]
  $('counter').textContent = (n+1)+' / '+plates.length
  phaseButtons.forEach((b,i) => b.setAttribute('aria-pressed',String(i===phase)))
  stage.textContent = ['看看怎么画 →','翻到成品 →','拆解这张图 →'][phase]
  printDialog.dataset.phase = phase
}
phaseButtons.forEach((b,i) => b.onclick=()=>turn(n,i))
stage.onclick = () => turn(n,(phase+1)%3)
$('previous').onclick = () => turn(n-1)
$('following').onclick = () => turn(n+1)
printDialog.onkeydown = e => {
  if(e.key==='ArrowLeft') turn(n-1)
  if(e.key==='ArrowRight') turn(n+1)
}
let startTouch
paper.addEventListener('touchstart',e=>{startTouch=e.touches.length===1?e.touches[0]:null},{passive:true})
paper.addEventListener('touchend',e=>{
  if(!startTouch)return
  const dx=e.changedTouches[0].clientX-startTouch.clientX
  const dy=e.changedTouches[0].clientY-startTouch.clientY
  if(Math.abs(dx)>Math.max(42,Math.abs(dy)))turn(n-Math.sign(dx))
  startTouch=null
},{passive:true})

// Pixel bounds on the original 1458 × 782 screenshot. Show the model name and the
// counts together without shrinking the entire desktop interface on small screens.
const steps = [
  {name:'模型', title:'先看第一次模型调用', text:'输入 424 个 Token，输出 11 个。要知道 Agent 有没有传对参数，还得看下一步的工具输入。',y:391},
  {name:'工具', title:'工具收到了几秒？', text:'打开 slow_task 的输入，seconds 是 2，label 是「模拟任务」。这两个参数说明工具收到了两秒的请求。',y:451},
  {name:'模型', title:'再看第二次模型调用', text:'这次输入 452 个 Token，输出 43 个。两次调用合计输入 876、输出 54，和完整记录的汇总一致。',y:635}
]
const valet = $('valet')
const run = valet.querySelector('.inside')
const full = run.querySelector('details:last-of-type')
const source = run.querySelector('.link')
run.innerHTML = `
  <span class="ex-label">记录回放　/　一次模拟任务</span>
  <h2>这 2.24 秒里发生了什么？</h2>
  <p>我让 Agent 执行一个两秒的慢任务。点选下面的步骤，对照当时的运行截图。</p>
  <div id="traceSteps" role="group" aria-label="运行步骤">${steps.map((s,i)=>'<button data-step="'+i+'"><span>0'+(i+1)+'</span>'+s.name+'调用</button>').join('')}</div>
  <div class="ex-step" aria-live="polite">
    <h3 id="runHeading"></h3><p id="runCaption"></p>
    <div id="evidence"></div>
  </div>`
const choices=[...$('traceSteps').children]
full.querySelector('a').rel='noopener noreferrer'
run.append(full,source)
let stepIndex=1
function selectStep(i){
  stepIndex=(i+steps.length)%steps.length
  const item=steps[stepIndex]
  choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===stepIndex)))
  $('runHeading').textContent=item.title
  $('runCaption').textContent=item.text
  const crop=(x,y,w,h)=>`<svg aria-hidden="true" viewBox="${x} ${y} ${w} ${h}"><image href="assets/valet.png" width="1458" height="782"/></svg>`
  $('evidence').innerHTML=stepIndex===1 ? crop(300,448,370,176) : crop(300,item.y-1,265,57)+crop(1247,item.y-1,157,57)
  $('evidence').classList.toggle('model-call',stepIndex!==1)
}
choices.forEach((b,i)=>b.onclick=()=>selectStep(i))
valet.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    selectStep(stepIndex+(e.key==='ArrowRight'?1:-1))
    choices[stepIndex].focus()
  }
}
function show(id){
  if(id==='sfumato')turn(0,2)
  if(id==='valet'){full.open=false;selectStep(1)}
  $(id).showModal()
  $(id).scrollTop=0
}
document.querySelectorAll('dialog').forEach(d=>d.onclick=e=>{if(e.target===d)d.close()})
document.querySelectorAll('[data-open]').forEach(button=>{
  button.setAttribute('aria-haspopup','dialog')
  button.addEventListener('click',()=>show(button.dataset.open))
})
window.showWork=show
