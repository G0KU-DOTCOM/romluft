'use strict'
const el=id=>document.getElementById(id)
const fmt=x=>Math.round(x).toLocaleString('nb-NO')
const modes=['closed','break','open'], names=['Lukket','I pausen','Alltid åpent'],colors=['#b54a22','#6151b8','#00786d']
let mode='closed',windows=[true,true,false,false],teachers=[true,false],seats=[],timer,lastFlow=350
let s,series
const number=id=>{
  const input=el(id)
  const value=input.value===''?+input.defaultValue:+input.value
  const clamped=Math.max(+input.min,Math.min(+input.max,value))
  return input.step?clamped:Math.round(clamped)
}
const person='<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="10" r="6" fill="currentColor"/><path d="M4 28v-3q0-7 12-7t12 7v3z" fill="currentColor"/></svg>'
const total=group=>group.filter(Boolean).length
function room(){
  const enabled=el('has').checked
  const win=enabled?total(windows):0
  const pupils=total(seats),staff=total(teachers)
  el('count').textContent=pupils+' elever · '+staff+(staff===1?' lærer':' lærere')
  el('students').value=pupils
  el('winCount').textContent=enabled?win+' av 4 valgt':'Ingen vindusluft'
  el('windowFlow').disabled=!enabled
  el('off').textContent=number('base')?'Slå av anlegget':'Slå på anlegget'
  const focused=document.activeElement?.id
  const buttons=(group,type,label)=>group.map((on,i)=>{
    const text=type==='seat'?(on?person:'+'):type==='teacher'?label+' '+(i+1)+(on?' ✓':' +'):'V'+(i+1)+(on?' ✓':' +')
    return '<button id="'+type+i+'" class="'+type+'" aria-label="'+label+' '+(i+1)+'" aria-pressed="'+on+'">'+text+'</button>'
  }).join('')
  el('room').innerHTML=(enabled?buttons(windows,'window','Vindu'):'')+buttons(teachers,'teacher','Lærer')+buttons(seats,'seat','Elevplass')
  if(focused&&el(focused)&&el('room').contains(el(focused)))el(focused).focus({preventScroll:true})
  s={length:number('duration'),pause:number('pauseTime'),empty:el('empty').checked,
    initial:number('initial'),outside:number('outside'),volume:number('cw')*number('cd')*number('ch'),
    pupils,teachers:staff,rate:number('rate'),base:number('base'),extra:win*number('windowFlow')}
  series=modes.map(m=>lesson(s,m))
  el('air').textContent=fmt(s.volume)+' m³ romvolum · '+fmt(s.base)+' m³/h lukket · '+fmt(s.base+s.extra)+' m³/h ved lufting.'
  el('minute').max=2*s.length+s.pause
  render()
}
function render(){
  const index=modes.indexOf(mode),data=series[index]
  for(const btn of el('modes').children)btn.setAttribute('aria-pressed',btn.dataset.mode===mode)
  el('peak').textContent=fmt(data.peak)+' ppm'
  const time=v=>v>0&&v<1?'< 1 min':fmt(v)+' min'
  el('first').textContent=data.first===null?'Aldri':time(data.first)
  el('above').textContent=time(data.above)
  el('rows').innerHTML=series.map((d,i)=>'<tr class="'+(index===i?'selected':'')+'"><td><button data-mode="'+modes[i]+'"><i style="background:'+colors[i]+'"></i>'+names[i]+'</button></td><td>'+fmt(d.values[s.length])+'</td><td>'+fmt(d.values[s.length+s.pause])+'</td><td>'+fmt(d.end)+'</td></tr>').join('')
  const diff=Math.round(series[0].end)-Math.round(series[2].end)
  el('report').textContent=s.extra===0?'Uten ekstra vindusluft er alle tre kurvene like.':(diff===0?'Sluttnivåene er like etter avrunding.':'Med vinduene åpne hele tiden blir sluttnivået '+fmt(Math.abs(diff))+' ppm '+(diff>0?'lavere':'høyere')+' enn med lukkede vinduer.')+' Friminuttet er markert i grått.'
  plot()
}
function plot(){
  const minute=+el('minute').value,end=+el('minute').max,index=modes.indexOf(mode)
  const max=Math.max(1200,...series.map(r=>r.peak))
  const step=[250,500,1000,2000,5000,10000,20000,50000,100000,200000,500000,1000000].find(k=>max<=k*5)||Math.ceil(max/5)
  const top=Math.ceil(max/step)*step
  const x=t=>68+t*454/end,y=v=>224-v*204/top
  const label=(a,b,t,anchor='end')=>'<text x="'+a+'" y="'+b+'" text-anchor="'+anchor+'" font-size="13" fill="#476278">'+t+'</text>'
  let svg='<rect x="'+x(s.length)+'" y="20" width="'+(x(s.length+s.pause)-x(s.length))+'" height="204" fill="#e9eef4"/>'
  for(let v=0;v<=top;v+=step){
    svg+='<path d="M68 '+y(v)+' H522" stroke="#dce6ec"/>'+label(61,y(v)+4,fmt(v))
  }
  for(let i=0;i<=4;i++)svg+=label(x(i*end/4),247,fmt(i*end/4)+(i===4?' min':''),'middle')
  svg+='<path d="M68 '+y(1000)+' H522" stroke="#925820" stroke-width="1.6" stroke-dasharray="5 5"/>'
  const order=[0,1,2].filter(i=>i!==index).concat(index)
  for(const i of order){
    const points=series[i].values.map((v,t)=>x(t)+','+y(v)).join(' ')
    svg+='<polyline fill="none" stroke="'+colors[i]+'" stroke-width="'+(i===index?3.5:2)+'" points="'+points+'"/>'
  }
  const level=series[index].values[minute]
  svg+='<path d="M'+x(minute)+' 20V224" stroke="#20374a" opacity=".55"/><circle cx="'+x(minute)+'" cy="'+y(level)+'" r="5" fill="'+colors[index]+'" stroke="white" stroke-width="2"/>'
  el('plot').innerHTML=svg
  const recess=minute>=s.length&&minute<s.length+s.pause
  const state=s.extra>0&&(mode==='open'||(mode==='break'&&recess))?'lufting':'uten vindusluft'
  el('cursorText').textContent=minute+' min · '+fmt(level)+' ppm · '+(recess?'pause, ':'')+state
}
function stop(){clearInterval(timer);timer=null;el('play').textContent='▷ Spill av'}
el('play').onclick=()=>{
  if(timer)return stop()
  if(+el('minute').value===+el('minute').max)el('minute').value=0
  el('play').textContent='Ⅱ Pause'
  timer=setInterval(()=>{
    el('minute').value=+el('minute').value+1
    plot()
    if(+el('minute').value>=+el('minute').max)stop()
  },160)
}
el('minute').oninput=()=>{stop();plot()}
el('students').oninput=()=>{seats=Array.from({length:40},(_,i)=>i<+el('students').value);room()}
el('room').onclick=e=>{
  const btn=e.target.closest('button')
  if(!btn)return
  const group={teacher:teachers,seat:seats,window:windows}[btn.className]
  const i=+btn.id.slice(btn.className.length)
  group[i]=!group[i]
  if(group===windows)mode=total(windows)?'open':'closed'
  room()
}
el('modes').onclick=el('rows').onclick=e=>{
  const btn=e.target.closest('[data-mode]')
  if(btn){mode=btn.dataset.mode;render()}
}
el('clear').onclick=()=>{seats.fill(false);teachers.fill(false);room()}
el('off').onclick=()=>{
  const v=number('base')
  if(v)lastFlow=v
  el('base').value=v?0:lastFlow
  room()
}
for(const input of document.querySelectorAll('input[type=number],input[type=checkbox]')){
  if(input.closest('#measure'))continue
  input.onchange=()=>{
    if(input.type==='number')input.value=number(input.id)
    if(input.id==='duration'){el('minute').max=2*number('duration')+number('pauseTime');el('minute').value=number('duration')}
    room()
  }
}
el('resetClass').onclick=()=>{
  stop()
  for(const input of document.querySelectorAll('input')){
    if(input.type==='checkbox')input.checked=input.defaultChecked
    else if(input.type!=='range')input.value=input.defaultValue
  }
  windows=[true,true,false,false]
  teachers=[true,false]
  mode='closed'
  lastFlow=350
  el('students').value=25
  el('minute').max=100
  el('minute').value=45
  el('students').oninput()
}
document.querySelector('a[href="#about"]').onclick=()=>el('about').open=true
el('students').oninput()

el('measureLink').onclick=()=>el('measure').open=true
