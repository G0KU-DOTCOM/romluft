'use strict'
;(()=>{
 const host=document.createElement('div')
 document.body.append(host)
 const root=host.attachShadow({mode:'open'})
 root.innerHTML=`
<style>
*{box-sizing:border-box}dialog{width:min(1260px,98%);max-width:98%;height:96dvh;max-height:96dvh;padding:16px;border:none;border-radius:16px;background:#f3f6f8;color:#163147;font:14px/1.5 system-ui,sans-serif}dialog::backdrop{background:#102a40aa}
.row,.tools,.stats{display:flex;align-items:center;flex-wrap:wrap;gap:7px}.row,.stats{justify-content:space-between}
header{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}h1,h2,p{margin:0}h1{font-size:21px;letter-spacing:-.5px;margin-right:auto}h2{font-size:16px}
p,label,small,summary{font-size:13px;color:#486277}article,aside,details{min-width:0;padding:16px;background:white;border:1px solid #dae4eb;border-radius:14px}
main{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:14px;align-items:start}
button,input,select,.file{background:white;color:inherit;border:1px solid #cddce5;border-radius:8px;padding:8px 10px;font:inherit;min-width:0}
button,.file,summary,select{cursor:pointer;font-size:13px;font-weight:600}button:hover,.file:hover{border-color:#06877c}button:disabled{opacity:.45;cursor:default}button[aria-pressed=true]{background:#17374e;border-color:#17374e;color:white}
.primary{color:white;background:#04796f;border-color:#04796f}.tools{gap:5px;margin:10px 0}.tools button{flex:auto}
#stage{background:#112d41;border-radius:10px;padding:18px}canvas{display:block;width:100%;margin:auto;outline:3px solid #c8dbe4;cursor:crosshair;touch-action:none}
.scale{display:flex;align-items:center;justify-content:space-between;margin:10px 0;font-size:12px;border-top:9px solid;border-image:linear-gradient(90deg,#16496f,#169d9f,#f2d47a,#dd7646,#9b3453) 1}
input[type=range]{width:100%;accent-color:#00786e;padding:0;cursor:pointer}input[type=number],select{width:100%;margin-top:3px}
.stats{background:#edf6f6;border-radius:10px;padding:12px;margin:10px 0}.stats b{font-size:18px;display:block}
.fields{display:flex;gap:7px;margin:9px 0}.fields label{flex:1;min-width:0}hr{border:0;border-top:1px solid #dce5ea;margin:14px 0}
#msg,#advice{color:#096c64;font-weight:600;margin:7px 0}#msg.error{color:#a53628}
#comparison{border-left:3px solid #06776b;padding-left:10px;margin:10px 0}#probe{min-height:22px;color:#18394c}
details p{margin:8px 0;max-width:930px}details{margin:12px 0}summary{font-size:14px}
#trend{width:100%;display:block}table{border-collapse:collapse;width:100%;font-size:13px}th,td{border-bottom:1px solid #dce5ea;padding:5px;text-align:right}th:first-child,td:first-child{text-align:left}
@media(max-width:900px){main{grid-template-columns:1fr}article,aside,dialog{padding:10px}#stage{padding:12px}.tools button{padding:7px}.stats b{font-size:15px}}
</style>
<dialog aria-labelledby="title">
<header><h1 id="title">Lokalt CO₂-kart</h1><button id="save">Lagre plan</button><label class="file">Åpne plan<input id="load" hidden type="file" accept=".json"></label><button id="csv">Tidsserie (CSV)</button><button id="report">Last ned rapport</button><button id="close">Lukk ×</button></header>
<main><article>
<div class="row"><h2 id="people"></h2><button id="undo">↶ Angre</button></div>
<div id="tools" class="tools"></div>
<p id="hint"></p><p id="msg" role="status"></p>
<div id="stage"><canvas id="map" width="1080" height="720" aria-label="CO₂-kart med nummererte elevplasser"></canvas></div>
<div class="scale"><span>400 ppm</span><span>800</span><span>1 200</span><span>1 600</span><span>2 000+</span></div>
<p id="probe"></p>
<div class="row"><button id="play">▷ Spill av</button><b id="clock"></b><button id="highest">Vis høyeste tidssnitt</button></div>
<input type="range" id="time" min="0" max="100" value="45" aria-label="Minutt">
<div class="stats"><div><small>Snitt i planen</small><b id="mean">–</b></div><div><small>Valgt rute</small><b id="value">–</b></div><div><small>Høyest ved elev</small><b id="high">–</b></div></div>
<div class="row"><h2>Utvikling i ppm</h2><span><b style="color:#00786e">━ Plansnitt</b>　<b style="color:#a23b5a">━ Valgt rute</b></span></div>
<svg id="trend" viewBox="0 0 720 155" role="img" aria-label="Historikk for valgt rute og plansnitt"></svg>
<p>Grått felt viser pausen. Stiplet linje viser 1 000 ppm som sammenligningsnivå for rommet.</p>
</article><aside>
<h2>Ventilasjon og lufting</h2>
<label>Vinduer<select id="mode"><option value="closed">Lukket</option><option value="break">Åpne i friminuttet</option><option value="open">Åpne hele tiden</option></select></label>
<div class="fields"><label>Anlegg (m³/h)<input id="base" type="number" min="0" max="5000"></label><label>Per vindu (m³/h)<input id="windowFlow" type="number" min="0" max="2000"></label></div>
<p id="flow"></p>
<hr><h2>Sammenlign elevplasser</h2>
<p id="spread"></p><div id="comparison" hidden></div>
<div class="tools"><button id="pin">Husk resultat</button><button id="restore" disabled>Gå tilbake</button></div>
<p>Søket flytter første tilluft eller første avtrekk for å senke høyeste tidssnitt ved en elevplass.</p>
<div class="tools"><button class="primary" id="search">Test plasseringer</button><button id="apply" hidden>Bruk forslag</button></div>
<p id="advice" role="status"></p>
<hr><h2>Rom og timeplan</h2>
<div class="fields"><label>Bredde (m)<input id="width" type="number" min="2" max="30" step=".1"></label><label>Dybde (m)<input id="depth" type="number" min="2" max="30" step=".1"></label><label>Høyde (m)<input id="height" type="number" min="2" max="10" step=".1"></label></div>
<div class="fields"><label>Per time (min)<input id="length" type="number" min="5" max="120"></label><label>Friminutt (min)<input id="pause" type="number" min="0" max="60"></label></div>
<label><input type="checkbox" id="empty"> Alle går ut i friminuttet</label>
<div class="fields"><label>Start (ppm)<input id="initial" type="number" min="300" max="5000"></label><label>Ute (ppm)<input id="outside" type="number" min="300" max="1500"></label></div>
<div class="fields"><label>Elev (L CO₂/min)<input id="rate" type="number" min=".05" max="1" step=".01"></label><label>Blanding (m²/s)<input id="mix" type="number" min=".001" max=".05" step=".001"></label></div>
<p>Blanding er en antatt spredningskoeffisient. Prøv flere verdier. Lærerens utslipp er satt til 0,442 L/min.</p>
<div class="tools"><button id="fill">Sett inn 25 elever</button><button id="clear">Fjern personer</button></div>
<p>Forenklet modell uten målevalidering. Hver rute viser snittet fra gulv til tak. Kartet kan ikke avgjøre om en plass er trygg.</p>
</aside></main>
<details><summary>Alle elevplasser · sortert etter gjennomsnitt mens elevene er til stede</summary>
<table><thead><tr><th>Elev</th><th>Snitt (ppm)</th><th>Topp (ppm)</th><th>Vis</th></tr></thead><tbody id="list"></tbody></table></details>
<details><summary>Modell og begrensninger</summary>
<p>Elever har nummer. L er lærer, T er tilluft, A er avtrekk og V er vindu. Plassene nummereres på nytt når du fjerner elever. Ventilene fordeler luftmengden likt innen hver type.</p>
<p>Modellen beregner transport med luftstrøm og antatt blanding mellom tilstøtende ruter. Utslipp fordeles over plassen og direkte naboer. Vegger er tette i hele høyden. Et åpent vindu gir lokal utskifting med uteluft uten simulering av vindtrykk eller gjennomtrekk. Områder uten forbindelse til anlegget får ingen mekanisk ventilasjon.</p>
<p>Halvminuttssteg og 36 × 24 ruter gir usikkerhet ved små forskjeller og kortvarige topper. Kartet beskriver verken pustesonen, varme, reell kastelengde, trekk eller smitterisiko. 1 000 ppm er en veiledende referanse for skolemiljøet. <a href="https://www.helsedirektoratet.no/veiledere/helse-og-miljo-i-barnehager-skoler-skolefritidsordninger/miljo-og-helsekrav-til-virksomheter-5-14" target="_blank" rel="noopener">Helsedirektoratet</a></p>
<p>Kartet er en kopi. Lagre før du lukker. CSV viser konsentrasjonen på plassen også når eleven er ute. JSON-filen inneholder geometri og innstillinger uten bakgrunnsbilde. Rapporten inneholder kart med eventuell bakgrunn. Alt behandles i nettleseren.</p>
</details></dialog>`
 const q=id=>root.getElementById(id),dialog=root.querySelector('dialog'),map=q('map'),pen=map.getContext('2d')
 const keys=Spatial.kinds
 const title={inspect:'Undersøk',students:'Elev',staff:'Lærer',inlets:'Tilluft',outlets:'Avtrekk',windows:'Vindu',walls:'Vegg',erase:'Visk ut'}
 const fields=['width','depth','height','length','pause','rate','initial','outside','mix','base','windowFlow','empty','mode']
 const fmt=v=>Math.round(v).toLocaleString('nb-NO'),ppm=v=>fmt(v)+' ppm'
 let p,image,stack=[],pick,tool,moving,worker,job,data,proposal,saved,timer,painting
 const find=i=>keys.find(k=>p[k].includes(i))
 const tag=(k,i)=>k?title[k]+(k==='walls'?'':' '+(p[k].indexOf(i)+1)):'Ledig rute'
 const pause=t=>t>=p.length&&t<p.length+p.pause
 const copy=o=>JSON.parse(JSON.stringify(o))
 function message(str,error=false){q('msg').textContent=str;q('msg').className=error?'error':''}
 function remember(){stack.push({p:copy(p),image,pick});if(stack.length>40)stack.shift()}
 function stop(){clearInterval(timer);timer=null;q('play').textContent='▷ Spill av'}
 function kill(){worker?.terminate();worker=null;clearTimeout(job);q('search').textContent='Test plasseringer'}
 function enable(){
   for(const id of ['play','pin','report','time','csv'])q(id).disabled=!data
   q('search').disabled=!data||!p.base||!p.students.length||!!data.isolated
   q('highest').disabled=!data?.ranking.length
   q('undo').disabled=!stack.length
   q('restore').disabled=!saved
 }
 function work(search=false){
   kill()
   const task=worker=new Worker('spatial-worker.js')
   function fail(text){kill();message(text,true);enable()}
   task.onerror=()=>fail('Kunne ikke kjøre beregningen. Prøv å laste siden på nytt.')
   task.onmessage=({data:d})=>{
     if(task!==worker)return
     if(d.error)return fail(d.error)
     if(d.progress){q('advice').textContent='Tester '+d.progress.join(' av ')+' …';return}
     kill()
     if(d.suggestion){
       const {valid,choice,best}=d.suggestion,before=data.ranking[0].avg
       proposal=choice&&before-best>=1?choice:null
       q('advice').textContent=valid+' alternativer. '+(proposal?'Flytt '+title[choice.k].toLowerCase()+' 1 til den gule ringen. Høyeste tidssnitt går fra '+fmt(before)+' til '+ppm(best)+'.':'Ingen forbedring på minst 1 ppm funnet.')
       q('apply').hidden=!proposal
       draw()
       return
     }
     data=d.result
     message(data.isolated?data.isolated+' elevplasser er adskilt fra tilluften. Kontroller veggene.':!p.base?'Anlegget er av. Bare åpne vinduer gir uteluft.':p.mode!=='closed'&&!p.windows.length?'Legg inn vinduer på ytterkanten for å lufte.':'Velg en rute for å se CO₂ over tid.',!!data.isolated)
     enable();summary();draw()
   }
   task.postMessage({plan:p,search})
 }
 function refresh(){
   stop();kill();data=null;proposal=null;moving=null
   q('advice').textContent='';q('apply').hidden=true;q('comparison').hidden=true
   q('spread').textContent='';q('trend').replaceChildren();q('list').replaceChildren()
   for(const id of ['mean','high','value'])q(id).textContent='–'
   for(const k of fields)if(k==='empty')q(k).checked=p[k];else q(k).value=p[k]
   q('time').max=2*p.length+p.pause
   q('people').textContent=p.students.length+' elever · '+p.staff.length+' lærer'+(p.staff.length===1?'':'e')
   q('flow').textContent=p.inlets.length+' tilluft · '+p.outlets.length+' avtrekk · '+p.windows.length+' vinduer. '+fmt(p.width*p.height*p.depth*(864-p.walls.length)/864)+' m³ fritt volum.'
   map.style.aspectRatio=p.width+'/'+p.depth
   map.style.width=Math.min(100,135*p.width/p.depth)+'%'
   message('Beregner luftstrøm og CO₂ …')
   enable();draw()
   job=setTimeout(()=>work(),100)
 }
 function summary(){
   const seats=data.ranking
   q('spread').textContent=seats.length?'Tidssnitt ved elevplassene fra '+fmt(seats.at(-1).avg)+' til '+ppm(seats[0].avg)+'. Høyest ved '+tag('students',seats[0].i).toLowerCase()+'.':'Velg Elev og klikk i planen for å sammenligne plasser.'
   q('list').innerHTML=seats.map(({i,avg,peak})=>'<tr><td>'+tag('students',i)+'</td><td>'+fmt(avg)+'</td><td>'+fmt(peak)+'</td><td><button data-index="'+i+'">Vis</button></td></tr>').join('')
   q('comparison').hidden=!saved
   if(saved){
     const a=saved.data.ranking[0],b=seats[0]
     q('comparison').textContent='Husket → nå. Sluttsnitt i planen '+fmt(saved.data.mean.at(-1))+' → '+ppm(data.mean.at(-1))+'. '+(a&&b?'Høyeste tidssnitt ved elev '+fmt(a.avg)+' → '+ppm(b.avg)+'. ':'')+(saved.p.students.length!==seats.length?'Antall elever er endret.':'')
   }
 }
 const palette=[[22,73,111],[22,157,159],[242,212,122],[221,118,70],[155,52,83]]
 function color(v){
   const z=Math.min(4,Math.max(0,(v-400)/400)),k=Math.min(3,Math.floor(z))
   return 'rgb('+palette[k].map((a,i)=>Math.round(a+(z-k)*(palette[k+1][i]-a))).join(',')+')'
 }
 function draw(){
   const t=+q('time').value,f=data?.frames[t],absent=p.empty&&pause(t)
   const open=p.mode==='open'||(p.mode==='break'&&pause(t))
   const blocks=new Set(p.walls)
   pen.fillStyle='#183751';pen.fillRect(0,0,1080,720)
   if(f)for(let i=0;i<864;i++)if(!blocks.has(i)){
     pen.fillStyle=color(f[i]);pen.fillRect(i%36*30,Math.floor(i/36)*30,30,30)
   }
   if(image){pen.globalAlpha=.22;pen.drawImage(image,0,0,1080,720);pen.globalAlpha=1}
   for(let i=0;i<864;i++){
     const x=i%36*30,y=Math.floor(i/36)*30
     if(blocks.has(i)){pen.fillStyle='#dde7ef';pen.fillRect(x,y,30,30)}
     pen.strokeStyle='#f0ffff18';pen.lineWidth=1;pen.strokeRect(x,y,30,30)
   }
   pen.textAlign='center';pen.textBaseline='middle';pen.font='bold 18px system-ui'
   for(const k of keys.slice(0,-1))p[k].forEach((i,j)=>{
     const x=i%36*30+15,y=Math.floor(i/36)*30+15
     const person=k==='students'||k==='staff'
     pen.globalAlpha=person&&absent ? .38 : 1
     pen.fillStyle={students:'#132c45',staff:'#694021',windows:open?'#00736b':'#64778a',inlets:'#00615d',outlets:'#a3391b'}[k]
     pen.beginPath()
     if(person)pen.arc(x,y,14,0,7)
     else pen.rect(x-14,y-14,28,28)
     pen.lineWidth=2;pen.strokeStyle='white';pen.fill();pen.stroke()
     pen.fillStyle='white'
     pen.fillText({students:j+1,staff:'L',windows:'V',inlets:'T',outlets:'A'}[k],x,y+1)
     pen.globalAlpha=1
   })
   for(const i of [pick,proposal?.i])if(i!==undefined){
     pen.beginPath();pen.arc(i%36*30+15,Math.floor(i/36)*30+15,22,0,7)
     pen.strokeStyle='#102b44';pen.lineWidth=7;pen.stroke()
     pen.strokeStyle=i===proposal?.i?'#ffec30':'white';pen.lineWidth=4;pen.stroke()
   }
   q('clock').textContent=t+' min · '+(pause(t)?'friminutt':t<p.length?'første time':'andre time')+' · '+(open&&p.windows.length?'lufting':'uten lufting')
   q('probe').textContent=tag(find(pick),pick)+' · '+((pick%36+.5)*p.width/36).toFixed(2)+' m fra venstre, '+((Math.floor(pick/36)+.5)*p.depth/24).toFixed(2)+' m fra toppen.'
   if(!f)return
   q('mean').textContent=ppm(data.mean[t])
   q('value').textContent=blocks.has(pick)?'–':ppm(f[pick])
   q('high').textContent=p.students.length&&!absent?ppm(Math.max(...p.students.map(i=>f[i]))):'–'
   const local=blocks.has(pick)?[]:data.frames.map(frame=>frame[pick])
   const top=Math.ceil(Math.max(1200,...local,...data.mean)/500)*500,end=data.mean.length-1
   const X=i=>66+i*618/end,Y=v=>126-110*v/top
   const line=(arr,stroke)=>'<polyline fill="none" stroke="'+stroke+'" stroke-width="3" points="'+arr.map((v,i)=>X(i)+','+Y(v)).join(' ')+'"/>'
   q('trend').innerHTML='<rect x="'+X(p.length)+'" y="15" width="'+618*p.pause/end+'" height="111" fill="#e7edf2"/><path stroke="#8ca1ad" fill="none" d="M66 16V126H684"/><path stroke="#99643f" stroke-dasharray="5 4" d="M66 '+Y(1000)+'H684"/>'+line(data.mean,'#00786e')+line(local,'#a23b5a')+'<path stroke="#19334a" d="M'+X(t)+' 16V126"/><g font-size="14" fill="#456178"><text x="2" y="19">'+fmt(top)+'</text><text x="2" y="'+(Y(1000)+4)+'">1 000</text><text x="65" y="146">0</text><text x="646" y="146">'+end+' min</text></g>'
 }
 q('tools').innerHTML=Object.entries(title).map(([key,label])=>'<button data-k="'+key+'">'+label+'</button>').join('')
 function setTool(key){
   tool=key;moving=null
   for(const btn of q('tools').children)btn.setAttribute('aria-pressed',btn.dataset.k===key)
   q('hint').textContent=key==='inspect'?'Klikk på en markør og deretter en ledig rute for å flytte den. L = lærer, T = tilluft, A = avtrekk, V = vindu.':
     key==='windows'?'Klikk langs ytterkanten. Velg når vinduet skal være åpent.':
     key==='walls'||key==='erase'?'Dra for å tegne eller viske ut. Behold minst én tilluft og ett avtrekk.':'Klikk på ledige ruter for å legge til markører.'
 }
 function change(next,i=pick){
   try{Spatial.check(next)}catch(e){message(e.message,true);return}
   remember();p=next;pick=i;refresh()
 }
 function position(e){
   const r=map.getBoundingClientRect()
   return Math.max(0,Math.min(35,Math.floor((e.clientX-r.left)*36/r.width)))+
     36*Math.max(0,Math.min(23,Math.floor((e.clientY-r.top)*24/r.height)))
 }
 function stroke(i){
   const u=i%36,v=Math.floor(i/36)
   let x=painting.last%36,y=Math.floor(painting.last/36)
   while(true){
     const j=y*36+x,k=find(j)
     if(tool==='walls'&&!k)p.walls.push(j)
     if(tool==='erase'&&k&&(!['inlets','outlets'].includes(k)||p[k].length>1))p[k].splice(p[k].indexOf(j),1)
     if(x===u&&y===v)break
     if(Math.abs(x-u)>Math.abs(y-v))x+=Math.sign(u-x)
     else y+=Math.sign(v-y)
   }
   painting.last=i;draw()
 }
 map.onpointerdown=e=>{
   if(painting)return
   const i=position(e),kind=find(i)
   if(tool==='inspect'){
     if(moving&&!kind){
       const next=copy(p)
       next[moving.key][moving.index]=i
       change(next,i)
     }else{
       pick=i;moving=kind&&kind!=='walls'?{key:kind,index:p[kind].indexOf(i)}:null
       draw()
     }
   }else if(tool==='walls'||tool==='erase'){
     stop();kill();remember();painting={last:i,id:e.pointerId};data=null;enable()
     map.setPointerCapture(e.pointerId);stroke(i)
   }else if(!kind){
     const next=copy(p)
     next[tool].push(i)
     if(tool==='windows'&&next.mode==='closed')next.mode='open'
     change(next,i)
   }else message('Ruten er opptatt. Velg en ledig rute.',true)
 }
 map.onpointermove=e=>{if(painting?.id===e.pointerId)stroke(position(e))}
 map.onlostpointercapture=()=>{if(painting){painting=null;refresh()}}
 q('tools').onclick=e=>{if(e.target.dataset.k)setTool(e.target.dataset.k)}
 q('undo').onclick=()=>{if(stack.length){({p,image,pick}=stack.pop());refresh()}}
 for(const key of fields)q(key).onchange=()=>{
   const e=q(key)
   if(!e.checkValidity()||e.value===''){e.value=p[key];return}
   const value=key==='empty'?e.checked:key==='mode'?e.value:+e.value
   change({...p,[key]:value})
 }
 q('time').oninput=()=>{stop();draw()}
 q('play').onclick=()=>{
   if(timer)return stop()
   if(+q('time').value===+q('time').max)q('time').value=0
   q('play').textContent='Ⅱ Pause'
   timer=setInterval(()=>{
     q('time').value=+q('time').value+1
     draw()
     if(+q('time').value>=+q('time').max)stop()
   },170)
 }
 function inspect(i){setTool('inspect');pick=i;draw()}
 q('highest').onclick=()=>inspect(data.ranking[0].i)
 q('list').onclick=e=>{if(e.target.dataset.index){inspect(+e.target.dataset.index);q('stage').scrollIntoView({block:'center'})}}
 q('pin').onclick=()=>{saved={p:copy(p),image,pick,data,minute:+q('time').value,photo:map.toDataURL()};enable();summary()}
 q('restore').onclick=()=>{remember();p=copy(saved.p);pick=saved.pick;image=saved.image;refresh()}
 q('search').onclick=()=>{
   if(worker){kill();q('advice').textContent='Søket ble stoppet.';return}
   q('search').textContent='Stopp søk';proposal=null;q('apply').hidden=true;draw();work(true)
 }
 q('apply').onclick=()=>{
   const next=copy(p)
   next[proposal.k][0]=proposal.i
   const position=proposal.i
   proposal=null;draw();q('pin').click()
   change(next,position)
 }
 q('clear').onclick=()=>change({...p,students:[],staff:[]})
 q('fill').onclick=()=>{
   const students=[]
   for(let y=4;y<24;y+=4)for(let x=3;x<36;x+=4){
     const i=y*36+x
     if((!find(i)||find(i)==='students')&&students.length<25)students.push(i)
   }
   if(students.length<25)return message('For få ledige plasser i standardoppsettet. Plasser elever manuelt.',true)
   change({...p,students},students[0])
 }
 function download(name,content,type){
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([content],{type}))
   link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000)
 }
 q('save').onclick=()=>download('romluft-plan.json',JSON.stringify(p,null,2),'application/json')
 q('load').onchange=async e=>{
   const file=e.target.files[0];e.target.value=''
   if(!file)return
   try{
     if(file.size>100000)throw Error()
     const parsed=JSON.parse(await file.text())
     const next=Object.fromEntries([...fields,...keys].map(k=>[k,parsed[k]]))
     Spatial.check(next)
     remember();p=next;image=null;pick=p.students[0]??p.inlets[0];refresh()
   }catch{message('Ugyldig plan. Velg en JSON-fil fra Romluft.',true)}
 }
 function description(z){
   return z.students.length+' elever, '+z.staff.length+' lærere · '+[z.width,z.depth,z.height].join(' × ')+' m · '+z.base+' m³/h · '+z.inlets.length+' tilluft og '+z.outlets.length+' avtrekk. '+z.windows.length+' vinduer, '+({open:'åpne',closed:'lukket',break:'åpne i pausen'})[z.mode]+', '+z.windowFlow+' m³/h per åpent vindu. To timer à '+z.length+' min med '+z.pause+' min pause. '+(z.empty?'Alle går ut.':'Alle blir sittende.')+' Start '+z.initial+' ppm, ute '+z.outside+' ppm. Elev '+z.rate+' L/min, lærer 0,442 L/min. Blanding '+z.mix+' m²/s.'
 }
 q('csv').onclick=()=>{
   const rows=[['Minutt','Personer','Åpne vinduer','Snitt ppm',...p.students.map((i,j)=>'Elev '+(j+1)+' ppm')]]
   data.frames.forEach((f,t)=>{
     const occupied=!(pause(t)&&p.empty)
     const open=p.mode==='open'||(p.mode==='break'&&pause(t))
     rows.push([t,occupied?p.students.length+p.staff.length:0,open?p.windows.length:0,
       Math.round(data.mean[t]),...p.students.map(i=>Math.round(f[i]))])
   })
   download('romluft-tidsserie.csv','\uFEFF'+rows.map(r=>r.join(';')).join('\r\n'),'text/csv;charset=utf-8')
 }
 q('report').onclick=()=>{
   stop()
   const page='<!doctype html><html lang="nb"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Romluft · CO₂-rapport</title><style>body{max-width:780px;margin:auto;padding:2%;font:15px/1.5 system-ui;color:#18364b}img,svg,table{width:100%}img{max-height:45vh;object-fit:contain}td,th{padding:6px;text-align:right;border-bottom:1px solid #cfdae4}tr{break-inside:avoid}h2{break-after:avoid}</style><h1>Romluft · CO₂ i planen</h1><p>'+description(p)+'</p><h2>'+q('clock').textContent+' · '+q('mean').textContent+' i snitt</h2><img alt="Kart" style="aspect-ratio:'+p.width+'/'+p.depth+'" src="'+map.toDataURL()+'"><p>Blått 400, turkis 800, gult 1 200, oransje 1 600, rødt fra 2 000 ppm. L er lærer, T tilluft, A avtrekk og V vindu.</p><p>'+q('probe').textContent+' · '+q('value').textContent+'</p>'+q('trend').outerHTML+'<p>Turkis viser snittet i planen, rød kurve viser valgt rute. Vannrett stiplet linje ved 1 000 ppm. Tid i minutter.</p><p>'+q('spread').textContent+'</p>'+(saved?'<h2>Husket oppsett</h2><p>'+description(saved.p)+'</p><p>Kart ved '+saved.minute+' min.</p><img alt="Husket oppsett" style="aspect-ratio:'+saved.p.width+'/'+saved.p.depth+'" src="'+saved.photo+'"><p>'+q('comparison').textContent+'</p>':'')+'<p>Forenklet modell uten målevalidering. Høydeutjevnede verdier. Ikke bruk resultatet som grunnlag for dimensjonering eller helsevurderinger.</p><h2>Elevplasser i bruk</h2><table><tr><th>Elev</th><th>Tidssnitt (ppm)</th><th>Topp (ppm)</th></tr>'+data.ranking.map(r=>'<tr><td>'+tag('students',r.i)+'</td><td>'+fmt(r.avg)+'</td><td>'+fmt(r.peak)+'</td></tr>').join('')+'</table></html>'
   download('romluft-rapport.html',page,'text/html;charset=utf-8')
 }
 const launch=document.getElementById('localMap')
 launch.onclick=()=>{
   const classroom=!!document.getElementById('students')
   if(classroom){
     if(el('play').textContent.includes('Pause'))el('play').click()
     p={width:number('cw'),depth:number('cd'),height:number('ch'),base:s.base,rate:s.rate,
       initial:s.initial,outside:s.outside,length:s.length,pause:s.pause,empty:s.empty,windowFlow:number('windowFlow'),
       mix:.01,mode,students:seats.flatMap((on,i)=>on?[36*(6+Math.floor(i/8)*4)+4+i%8*4]:[]),
       staff:teachers.flatMap((on,i)=>on?[36*2+12+i*12]:[]),windows:el('has').checked?windows.flatMap((on,i)=>on?[4+9*i]:[]):[],
       inlets:[110],outlets:[753],walls:[]}
     image=null
   }else{
     p={width:W,depth:D,height:H,base:+document.getElementById('q').value,walls:Array.from(walls),inlets:[a],outlets:[b],
       students:[],staff:[],windows:[],length:45,pause:10,empty:true,initial:500,outside:420,rate:.25,windowFlow:300,mix:.01,mode:'closed'}
     image=bg
   }
   Spatial.check(p)
   pick=p.students[0]??p.inlets[0];stack=[];saved=null;painting=null
   q('time').max=2*p.length+p.pause
   q('time').value=classroom?+el('minute').value:p.length
   setTool('inspect');dialog.showModal();dialog.scrollTop=0;refresh()
 }
 q('close').onclick=()=>dialog.close()
 dialog.onclose=()=>{stop();kill();stack=[];data=null;saved=null;image=null}
})()
