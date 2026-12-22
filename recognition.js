// Input is a raster fitted to 36 × 24 cells of 30 pixels each.
const PlanReader=(()=>{
  const cols=36,rows=24,n=cols*rows
  function sample(data,width,height,[left,top,right,bottom]){
    const gray=new Uint8Array(1080*720)
    for(let y=0;y<720;y++){
      const row=Math.floor(height*(top+(y+.5)*(bottom-top)/720)/720)
      for(let x=0;x<1080;x++){
        const col=Math.floor(width*(left+(x+.5)*(right-left)/1080)/1080)
        const j=4*(row*width+col)
        gray[y*1080+x]=(data[j]*3+data[j+1]*6+data[j+2])/10
      }
    }
    return gray
  }
  // Estimate the bounding rectangle from dense bands, ignoring isolated ink.
  function bounds(gray){
    function edges(width,height,vertical){
      let first=width,last=0,start=0
      for(let x=0;x<=width;x++){
        let ink=0
        if(x<width)for(let y=0;y<height;y++){
          if(gray[vertical?y*1080+x:x*1080+y]<115)ink++
        }
        if(ink>height*.14)continue
        if(x-start>=5){
          first=Math.min(first,start)
          last=x
        }
        start=x+1
      }
      return last-first>width*.32?[first,last]:[0,width]
    }
    const [x,r]=edges(1080,720,true),[y,b]=edges(720,1080,false)
    return (r-x===1080||b-y===720)?[0,0,1080,720]:[x,y,r,b]
  }
  function detect(gray,threshold=155,minThickness=4){
    const walls=new Set()
    // Find sustained ink runs, then collapse parallel scan lines into one centreline.
    for(const vertical of [false,true]){
      const length=vertical?rows:cols, across=vertical?cols:rows
      const stripes=Array.from({length:length},()=>new Uint8Array(across*30))
      for(let y=0;y<across*30;y++){
        let start=0
        for(let x=0;x<=length*30;x++){
          if(x<length*30 && gray[vertical?x*1080+y:y*1080+x]<threshold)continue
          if(x-start>=45){
            for(let j=Math.floor((start+15)/30);j<Math.floor((x+15)/30);j++)stripes[j][y]=1
          }
          start=x+1
        }
      }
      stripes.forEach((line,j)=>{
        let start=0
        for(let k=0;k<=line.length;k++){
          if(line[k])continue
          if(k-start>=minThickness && k-start<=80){
            const c=Math.floor((start+k-1)/60)
            // The model already seals the outer perimeter.
            if(c>0 && c<across-1)walls.add(vertical?j*cols+c:c*cols+j)
          }
          start=k+1
        }
      })
    }
    // Reconnect a short break at a T when the raster contains solid ink.
    const original=new Set(walls)
    for(const i of original)for(const step of [1,-1,cols,-cols]){
      const horizontal=Math.abs(step)===1
      const x=i%cols,y=Math.floor(i/cols)
      if(horizontal?(x<1||x>=cols-1):(y<1||y>=rows-1))continue
      if(!original.has(i-step)||original.has(i+step))continue
      for(let k=1;k<=3;k++){
        const xx=x+(horizontal?k*step:0),yy=y+(horizontal?0:k*step/cols)
        if(xx<0||xx>=cols||yy<0||yy>=rows)break
        const pos=yy*cols+xx
        if(original.has(pos))break
        let dark=0
        for(let v=0;v<30;v++)for(let u=0;u<30;u++){
          if(gray[(yy*30+v)*1080+xx*30+u]<threshold)dark++
        }
        if(dark<340)break
        walls.add(pos)
      }
    }
    // Snap the end of a thick wall to an adjacent parallel continuation.
    for(const i of [...walls]){
      if(i%cols<1||i%cols>=cols-1)continue
      for(const step of [cols,-cols]){
        if(!walls.has(i-step)||walls.has(i+step))continue
        for(const shift of [-1,1]){
          if(walls.has(i+shift+step)&&walls.has(i+shift+step*2))walls.add(i+shift)
        }
      }
    }
    return walls
  }
  function regions(walls){
    const labels=new Int16Array(n)
    const groups=[]
    for(let i=0;i<n;i++){
      if(labels[i]||walls.has(i))continue
      const queue=[i],id=groups.push(queue)
      labels[i]=id
      for(const p of queue){
        for(const q of [p-cols,p+cols,p%cols?p-1:-1,(p+1)%cols?p+1:-1]){
          if(q>=0&&q<n&&!labels[q]&&!walls.has(q)){
            labels[q]=id
            queue.push(q)
          }
        }
      }
    }
    return {labels,groups}
  }
  function analyze(walls){
    const closed=new Set(walls),openings=[]
    // Only bridge short gaps with wall support on BOTH sides.
    for(const step of [1,cols]){
      for(const i of walls){
        const end=step===1?cols-1-i%cols:rows-1-Math.floor(i/cols)
        const size=step===1?cols:rows
        const cross=step===1?cols:1
        const junction=p=>p>=cross && p+cross<n && (cross!==1 || (p%cols>0&&p%cols<cols-1)) &&
          walls.has(p-cross) && walls.has(p+cross)
        const left=end<size-1 && walls.has(i-step)
        const corner=step===cols && i%cols>0 && i%cols<cols-1 && end<size-1 && [1,-1].some(d=>walls.has(i+d-step)&&walls.has(i-d)&&walls.has(i+d-2*step))
        if(end<2||(!left&&!junction(i)&&!corner)||walls.has(i+step))continue
        const gap=[]
        for(let k=1;k<=Math.min(7,end);k++){
          const p=i+k*step
          if(walls.has(p)){
            const right=k<end && walls.has(p+step)
            const aligned=(q,offset)=>walls.has(q+offset*2)||(!walls.has(q+cross)&&!walls.has(q-cross))
            const supported=(left&&right)||(k>=3&&k<=5&&((left&&junction(p)&&aligned(i,-step))||(right&&(junction(i)||corner)&&aligned(p,step))))
            if(supported && !gap.some(j=>walls.has(j-cross)||walls.has(j+cross))){
              gap.forEach(j=>closed.add(j))
              openings.push(gap)
            }
            break
          }
          gap.push(p)
        }
      }
    }
    const {groups,labels}=regions(closed)
    return {openings,groups,labels,connected:regions(walls).groups.length===1}
  }
  return {detect,analyze,bounds,sample}
})()
if(typeof module!=='undefined')module.exports=PlanReader
