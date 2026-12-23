import {towers,transform,project,pixels,resolution,summary} from './model.mjs'
const el=id=>document.getElementById(id)
const number=id=>Number(el(id).value)
function point() {
  const [x,y]=transform(40,0,number('scale'),number('angle'),number('shift'),0).map(Math.round)
  el('dot').setAttribute('cx',150+x)
  el('dot').setAttribute('cy',100-y)
  el('coords').textContent='変換後 ('+x+', '+y+')'
}
for(const id of ['scale','angle','shift']) el(id).onchange=point
point()

const canvas=el('view'), ctx=canvas.getContext('2d')
const perspective=()=>el('mode').value==='depth'
let trial=null,rows=[],stream,request=0
function draw() {
  const k=canvas.width/480, depth=perspective()
  ctx.setTransform(k,0,0,k,0,0)
  ctx.clearRect(0,0,480,300)
  ctx.fillStyle='#e2f2f4'
  if (!stream) ctx.fillRect(0,0,480,300)
  ctx.fillStyle='#fcfaf2'
  ctx.fillRect(0,200,480,100)
  for (const {name,x,h,z,color} of [...towers].sort((a,b)=>b.z-a.z)) {
    // Project front and the side facing the centre of the viewport.
    const p=(u,v,d=0)=>project(x+u,v-40,z+d,depth)
    const face=(points,fill)=>{
      ctx.beginPath()
      for (const [a,b] of points) ctx.lineTo(a,b)
      ctx.closePath()
      ctx.fillStyle=fill
      ctx.fill()
      ctx.strokeStyle='#132f49'
      ctx.lineWidth=1.5
      ctx.stroke()
    }
    const side=x<0?26:-26
    if(depth && x) face([p(side,0),p(side,0,52),p(side,h,52),p(side,h)],'#425469')
    face([p(-26,0),p(26,0),p(26,h),p(-26,h)],color)
    const [cx,cy]=p(0,0)
    ctx.fillStyle='#142945'
    ctx.font='bold 23px sans-serif'
    ctx.textAlign='center'
    ctx.fillText(name,cx,273)
    if(!trial) ctx.fillText(Math.round(cy-p(0,h)[1])+' px',cx,p(0,h)[1]-13)
  }
}
function render() {
  const width=number('quality')
  canvas.width=width
  canvas.height=width*5/8
  draw()
  el('size').textContent=width+' × '+canvas.height+'　RGBA 8ビットずつで '+pixels(width).toLocaleString('ja-JP')+' バイト / 枚'
}
el('quality').onchange=render
el('mode').onchange=draw
render()
el('bench').onclick=async()=>{
  const button=el('bench')
  button.disabled=true
  el("start").disabled=true
  el("quality").disabled=true
  const results=[]
  try {
    for(const w of [240,960]) {
      canvas.width=w
      canvas.height=w*5/8
      await new Promise(requestAnimationFrame)
      draw()
      const start=performance.now()
      for(let i=0;i<10;i++) {
        draw()
        ctx.getImageData(0,0,w,canvas.height)
      }
      results.push((performance.now()-start)/10)
    }
    const selected=resolution(results[1],navigator.connection?.saveData)
    el('quality').value=String(selected)
    el('cost').textContent='1枚平均　低 '+results[0].toFixed(2)+' ms ／ 高 '+results[1].toFixed(2)+' ms → 幅 '+selected+' を選択'
  } finally {
    render()
    button.disabled=false
    el("start").disabled=false
    el("quality").disabled=false
  }
}
function stop(message) {
  request++
  stream?.getTracks().forEach(track=>track.stop())
  stream=null
  el('video').srcObject=null
  el('camera').disabled=false
  el('status').textContent=message
  draw()
}
el('camera').onclick=async()=>{
  if(!navigator.mediaDevices?.getUserMedia) return stop('カメラ非対応。図で続けます。')
  const token=++request
  el('camera').disabled=true
  el('status').textContent='許可を確認中。中止できます。'
  try {
    const s=await navigator.mediaDevices.getUserMedia({video:true,audio:false})
    if(token!==request) return s.getTracks().forEach(track=>track.stop())
    stream=s
    s.getVideoTracks()[0].onended=()=>{if(token===request) stop('映像が終了。図で続けます。')}
    el('video').srcObject=s
    await el('video').play()
    if(token===request) {
      el('status').textContent='背景のみ使用中。映像は保存しません。'
      draw()
    }
  } catch {
    if(token===request) stop('許可なし、または利用不可。図で続けます。')
  }
}
el('off').onclick=()=>stop('図で続けます。')
addEventListener('pagehide',()=>stop('カメラ停止'))
document.addEventListener('visibilitychange',()=>{if(document.hidden) stop('カメラ停止')})
el('input').textContent=matchMedia('(pointer:coarse)').matches?'タッチ向けの大きなボタンを使用':'クリック・数字キーで選択可能'
function lock(playing) {
  for (const id of ['mode','quality','bench','start','camera','clear']) el(id).disabled=playing
  el('answers').hidden=!playing
  el('view').setAttribute('aria-label',playing?'3本の塔。実際に最も高いものを選ぼう':'塔の正面の表示高を比較する図')
}
el('start').onclick=()=>{
  stop('テスト中は図のみ使用')
  el("view").scrollIntoView({block:"center"})
  trial={mode:el('mode').value,width:canvas.width}
  lock(true)
  el('feedback').textContent='実際に最も高い塔は？'
  draw()
  trial.start=performance.now()
  el('answers').querySelector('button').focus()
}
function answer(choice) {
  if(!trial) return
  const row={mode:trial.mode,width:trial.width,choice,seconds:(performance.now()-trial.start)/1000}
  rows.push(row)
  const li=document.createElement('li')
  li.textContent=(perspective()?'透視':'平行')+' ／ 幅 '+row.width+' ／ '+choice+' ／ '+row.seconds.toFixed(1)+' 秒'
  el('history').append(li)
  trial=null
  lock(false)
  el('feedback').textContent='記録しました。条件を変えて再試行できます。'
  draw()
  report()
}
function report() {
  el('totals').textContent=[...new Set(rows.map(r=>r.width))].map(w=>
    '幅 '+w+'　'+['depth','flat'].map(m=>(m==='depth'?'透視　':'平行　')+
    summary(rows.filter(r=>r.width===w&&r.mode===m))).join(' ／ ')).join('\n')
}
for(const b of el('answers').children) b.onclick=()=>answer(b.value)
addEventListener('keydown',e=>{
  if(!e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey && /^[123]$/.test(e.key)) answer('ABC'[Number(e.key)-1])
})
el('clear').onclick=()=>{
  rows=[]
  el('history').replaceChildren()
  el('feedback').textContent='記録を消しました。'
  report()
}
