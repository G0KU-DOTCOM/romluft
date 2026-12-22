'use strict'
;(()=>{
  const form=el('measure')
  const input=id=>el(id).valueAsNumber
  const calculate=()=>estimateExchange({
    volume:s.volume,outdoor:input('ambient'),count:input('winNumber'),
    closed:['c0','c1','ct'].map(input),open:['o0','o1','ot'].map(input)
  })
  function show(){
    el('applyDecay').disabled=true
    el('decayStatus').textContent=''
    el('space').textContent='Aktivt volum '+fmt(s.volume)+' m³. Bruk samme rom og samme drift på anlegget i begge forsøk.'
    if(!Array.from(form.querySelectorAll('input')).every(e=>e.value!==''&&e.checkValidity())){
      el('decayText').textContent='Fyll ut begge intervallene for å beregne luftskiftet.'
      return
    }
    try{
      const r=calculate()
      const ok=r.base<=5000&&r.extra<=2000
      const fixed=v=>v.toLocaleString('nb-NO',{maximumFractionDigits:2})
      el('decayText').textContent='Lukket '+fixed(r.a)+' luftskifter/time. Åpent '+fixed(r.b)+' luftskifter/time. Grunnluft '+fmt(r.base)+' m³/h og omtrent '+fmt(r.extra)+' m³/h ekstra per vindu.'+(ok?'':' Verdiene er utenfor simulatorens område.')
      el('applyDecay').disabled=!ok
    }catch(e){el('decayText').textContent=e.message}
  }
  form.oninput=show
  el('useDemo').onclick=()=>{
    const values={c0:1400,c1:780,ct:30,o0:1400,o1:640,ot:15,ambient:420,winNumber:2}
    for(const [k,v] of Object.entries(values))el(k).value=v
    show()
    el('decayStatus').textContent='Du ser konstruerte eksempeltall. Erstatt dem med egne målinger.'
  }
  el('applyDecay').onclick=()=>{
    show()
    if(el('applyDecay').disabled)return
    const r=calculate()
    el('base').value=Math.round(r.base)
    el('windowFlow').value=Math.round(r.extra)
    el('outside').value=input('ambient')
    el('has').checked=true
    if(total(windows)!==input('winNumber'))windows=windows.map((_,i)=>i<input('winNumber'))
    mode='open'
    room()
    el('decayStatus').textContent='Anslaget er lagt inn. Kontroller vindusvalget før du åpner kartet.'
  }
  for(const k of ['cw','cd','ch'])el(k).addEventListener('change',show)
  el('resetClass').addEventListener('click',show)
  show()
})()
