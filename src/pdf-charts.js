// Shared plots for both PDF formats. Daily entries use calendar days, scores use response order.
function pdfTicks(n,limit){
 const count=Math.min(n,limit)
 return count===1?[0]:Array.from({length:count},(_,i)=>Math.round(i*(n-1)/(count-1)))
}
function pdfDiaryInfo(g){
 const {stats:s,trend:t,kind}=g
 const vals=t.a.filter(v=>v!=null)
 if(!vals.length)return {head:'',value:s.absent?.length?get(g.id).absence[lang]:L('回答なし','No answers')}
 if(g.id==='SL01')return {head:s.head,value:s.value}
 if(t.clock)return {head:'',value:clockLabel(Math.min(...vals))+' – '+clockLabel(Math.max(...vals))}
 if(t.lanes)return {head:'',value:kind==='text'?L('記入日','Entry days'):L('選択した日','Selection days')}
 if(s.bin)return {head:'',value:L('はい '+s.value+'　いいえ '+(vals.length-vals.filter(Boolean).length)+'日','Yes '+vals.filter(Boolean).length+'   No '+(vals.length-vals.filter(Boolean).length))}
 if(kind==='ordinal')return {head:L('最小 – 最大','Min – max'),value:s.value}
 if(inputSpec(get(g.id)).unit?.code==='hour'){
  const minutes=Math.round(mean(vals)*60),hours=Math.floor(minutes/60)
  return {head:s.head,value:hours+L('時間',' h')+(minutes%60?L('',' ')+minutes%60+L('分',' min'):'')}
 }
 return {head:s.head,value:s.value}
}
// Keep each mean on its own line, in the same order as the two panels.
function pdfStatLines(g,value,wrap,width,size){
 const bands=g.stats.sleepBands
 const lines=bands?.length===2?[L('就寝〜起床 ','In bed ')+bands[0].average,L('手入力 ','Manual ')+bands[1].average]:[value]
 return lines.flatMap(line=>wrap(line,width,size,true))
}
// The clock panel shares its date columns with the duration plot above it.
// Reserve the same height in the page planner and in both PDF renderers.
function pdfSleepHeight(g){return g.sleepClock?154:0}
function pdfSleepPlot(g,{c,text,rect},labelX,left,right,top,bottom){
 const {spans,lo,hi,step}=g.sleepClock,ds=g.stats.ds
 const dx=(right-left)/ds.length,x=i=>left+(i+.5)*dx
 const y=v=>top+(v-lo)/(hi-lo)*(bottom-top)
 const {ink,muted}=pdfColors,bed='#515faf',wake='#a95813'
 const circle=(cx,cy,r)=>{
  c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.fillStyle=bed;c.fill()
 }
 const square=(cx,cy,r)=>rect(cx-r,cy-r,2*r,2*r,wake)
 const mid=(top+bottom)/2
 text(L('就寝・起床時刻','Bedtime and wake time'),labelX,mid-32,16,ink,true)
 text(L('起床日ごと','By wake date'),labelX,mid-11,13,muted)
 circle(labelX+6,mid+10,5)
 text(L('就寝','Bedtime'),labelX+21,mid+15,14,bed,true)
 square(labelX+6,mid+33,4.5)
 text(L('起床','Wake time'),labelX+21,mid+38,14,wake,true)
 spans.forEach((p,i)=>{
  if(!p)rect(left+i*dx,top-5,dx+.1,bottom-top+10,'#e6ebec')
 })
 for(const i of pdfTicks(ds.length,Math.min(8,Math.floor((right-left)/55)))){
  rect(x(i),top-5,1,bottom-top+10,'#d3dedc')
  text(ds[i].slice(5).replace('-','/'),x(i),bottom+22,12.5,muted,false,'center')
 }
 for(let v=lo;v<=hi;v+=step){
  const label=(v<0?L('前日 ','Prev. '):'')+clockLabel(v)
  rect(left,y(v),right-left,1,v===0?'#94a5bf':'#cfddda')
  text(label,left-9,y(v)+4.5,13,muted,v===0,'right')
 }
 const w=Math.min(14,dx*.54),r=Math.min(4.5,dx*.4)
 spans.forEach((p,i)=>{
  if(!p)return
  const a=y(p.start),b=y(p.end),cx=x(i)
  rect(cx-w/2,a,w,b-a,'#bfd0e7')
  circle(cx,a,r)
  square(cx,b,r*.91)
 })
}
function pdfDiaryPlot(g,{c,text,rect,wrap},left,right,top,bottom){
 const {trend:t,stats:s,kind}=g,{green,muted}=pdfColors
 // Both methods use the same day positions and hour scale. Only one panel owns each observation.
 if(t.sleepBands?.length===2){
  const middle=(top+bottom)/2
  t.sleepBands.forEach((band,i)=>{
   const start=i?middle+23:top
   text(band.label,left-64,start+2,13,green,true)
   const trend={...t,a:band.a,sleepBands:null}
   pdfDiaryPlot({...g,trend},{c,text,rect,wrap},left,right,start+22,i?bottom:middle-25)
  })
  return
 }
 const a=t.a,n=a.length,step=(right-left)/n,x=i=>left+(i+.5)*step
 const axis=(label,y)=>{
  const chunks=wrap(label,106,13)
  text(chunks.length>1?chunks[0].slice(0,-1)+'…':label,left-9,y+4.5,13,muted,false,'right')
 }
 const dot=(i,y,r,color=green)=>{
  c.beginPath();c.arc(x(i),y,r,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 if(!s.n||!a.some(v=>v!=null)){
  rect(left,top,right-left,bottom-top,'#e6ebec')
  text(s.absent?.length?L('グラフに示す値なし','No values to plot'):'—',(left+right)/2,(top+bottom)/2,16,muted,false,'center');return
 }
 const ticks=pdfTicks(n,Math.min(8,Math.floor((right-left)/55)))
 // Grey bands mark unanswered days. Explicit zeros are drawn on the baseline.
 a.forEach((v,i)=>{if(v==null)rect(left+i*step,top-5,step+.1,bottom-top+10,'#e6ebec')})
 ticks.forEach(i=>{
  rect(x(i),top-5,1,bottom-top+10,'#d3dedc')
  text(s.ds[i].slice(5).replace('-','/'),x(i),bottom+22,12.5,muted,false,'center')
 })
 if(t.lanes||s.bin){
  const lanes=s.bin?[{label:L('はい','Yes'),hits:a.map(v=>v===1)},{label:L('いいえ','No'),hits:a.map(v=>v===0)}]:t.lanes
  const gap=Math.min(30,(bottom-top)/Math.max(1,lanes.length-1))
  lanes.forEach((lane,k)=>{
   const y=(top+bottom)/2+(k-(lanes.length-1)/2)*gap
   rect(left,y,right-left,1,'#d2dfdc')
   axis(lane.label,y)
   const w=Math.min(13,step*.78),h=Math.min(13,gap*.7)
   lane.hits.forEach((hit,i)=>{
    if(hit)rect(x(i)-w/2,y-h/2,w,h,s.bin&&k?'#516478':green)
   })
  })
  return
 }
 let lo=t.lo,hi=t.hi
 const ordinal=kind==='ordinal'
 if(t.clock){
  const stride=[15,30,60,120,180,240,360].find(v=>Math.ceil(hi/v)-Math.floor(lo/v)<=4)||360
  if((Math.ceil(hi/stride)-Math.floor(lo/stride))*stride<1440){
   lo=Math.floor(lo/stride)*stride;hi=Math.ceil(hi/stride)*stride
  }
 }
 const vy=v=>bottom-(v-lo)/(hi-lo)*(bottom-top)
 const divisions=ordinal?hi-lo:t.clock?([360,240,180,120,60,30,15].filter(v=>(hi-lo)%v===0&&(hi-lo)/v<=4&&(hi-lo)/v>=2).map(v=>(hi-lo)/v).at(-1)||2):
  [4,3,2].find(d=>(hi-lo)%d===0)||((hi-lo)>1?2:1)
 const space=(bottom-top)/divisions
 for(let k=0;k<=divisions;k++){
  const v=lo+k*(hi-lo)/divisions,y=vy(v)
  rect(left,y,right-left,1,g.id==='MO15'&&v===0?'#729e95':'#cfddda')
  if(space<16&&k!==0&&k!==divisions&&k!==divisions/2)continue
  let label=t.clock?clockLabel(v):number(v)
  if(ordinal){
   const option=get(g.id).options.find(o=>Number(o.code)===v)?.[lang]
   if(g.id==='MO15')label=signedMood(v)
   const short=g.id==='MO15'?({'-3':L('落ち込み','Low'),0:L('いつもどおり','Usual'),3:L('高ぶり','High')})[v]:option
   const full=short?short+'  '+label:label
   if(wrap(full,103,13).length===1)label=full
  }
  if(t.bars&&inputSpec(get(g.id)).unit?.code==='hour')label+=L('時間',' h')
  if(wrap(label,106,13).length>1)label=v.toExponential(1)
  axis(label,y)
 }
 const w=Math.min(21,step*.74)
 a.forEach((v,i)=>{
  if(v==null)return
  const y=vy(v)
  if(n<=7&&(t.bars||t.clock)){
   const label=t.clock?clockLabel(v):number(v)
   if(wrap(label,step-5,12,true).length===1)text(label,x(i),y-7,12,t.clock?'#2b6084':green,true,'center')
  }
  if(t.bars){
   if(v===0)dot(i,bottom,Math.min(3.3,step*.44))
   else rect(x(i)-w/2,y,w,Math.max(1,bottom-y),green)
  }else dot(i,y,Math.min(t.clock?4.3:3.9,step*(t.clock ? .57 : .47)),t.clock?'#2b6084':green)
 })
}
function pdfScorePlot(p,dates,{c,text,rect},left,right,top,bottom,color,{showDates=true,clock=false,background='white'}={}){
 const n=dates.length,step=(right-left)/Math.max(1,n-1)
 const x=i=>n===1?(left+right)/2:left+step*i
 const y=v=>bottom-v/p.max*(bottom-top)
 const ticks=pdfTicks(n,Math.min(8,1+Math.floor((right-left)/(clock?53:48))))
 const axisColor='#4a606b'
 if(n===1){
  const mid=(top+bottom)/2
  rect(left,mid-5,right-left,10,'#dde4ec')
  rect(left,mid-5,(right-left)*p.values[0]/p.max,10,color)
  text('0',left,mid+21,12,axisColor,false,'center')
  text(p.max,right,mid+21,12,axisColor,false,'center')
  const when=scoreAxisDate(dates[0])+(clock?' '+dates[0].clock.slice(0,5):'')
  text(when+'    '+plotNumber(dates[0],p.values[0])+L(' 点',' pts'),x(0),mid-13,13,color,true,'center')
  return
 }
 for(const v of [0,p.max/2,p.max]){
  rect(left,y(v),right-left,1,'#d5dee7')
  if(v!==p.max/2||bottom-top>=44)text(v,left-14,y(v)+4,12,axisColor,false,'right')
 }
 for(const i of ticks){
  rect(x(i),top,1,bottom-top,'#e0e6ee')
  if(showDates){
   text(scoreAxisDate(dates[i]),x(i),bottom+19,12.5,axisColor,false,'center')
   if(clock)text(dates[i].clock.slice(0,5),x(i),bottom+34,12,axisColor,false,'center')
  }
 }
 if(n>1){
  c.beginPath();c.lineWidth=2.2;c.strokeStyle=color
  p.values.forEach((v,i)=>i?c.lineTo(x(i),y(v)):c.moveTo(x(i),y(v)))
  c.stroke()
 }
 p.values.forEach((v,i)=>{
  const radius=step<8?1.7:step<15?2.6:3.9
  c.beginPath();c.arc(x(i),y(v),radius,0,Math.PI*2)
  c.fillStyle=color;c.fill()
  if(dates[i].estimated)rect(x(i)-radius/2,y(v)-radius/2,radius,radius,background)
 })
 // Label every point when space permits. Dense series retain labels on spaced ticks.
 const indices=ticks
 for(const i of indices){
  const v=p.values[i],value=plotNumber(dates[i],v)
  const labelY=step<44?top-9:y(v)-10
  const w=value.length*8.5+4
  rect(x(i)-w/2,labelY-12,w,14,background)
  text(value,x(i),labelY,14,color,true,'center')
 }
}
