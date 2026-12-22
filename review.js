'use strict'
;(()=>{
  const modal=$('review'), preview=$('preview'), ctx=preview.getContext('2d')
  const source=document.createElement('canvas')
  source.width=1080
  source.height=720
  const ink=source.getContext('2d',{willReadFrequently:true})
  let gray,draft,steps,erase,original,stroke
  function demo(){
    const sheet=document.createElement('canvas')
    sheet.width=1080;sheet.height=720
    const pen=sheet.getContext('2d')
    pen.fillStyle='#faf8f2';pen.fillRect(0,0,1080,720)
    pen.fillStyle='#243546'
    for(const box of [[0,0,1080,12],[0,708,1080,12],[0,0,12,720],[1068,0,12,720],
      [548,0,14,420],[548,540,14,180],[555,308,195,14],[870,308,210,14]])pen.fillRect(...box)
    pen.strokeStyle='#8696a0';pen.lineWidth=2
    pen.beginPath();pen.arc(548,420,120,Math.PI/2,Math.PI);pen.lineTo(548,420);pen.stroke()
    pen.beginPath();pen.arc(750,308,120,-Math.PI/2,0);pen.moveTo(750,188);pen.lineTo(750,308);pen.stroke()
    pen.font='24px system-ui';pen.fillStyle='#536373'
    pen.fillText('Stue',110,150);pen.fillText('Soverom',640,95);pen.fillText('Gang',670,440)
    pen.strokeRect(80,240,150,300);pen.strokeRect(880,60,155,200)
    return sheet
  }
  let frameImage,rgba,box,area=false
  function raster(rect){
    const [x,y,right,bottom]=rect
    const sx=frameImage.width/1080,sy=frameImage.height/720
    ink.fillStyle='white';ink.fillRect(0,0,1080,720)
    ink.imageSmoothingEnabled=false
    ink.drawImage(frameImage,x*sx,y*sy,(right-x)*sx,(bottom-y)*sy,0,0,1080,720)
    gray=PlanReader.sample(rgba,frameImage.width,frameImage.height,rect)
  }
  const full=[0,0,1080,720]
  function start(img){
    frameImage=document.createElement('canvas')
    const scale=Math.min(1,3200/Math.max(img.width,img.height))
    frameImage.width=Math.max(1,Math.round(img.width*scale))
    frameImage.height=Math.max(1,Math.round(img.height*scale))
    const context=frameImage.getContext('2d')
    context.fillStyle='white'
    context.fillRect(0,0,frameImage.width,frameImage.height)
    context.drawImage(img,0,0,frameImage.width,frameImage.height)
    rgba=context.getImageData(0,0,frameImage.width,frameImage.height).data
    raster(full)
    box=PlanReader.bounds(gray)
    $('trim').checked=box.some((v,i)=>v!==full[i])
    $('trim').disabled=!$('trim').checked
    if($('trim').checked)raster(box)
    $('contrast').value=155
    $('thickness').value=4
    setMode(false)
    analyze()
    modal.showModal()
    modal.scrollTop=0
  }
  function analyze(){
    draft=PlanReader.detect(gray,+$('contrast').value,+$('thickness').value)
    original=false
    steps=[]
    render()
  }
  function render(){
    const {groups,openings,connected}=PlanReader.analyze(draft)
    $('counts').textContent=groups.length+(groups.length===1?' mulig sone':' mulige soner')+' · '+openings.length+(openings.length===1?' mulig åpning':' mulige åpninger')
    $('feedback').textContent=!draft.size?'Ingen innervegger funnet. Juster filtrene eller tegn veggene selv.':
      !connected?'Adskilte områder. Kontroller om det mangler åpninger mellom rommene.':''
    $('accept').disabled=draft.size>N*.85
    if($('accept').disabled)$('feedback').textContent='For lite ledig areal. Fjern feilmarkeringer før import.'
    $('backStep').disabled=!steps.length
    $('original').textContent=original?'Vis analyse':'Vis original'
    ctx.drawImage(source,0,0)
    if(original)return
    function fill(i,color){
      const [x,y]=center(i)
      ctx.fillStyle=color;ctx.fillRect(x-15,y-15,30,30)
    }
    groups.forEach((cells,k)=>{
      let sx=0,sy=0
      for(const i of cells){
        fill(i,['#2bbfa52b','#6685f432','#edbc532b','#bf75e632'][k%4])
        sx+=i%w;sy+=Math.floor(i/w)
      }
      const dist=i=>Math.hypot(i%w-sx/cells.length,Math.floor(i/w)-sy/cells.length)
      const [x,y]=center(cells.reduce((best,i)=>dist(i)<dist(best)?i:best))
      ctx.fillStyle='#132f48';ctx.beginPath();ctx.arc(x,y,21,0,7);ctx.fill()
      ctx.fillStyle='white';ctx.font='bold 24px system-ui';ctx.textAlign='center';ctx.fillText(k+1,x,y+8)
    })
    for(const i of draft)fill(i,'#008779da')
    for(const gap of openings)for(const i of gap)fill(i,'#ffad28c9')
  }
  function setMode(remove,block=false){
    area=block
    $('block').setAttribute('aria-pressed',block)
    erase=remove
    $('pen').setAttribute('aria-pressed',!erase&&!area)
    $('rubber').setAttribute('aria-pressed',erase)
  }
  function editAt(e){
    const rect=preview.getBoundingClientRect()
    const u=Math.max(0,Math.min(35,Math.floor((e.clientX-rect.left)*w/rect.width)))
    const v=Math.max(0,Math.min(23,Math.floor((e.clientY-rect.top)*h/rect.height)))
    let [x,y]=stroke.point||[u,v]
    if(area){
      stroke.point=[x,y]
      draft=new Set(steps[steps.length-1])
      for(let j=Math.min(y,v);j<=Math.max(y,v);j++){
        for(let i=Math.min(x,u);i<=Math.max(x,u);i++)draft.add(j*w+i)
      }
      render()
      return
    }
    while(true){
      if(erase)draft.delete(y*w+x)
      else draft.add(y*w+x)
      if(x===u&&y===v)break
      if(Math.abs(x-u)>Math.abs(y-v))x+=Math.sign(u-x)
      else y+=Math.sign(v-y)
    }
    stroke.point=[u,v]
    render()
  }
  preview.onpointerdown=e=>{
    if(stroke)return
    original=false
    preview.setPointerCapture(e.pointerId)
    stroke={id:e.pointerId}
    steps.push(new Set(draft))
    if(steps.length>50)steps.shift()
    editAt(e)
  }
  preview.onpointermove=e=>{if(stroke?.id===e.pointerId)editAt(e)}
  preview.onlostpointercapture=()=>{stroke=null}
  $('trim').onchange=()=>{raster($('trim').checked?box:full);analyze()}
  $('block').onclick=()=>setMode(false,true)
  $('pen').onclick=()=>setMode(false)
  $('rubber').onclick=()=>setMode(true)
  $('original').onclick=()=>{original=!original;render()}
  $('backStep').onclick=()=>{draft=steps.pop();original=false;render()}
  $('retry').onclick=$('contrast').oninput=$('thickness').onchange=analyze
  modal.onclose=()=>{rgba=null;frameImage=null;stroke=null}
  $('cancel').onclick=()=>modal.close()
  $('accept').onclick=()=>{
    const free=Array.from({length:N},(_,i)=>i).filter(i=>!draft.has(i))
    const nearest=(target,list)=>list.reduce((p,i)=>distance(i,target)<distance(p,target)?i:p)
    a=nearest(a,free)
    b=nearest(b,free.filter(i=>distance(i,a)>=3))
    walls=new Set(draft)
    bg=document.createElement('canvas')
    bg.width=1080;bg.height=720
    bg.getContext('2d').drawImage(source,0,0)
    $('remove').hidden=false
    $('plan').selectedIndex=3
    historyStack=[]
    $('undo').disabled=true
    tool(0)
    modal.close()
    refresh()
    $('notice').textContent='Kontroller bredde, dybde, høyde og ventilplasseringer. '+$('notice').textContent
  }
  $('demo').onclick=()=>start(demo())
  $('uploadBtn').onclick=()=>$('upload').click()
  $('upload').onchange=async e=>{
    const file=e.target.files[0]
    if(!file)return
    e.target.value=''
    if(file.size>25000000){$('notice').textContent='Velg et bilde under 25 MB.';return}
    try{
      if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error()
      const img=await createImageBitmap(file)
      try{if(!modal.open)start(img)}finally{img.close()}
    }catch{$('notice').textContent='Bildet kunne ikke leses. Prøv PNG eller JPG.'}
  }
})()
