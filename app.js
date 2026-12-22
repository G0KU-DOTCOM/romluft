'use strict'
const $=id=>document.getElementById(id), canvas=document.querySelector('canvas'), c=canvas.getContext('2d')
const w=36,h=24,N=w*h, coord=i=>[i%w,Math.floor(i/w)], center=i=>coord(i).map(v=>v*30+15)
const num=x=>x.toLocaleString('nb-NO',{maximumFractionDigits:2}), pct=x=>num(Math.round(x*1000)/10)+' %'
const controls=['width','depth','height'].map($)
let walls,a,b,W,D,H,result,bg,mode=0,drag=null,historyStack=[],proposal,version=0
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
const layer=document.createElement('canvas'), g=layer.getContext('2d')
layer.width=1080
layer.height=720
function preset(){
  walls=new Set()
  a=36*5+4
  b=36*13+30
  const type=$('plan').selectedIndex
  for(let y=0;y<h;y++){
    if(type===0 && (y<12||y>16))walls.add(19+w*y)
    if(type===2){
      if(y<5||y>8)walls.add(12+w*y)
      if(y<15||y>18)walls.add(24+w*y)
    }
  }
  historyStack=[]
  $('undo').disabled=true
  tool(0)
  refresh()
}
function tool(i){
  mode=i
  Array.from($('tools').children).forEach((el,j)=>el.classList.toggle('active',i===j))
}
Array.from($('tools').children).slice(0,5).forEach((el,i)=>el.onclick=()=>tool(i))
function save(){
  historyStack.push([a,b,new Set(walls)])
  if(historyStack.length>50)historyStack.shift()
  $('undo').disabled=false
}
$('undo').onclick=()=>{
  if(!historyStack.length)return
  ;[a,b,walls]=historyStack.pop()
  $('undo').disabled=!historyStack.length
  refresh()
}
function calculate(x,y){return solve(w,h,walls,x,y,W,D)}
function usable(r){return r && r.err<1e-5}
function refresh(){
  drag=drag && canvas.hasPointerCapture(drag.id)?drag:null
  version++
  proposal=null
  $('apply').hidden=true
  $('out').textContent=''
  ;[W,D,H]=controls.map(e=>+e.value)
  canvas.style.aspectRatio=W+'/'+D
  canvas.style.width=Math.min(100,138*W/D)+'%'
  canvas.style.margin='auto'
  $('wide').textContent=num(W)+' m'
  $('deep').textContent=num(D)+' m'
  result=calculate(a,b)
  const ok=usable(result)
  $('find').disabled=!ok||!!result?.isolated
  $('find').textContent='Finn forslag →'
  $('score').textContent=ok?pct(result.uniform):'–'
  $('notice').textContent=!result?'Ingen åpen vei mellom ventilene. Visk ut en del av veggen.':
    !ok?'Beregningen ble usikker. Forenkle planen eller utvid åpningene.':
    result.isolated?num(100*result.isolated/(N-walls.size))+' % av det frie arealet er avstengt. Lag en åpning for å sammenligne.':
    'Dra ventilene for å se hvordan luftstrømmen endres. Stiplede linjer viser retningen.'
  metrics()
  paint()
}
function metrics(){
  const q=+$('q').value
  $('flow').textContent=q+' m³/h'
  $('ach').textContent=usable(result)&&!result.isolated?num(q/(W*D*H*(1-walls.size/N))):'–'
}
$('q').oninput=metrics
controls.forEach(el=>el.onchange=()=>{
  controls.forEach(e=>e.value=Math.min(+e.max,Math.max(+e.min,+e.value||+e.defaultValue)))
  refresh()
})
$('plan').onchange=preset
$('reset').onclick=()=>{
  controls.concat($('q')).forEach(e=>e.value=e.defaultValue)
  $('plan').selectedIndex=0
  $('remove').click()
  preset()
}
$('upload').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  e.target.value=''
  try{
    if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error()
    const img=await createImageBitmap(file)
    bg?.close()
    bg=img
    $('remove').hidden=false
    $('plan').selectedIndex=1
    preset()
    tool(3)
    $('notice').textContent='Sett målene og tegn veggene. La det være åpninger ved dører.'
  }catch{$('notice').textContent='Bildet kunne ikke leses. Prøv PNG eller JPG.'}
}
$('remove').onclick=()=>{bg?.close();bg=null;$('remove').hidden=true;refresh()}
function index(e){
  const r=canvas.getBoundingClientRect()
  return Math.min(35,Math.max(0,Math.floor((e.clientX-r.left)*36/r.width)))+
    36*Math.min(23,Math.max(0,Math.floor((e.clientY-r.top)*24/r.height)))
}
function distance(i,j){const [x,y]=coord(i),[u,v]=coord(j);return Math.hypot(x-u,y-v)}
canvas.onpointerdown=e=>{
  if(drag)return
  const i=index(e)
  const action=mode||(distance(i,a)<=distance(i,b)?1:2)
  if(!mode && Math.min(distance(i,a),distance(i,b))>2.2){
    $('notice').textContent='Dra fra en ventil eller velg et verktøy over tegningen.'
    return
  }
  canvas.setPointerCapture(e.pointerId)
  save()
  drag={action,last:i,id:e.pointerId}
  if(mode)edit(i)
}
function edit(i){
  const {action,last}=drag
  if(action<3){
    if(walls.has(i)||distance(i,action===1?b:a)<3)return
    if(action===1)a=i
    else b=i
  }else{
    let [x,y]=coord(last)
    const [u,v]=coord(i)
    function mark(){
      const j=x+w*y
      if(action===4)walls.delete(j)
      else if(j!==a && j!==b)walls.add(j)
    }
    mark()
    while(x!==u||y!==v){
      if(Math.abs(x-u)>Math.abs(y-v))x+=Math.sign(u-x)
      else y+=Math.sign(v-y)
      mark()
    }
  }
  drag.last=i
  refresh()
}
canvas.onpointermove=e=>{if(drag?.id===e.pointerId&&index(e)!==drag.last)edit(index(e))}
canvas.onlostpointercapture=()=>{drag=null}
$('find').onclick=async()=>{
  const token=++version
  $('find').disabled=true
  $('find').textContent='Sammenligner …'
  $('apply').hidden=true
  proposal=null
  paint()
  let best=result.uniform, count=0
  for(let x=2;x<w;x+=6){
    for(let y=2;y<h;y+=5){
      const i=x+w*y
      if(walls.has(i))continue
      for(const [s,t] of [[i,b],[a,i]]){
        if(distance(s,t)<3||(s===a&&t===b))continue
        const r=calculate(s,t)
        if(!usable(r))continue
        count++
        if(r.uniform>best+1e-7){
          best=r.uniform
          proposal={s,t}
        }
      }
    }
    await new Promise(resolve=>setTimeout(resolve,0))
    if(token!==version)return
  }
  $('find').disabled=false
  $('find').textContent='Finn forslag →'
  $('out').textContent=count+' alternativer testet. '
  if(proposal && best-result.uniform>=.001){
    const supply=proposal.s!==a
    const [x,y]=coord(supply?proposal.s:proposal.t)
    $('out').textContent+='Flytt '+(supply?'tilluften':'avtrekket')+' til ringen, '+num((x+.5)*W/w)+' m fra venstre og '+num((y+.5)*D/h)+' m fra toppen. Jevnhet går fra '+pct(result.uniform)+' til '+pct(best)+'.'
    $('apply').hidden=false
  }else{
    proposal=null
    $('out').textContent+='Ingen tydelig forbedring funnet.'
  }
  paint()
}
$('apply').onclick=()=>{
  save()
  a=proposal.s
  b=proposal.t
  refresh()
  $('out').textContent='Forslag tatt i bruk. Velg Angre for å gå tilbake.'
}
function paint(){
  const ok=usable(result)
  g.fillStyle='#152b49'
  g.fillRect(0,0,1080,720)
  if(ok){
    const map=document.createElement('canvas')
    map.width=w;map.height=h
    const m=map.getContext('2d')
    result.field.forEach(([,,speed],i)=>{
      const t=Math.min(1,Math.sqrt(speed*Math.min(W,D)/2))
      m.fillStyle='rgb('+Math.round(19+6*t)+','+Math.round(43+151*t)+','+Math.round(76+131*t)+')'
      m.fillRect(...coord(i),1,1)
    })
    g.drawImage(map,0,0,1080,720)
  }
  if(bg){g.globalAlpha=.46;g.drawImage(bg,0,0,1080,720);g.globalAlpha=1}
  for(let i=0;i<N;i++){
    const [x,y]=center(i)
    g.strokeStyle='#cceeff12';g.lineWidth=1;g.strokeRect(x-15,y-15,30,30)
    if(walls.has(i)){
      g.fillStyle='#d5e3ec';g.fillRect(x-15,y-15,30,30)
      continue
    }
    if(!ok)continue
    const [vx,vy,speed]=result.field[i]
    if(speed<1e-8||i%w%3!==1||Math.floor(i/w)%3!==1||distance(i,a)<2||distance(i,b)<2)continue
    g.save();g.translate(x,y);g.rotate(Math.atan2(vy*h/D,vx*w/W))
    g.strokeStyle='#d7ffffb0';g.lineWidth=2.5
    g.beginPath();g.moveTo(-12,0);g.lineTo(12,0);g.moveTo(4,-6);g.lineTo(12,0);g.lineTo(4,6);g.stroke();g.restore()
  }
  paths=new Path2D()
  if(ok){
    // Interpolate normal flux between opposite cell faces.
    for(let k=0;k<34;k++){
      const theta=k*2*Math.PI/34
      let [x,y]=center(a)
      x+=22*Math.cos(theta);y+=22*Math.sin(theta)
      paths.moveTo(x,y)
      for(let step=0;step<900;step++){
        const i=Math.floor(x/30)+w*Math.floor(y/30)
        if(x<0||x>=1080||y<0||y>=720||walls.has(i)||i===b)break
        const [,,,left,right,up,down]=result.field[i]
        if(left===undefined)break
        const vx=left+(right-left)*(x%30)/30,vy=up+(down-up)*(y%30)/30
        const u=vx*w/W,v=vy*h/D,len=Math.hypot(u,v)
        if(!len)break
        const nx=x+3*u/len,ny=y+3*v/len
        if(walls.has(Math.floor(nx/30)+w*Math.floor(ny/30)))break
        paths.lineTo(nx,ny)
        x=nx;y=ny
      }
    }
    g.lineWidth=1.7;g.strokeStyle='#affeef57';g.stroke(paths)
  }
  draw()
}
function marker(i,color,letter){
  const [x,y]=center(i)
  c.save()
  c.beginPath();c.arc(x,y,21,0,7);c.fillStyle=color;c.fill()
  c.lineWidth=4;c.strokeStyle='white';c.stroke()
  c.font='bold 23px system-ui';c.fillStyle='#102238';c.textAlign='center';c.fillText(letter,x,y+8)
  c.restore()
}
let paths
function draw(){
  c.drawImage(layer,0,0)
  c.save();c.setLineDash([9,72]);c.lineDashOffset=-offset;c.lineWidth=3;c.strokeStyle='#d6fffeda';c.stroke(paths);c.restore()
  marker(a,'#20e4b8','T');marker(b,'#ff9855','A')
  if(proposal&&!$('apply').hidden){
    c.save();c.strokeStyle='white';c.lineWidth=5;c.setLineDash([8,5])
    c.beginPath();c.arc(...center(proposal.s!==a?proposal.s:proposal.t),26,0,7);c.stroke();c.restore()
  }
}
let offset=0,lastTime=0
function frame(now){
  if(!paused&&now-lastTime>30){
    offset=(offset+Math.min(60,now-lastTime)*.08)%81
    lastTime=now
    draw()
  }
  requestAnimationFrame(frame)
}
function pauseLabel(){$('pause').textContent=paused?'▷ Start':'Ⅱ  Pause'}
$('pause').onclick=()=>{paused=!paused;pauseLabel()}
document.querySelector('nav a').onclick=()=>{$('method').open=true}
pauseLabel()
preset()
requestAnimationFrame(frame)
