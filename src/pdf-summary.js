// A4 summary. Measure before painting so wrapping and continuations use the actual device font.
function summaryPageCount(r){
 const c=document.createElement('canvas').getContext?.('2d')
 if(!c)return null
 c.scale(2,2)
 return drawReportSummary(r,{...pdfColors,...pdfTools(c),c})
}
function drawReportSummary(r,{text,rect,wrap,finish,ink,muted,green,diaryPlot,scorePlot}){
 const left=34,right=760,top=67,bottom=1089,width=right-left
 const edge='#d2dfdc',purple='#45588a',pale='#eaf4f1'
 const sections=[]
 const memo=wrap(r.note,width-30,16)
 const line=(t,x,y,size=14,color=muted,bold=false)=>text(t,x,y,size,color,bold,'center')
 const stack=(lines,x,mid,sz=15,align='left',bold=true,color=ink)=>{
  lines.forEach((s,k)=>text(s,x,mid+sz*.36+(k-(lines.length-1)/2)*(sz+4),sz,color,bold,align))
 }
 function diary(g){
  const s=g.stats,t=g.trend,name=g.kind==='sleep_interval'?L('就寝から起床まで','Bedtime to wake time'):trendNames[g.id]?L(...trendNames[g.id]):g.label
  const label=wrap(name,165,17,true),{head,value}=pdfDiaryInfo(g)
  const stat=g.id==='SL01'&&head?[...wrap(head,165,14,true),...pdfStatLines(g,value,wrap,165,14)]:wrap((head?head+'  ':'')+value,165,14,true)
  const detail=wrap(s.coverage,165,13)
  if(s.extraCoverage)detail.push(...wrap(s.extraCoverage,165,13))
  if(s.absent?.length&&s.absent.length<s.n)detail.push(...wrap(absenceSummary(get(g.id),s.absent.length),165,13))
  const content=label.length*21+stat.length*18+detail.length*17+10
  const height=pdfSleepHeight(g)+Math.max(t.sleepBands?.length===2?276:92,content+18,(t.lanes?.length||0)*20+33)
  return {height,draw(y,h){
   let at=y+(h-pdfSleepHeight(g)-content)/2
   for(const v of label){text(v,40,at+17,17,ink,true);at+=21}
   at+=6
   for(const v of stat){text(v,40,at+14,14,green,true);at+=18}
   at+=4
   for(const v of detail){text(v,40,at+13,13,muted);at+=17}
   diaryPlot(g,327,743,y+(s.ds.length<=7&&(t.bars||t.clock)?26:17),y+h-34)
  }}
 }
 const scalesTitle=L('評価尺度','Rating scales')
 const gaps=r.groups.some(g=>g.trend.a.some(v=>v==null)||g.sleepClock?.spans.some(v=>!v)||g.trend.sleepBands?.length===2)
 if(r.groups.length)sections.push({color:green,rows:r.groups.map(diary),
  hint:gaps?L('灰色の帯はグラフに示す値がない日','Grey bands show days without plotted values'):''
 })
 const scores=[]
 for(const t of r.scaleTrends){
  const multi=t.plots.length>1,n=t.dates.length,last=t.dates.at(-1)
  const edition=t.label.replace(scales[t.id].name+' · ','').replaceAll(' · ','  ')
  const group=multi?wrap(t.title+'    '+edition,width-18,13,true):[]
  for(const [index,p] of t.plots.entries()){
   const label=wrap(multi?p.name:t.title,237,15,true)
   const version=multi?[]:wrap(edition,237,12)
   const showDates=!multi||index===t.plots.length-1
   const foot=n===1?13:showDates?(last.clock?42:28):13
   const height=Math.max(56+foot,label.length*19+version.length*16+14)
   const heading=group.length?group.length*18+10:0
   const latest=plotNumber(last,p.values.at(-1))+' / '+p.max
   const prev=n>1?plotNumber(t.dates.at(-2),p.values.at(-2)):'—'
   scores.push({height,heading,groupStart:index===0,groupSize:multi?t.plots.length:1,draw(y,h,showHeading){
    if(showHeading&&heading){
     rect(left,y,width,heading,'#f0f2f8')
     group.forEach((s,k)=>text(s,left+6,y+19+k*18,13,purple,true))
     y+=heading
    }
    const mid=y+h/2
    stack(label,left+(multi?16:6),mid-version.length*8)
    if(version.length)stack(version,left+6,mid+label.length*9.5,12,'left',false,muted)
    line(n,306,mid+5,15,ink)
    line(latest,369,mid-3,16,purple,true)
    line(L('前回 ','Prior ')+prev,369,mid+17,13,muted)
    scorePlot(p,t.dates,445,733,y+(n===1?14:26),y+h-foot,purple,{showDates,clock:!!last.clock})
   }})
  }
 }
 const estimated=r.scaleTrends.some(t=>t.dates.some(d=>d.estimated))
 if(scores.length)sections.push({title:scalesTitle,color:purple,rows:scores,
  hint:L('横軸は回答順、縦軸は0〜満点','Response order · Range from 0 to maximum')+(estimated?L('　○・* は按分値','  ○ / * Prorated'):''),
  columns:[[L('尺度・領域','Scale / domain'),50],[L('回数','N'),306],[L('直近 / 満点','Last / max'),369],[L('得点の推移','Score history'),585]]})
 const pages=[[]],capacity=bottom-top
 let page=pages[0],used=0
 function next(){page=[];pages.push(page);used=0}
 function push(height,draw){page.push({height,draw});used+=height}
 if(r.note){
  for(let i=0;i<memo.length;){
   const chunk=memo.slice(i,i+Math.floor((capacity-53)/23)),continued=i>0
   push(53+chunk.length*23,(y,h)=>{
    rect(left,y,width,h-11,pale);rect(left,y,3,h-11,green)
    text(L('相談メモ','Discussion note')+(continued?L('（続き）',' (continued)'):''),left+15,y+23,15,green,true)
    chunk.forEach((s,k)=>text(s,left+15,y+47+k*23,16))
   })
   i+=chunk.length
   if(i<memo.length)next()
  }
 }
 // Each selected section starts a new sheet. The note stays with the first one.
 for(const [sectionIndex,s] of sections.entries()){
  if(sectionIndex)next()
  const headerH=s.columns?60:s.hint?22:0
  const total=headerH+s.rows.reduce((n,row)=>n+row.height+(row.groupStart?row.heading:0),0)
  const extra=Math.max(0,Math.min(s.color===green?148:60,Math.floor((capacity-used-total)/s.rows.length)))
  for(const [i,row] of s.rows.entries()){
   const h=row.height+extra
   // Keep the four domains beside their common date axis, including on continuation pages.
   const required=row.groupStart&&row.groupSize>1?
    s.rows.slice(i,i+row.groupSize).reduce((sum,item)=>sum+item.height+extra,row.heading):
    h+(row.groupStart?row.heading:0)
   if(used&&used+required+(i===0?headerH:0)>capacity)next()
   const header=!used||i===0
   if(header&&headerH)push(headerH,y=>{
    if(!s.columns){
     text(s.hint,right,y+15,13,muted,false,'right')
     return
    }
    text(s.title+(i?L('（続き）',' (continued)'):''),left,y+23,19,s.color,true)
    text(s.hint,right,y+23,13,muted,false,'right')
    rect(left,y+32,width,28,'#e9edf6')
    s.columns.forEach(([title,x],k)=>text(title,x,y+52,13,s.color,true,k?'center':'left'))
   })
   const showHeading=header||row.groupStart
   push(h+(showHeading&&row.heading||0),(y,full)=>{
    row.draw(y,h,showHeading)
    rect(left,y+full-1,width,1,edge)
   })
  }
 }
 if(!finish)return pages.length
 pages.forEach(blocks=>{
  rect(0,0,794,1123,'white')
  pdfReportHeading(r,{rect,text,ink,green},left,right)
  let y=top
  for(const block of blocks){block.draw(y,block.height);y+=block.height}
  finish()
 })
}
