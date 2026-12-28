// Device-local PDF, fixed A4 pages. Rasterize using the user's installed fonts.
// No answer strings, unselected fields or external font URLs in PDF metadata.
const pdfColors={ink:'#173e39',muted:'#476963',green:'#0b6c60'}
function pdfTools(c){
 const {ink}=pdfColors
 const font=(size,bold=false)=>{c.font=(bold?'bold ':'')+size+'px "Noto Sans CJK JP", "Hiragino Sans", "Yu Gothic", sans-serif'}
 const text=(value,x,y,size=16,color=ink,bold=false,align='left')=>{
  font(size,bold);c.textAlign=align;c.fillStyle=color;c.fillText(String(value),x,y)
 }
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(lang,{granularity:'grapheme'}):null
 function wrap(value,width,size=16,bold=false){
  font(size,bold)
  const lines=[]
  for(const para of String(value).replace(/\r\n?/g,'\n').split('\n')){
   let line=''
   const parts=segmenter?Array.from(segmenter.segment(para),v=>v.segment):Array.from(para)
   for(const ch of parts){
    if(line&&c.measureText(line+ch).width>width){
     const gap=lang==='en'?line.lastIndexOf(' '):-1
     if(gap>line.length*.55){lines.push(line.slice(0,gap));line=line.slice(gap+1)}
     else{lines.push(line);line=''}
    }
    line+=ch
   }
   lines.push(line)
  }
  return lines
 }
 return {text,rect,wrap}
}
// Leave the middle of the line clear for the demo notice and page number.
function pdfReportHeading(r,{rect,text,ink,green},left,right){
 rect(left,28,5,25,green)
 text(L('診察用レポート','Appointment report'),left+14,48,21,ink,true)
 text(r.period,right,47,17,ink,true,'right')
 rect(left,61,right-left,1,'#b6cec8')
}
function pdfBlob(r,detailed=false){
 return pdfDocument(r,detailed).blob()
}
// Plan page breaks once. The viewer only paints opened pages. Saving uses their exact JPEGs.
function pdfDocument(r,detailed=false){
 const paper=document.createElement('canvas'),W=794,H=1123,edge=34,startY=91,end=H-34
 paper.width=W*2;paper.height=H*2
 const c=paper.getContext('2d',{alpha:false})
 c.scale(2,2)
 const {ink,muted,green}=pdfColors,pages=[]
 const tools={...pdfTools(c),c},wrap=tools.wrap
 let commands=[],words=[]
 const text=(...args)=>{words.push(String(args[0]));commands.push(()=>tools.text(...args))}
 const rect=(...args)=>commands.push(()=>tools.rect(...args))
 const diaryPlot=(g,left,right,top,bottom)=>{
  if(!detailed){
   // Describe only marks in the summary. Never take free text from raw rows.
   const t=g.trend
   const entries=t.a.flatMap((v,i)=>{
    if(v==null)return []
    const d=g.stats.ds[i]
    if(g.kind==='text')return [d]
    const band=t.sleepBands?.find(b=>b.a[i]!=null)
    const value=g.id==='MO15'?signedMood(v):t.lanes?t.lanes.filter(l=>l.hits[i]).map(l=>l.title||l.label).join(', '):
     t.bin?(v?L('はい','Yes'):L('いいえ','No')):t.clock?clockLabel(v):
     band?band.label+' '+sleepDuration(Math.round(v*60)):number(v)+' '+unit(get(g.id))
    return [d+'  '+value]
   })
   if(entries.length)words.push(entries.join('\n'))
  }
  if(g.trend.sleepBands?.length===2)words.push(...g.trend.sleepBands.map(b=>b.label))
  const chartEnd=bottom-pdfSleepHeight(g)
  commands.push(()=>pdfDiaryPlot(g,tools,left,right,top,chartEnd))
  if(g.sleepClock){
   words.push(L('就寝・起床時刻（起床日ごと）','Bedtime and wake time (by wake date)'))
   words.push(g.sleepClock.spans.map((p,i)=>g.stats.ds[i]+'  '+(p?sleepDisplay(p.v):'—')).join('\n'))
   commands.push(()=>pdfSleepPlot(g,tools,detailed?48:40,left,right,chartEnd+52,bottom))
  }
 }
 const scorePlot=(p,dates,...args)=>{
  if(!detailed)words.push(dates.map((d,i)=>d.end+(d.clock?' '+d.clock:'')+' '+plotNumber(d,p.values[i])).join('、'))
  commands.push(()=>pdfScorePlot(p,dates,tools,...args))
 }
 const rule=y=>rect(edge,y,W-2*edge,1,'#d7e5e0')
 let y
 function start(){
  rect(0,0,W,H,'white')
  pdfReportHeading(r,{rect,text,ink,green},edge,W-edge)
  text(reportCounts(r,true),edge,80,14,muted)
  y=startY
 }
 function finish(){
  if(pages.length>=120)throw new RangeError('Report exceeds 120 pages')
  pages.push({commands,words})
  commands=[];words=[]
 }
 function pageBytes(index){
  const page=pages[index]
  if(!page.bytes){
   for(const draw of page.commands)draw()
   const url=paper.toDataURL('image/jpeg',.93)
   if(!url.startsWith('data:image/jpeg;'))throw Error('JPEG unavailable')
   const data=atob(url.split(',')[1]),bytes=new Uint8Array(data.length)
   for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i)
   if(bytes[0]!==255||bytes[1]!==216||bytes[bytes.length-2]!==255||bytes[bytes.length-1]!==217)throw Error('Incomplete JPEG')
   page.bytes=bytes
   page.commands=null
  }
  return page.bytes
 }
 function result(){
  // Page count is final here. Use the existing header, without reserving footer space.
  const sample=L('体験版  ·  架空の記録','Demo  ·  Fictional entries')
  pages.forEach((page,i)=>{
   const position=pages.length>1?(i+1)+' / '+pages.length:''
   const mark=[sample,position].filter(Boolean).join('   ·   ')
   if(!mark)return
   page.words.unshift(mark)
   page.commands.push(()=>tools.text(mark,W/2,46,13,muted,false,'center'))
  })
  return {
   count:pages.length,
   description:i=>pages[i].words.join(' · '),
   reading:i=>pages[i].words.join('\n'),
   pageBytes,
   blob:()=>imagePages(pages.map((_,i)=>pageBytes(i)),paper.width,paper.height)
  }
 }
 function next(){finish();start()}
 // Lay out short answers in pairs, keeping full dates and the original reading order.
 // A single long answer or explicit line break switches the whole group to full width.
 const contentW=W-edge*2,half=contentW/2,datePad=11,answerPad=121,lineH=29
 function tableRows(g){
  const paired=g.rows.length>=4&&g.rows.every(row=>
   wrap(row.d,answerPad-datePad-6,15).length===1&&wrap(row.text,half-answerPad-10).length===1)
  const rows=[]
  if(paired){
   for(let i=0;i<g.rows.length;i+=2)rows.push(g.rows.slice(i,i+2))
  }else{
   for(const row of g.rows){
    const lines=wrap(row.text,contentW-answerPad-12)
    lines.forEach((line,i)=>rows.push([{d:row.d,text:line,first:i===0,more:i<lines.length-1}]))
   }
  }
  return {paired,rows}
 }
 function section(g,table,continued=false){
  const s=g.stats,hasPlot=!continued&&(s.n||g.rows.length),info=pdfDiaryInfo(g)
  const title=wrap(g.label+(continued?L('（続き）',' (continued)'):''),contentW-8,18,true)
  const value=hasPlot?pdfStatLines(g,info.value,wrap,199,18):[]
  const block=hasPlot?pdfSleepHeight(g)+Math.max(g.trend.sleepBands?.length===2?292:136,105+value.length*26+(s.extraCoverage?22:0),(g.trend.lanes?.length||0)*20+45):0
  const head=title.length*26+4+block+(hasPlot?6:0)+lineH
  const tableH=table.rows.length*lineH
  const stay=!continued&&g.rows.length<=14&&head+tableH<=end-startY
  if(y>startY&&y+head+(stay?tableH:lineH)>end)next()
  title.forEach(line=>{text(line,edge,y+19,18,ink,true);y+=26})
  y+=4
  if(hasPlot){
   rect(edge,y,contentW,block,'#eff7f4')
   text(info.head,48,y+28,15,muted)
   value.forEach((line,i)=>text(line,48,y+60+i*26,18,green,true))
   text(s.coverage,48,y+72+value.length*26,14,muted)
   if(s.extraCoverage)text(s.extraCoverage,48,y+94+value.length*26,14,muted)
   diaryPlot(g,368,738,y+22,y+block-32)
   y+=block+6
  }
  rect(edge,y,contentW,lineH,'#e1efea')
  for(const x of table.paired?[edge,edge+half]:[edge]){
   text(L('日付','Date'),x+datePad,y+20,14,ink,true)
   text(L('記録','Entry'),x+answerPad,y+20,14,ink,true)
  }
  y+=lineH
 }
 function drawScaleTrend(t){
  const n=t.dates.length,bds=t.id==='bdsx',colors=[green,'#41689d','#89538b','#9d5a20']
  const heading=wrap(t.label,contentW-10,15),estimated=t.dates.some(d=>d.estimated)
  const band=bds?92:130
  const header=(continued=false)=>{
   text(t.title+(continued?L('（続き）',' (continued)'):''),edge,y+19,18,ink,true)
   y+=28
   for(const line of heading){text(line,edge,y+16,15,muted);y+=22}
  }
  // A dated row per response keeps all four BDSx domains under the same plots.
  const columns=bds?t.plots.map(p=>{
   const lines=wrap(p.name,117,13,true)
   return lines.length>1&&p.name.includes('・')?p.name.replace('・','・\n').split('\n'):lines
  }):[]
  const tableHead=bds?12+18*Math.max(...columns.map(lines=>lines.length)):0
  const col=k=>288+k*128
  function tableHeader(){
   rect(edge,y,contentW,tableHead,'#e8f1ee')
   text(L('回答日時','Recorded at'),60,y+tableHead/2+5,14,ink,true)
   columns.forEach((lines,k)=>lines.forEach((line,j)=>
    text(line,col(k),y+tableHead/2+5+18*(j-(lines.length-1)/2),13,colors[k],true,'center')))
   y+=tableHead
  }
  const details=bds?[]:t.details.map(d=>wrap(d,contentW-10,15))
  const height=28+heading.length*22+38+t.plots.length*band+(bds?48:32)+tableHead+(estimated?23:0)
  const blocks=bds?Array(n).fill(35):details.map(lines=>lines.length*22+14)
  const full=height+blocks.reduce((sum,h)=>sum+h,0)
  if(y+(full<=end-startY?full:height+blocks[0])>end)next()
  header()
  text(n===1?L('得点','Score'):L('得点の推移','Score trend'),edge,y+23,16,green,true)
  text(reportChartCaption(t),W-edge,y+23,14,muted,false,'right')
  y+=38
  t.plots.forEach((p,k)=>{
   const color=colors[k]
   rect(edge,y,contentW,band-2,'#f2f7f6')
   const lines=wrap(p.name,235,15,true)
   lines.forEach((line,j)=>text(line,64,y+band/2-8+(j-lines.length+1)*19,15,ink,true))
   text(plotNumber(t.dates.at(-1),p.values.at(-1))+' / '+p.max,64,y+band/2+21,18,color,true)
   scorePlot(p,t.dates,335,732,y+26,y+band-10,color,
    {showDates:k===t.plots.length-1,clock:bds,background:'#f2f7f6'})
   y+=band
  })
  y+=bds?48:32
  if(estimated){text('* '+L('按分値','Prorated'),edge,y+15,14,muted);y+=23}
  if(bds){
   tableHeader()
   t.dates.forEach((d,i)=>{
    if(y+blocks[i]>end){next();header(true);tableHeader()}
    text(d.end+' '+d.clock,60,y+23,14,ink)
    t.plots.forEach((p,k)=>text(p.values[i]+' / '+p.max,col(k),y+23,15,ink,false,'center'))
    y+=blocks[i];rule(y)
   })
  }
  details.forEach((lines,i)=>{
   if(y+blocks[i]>end){next();header(true)}
   rule(y);y+=6
   for(const line of lines){text(line,edge+5,y+16,15);y+=22}
   y+=8
  })
  y+=18
 }
 if(!detailed){
  drawReportSummary(r,{text,rect,wrap,finish,ink,muted,green,diaryPlot,scorePlot})
  return result()
 }
 start()
 if(r.note){
  let first=true
  const lines=wrap(r.note,contentW-8)
  for(let n=0;n<lines.length;){
   if(!first)next()
   text(L('相談メモ','Discussion note')+(first?'':L('（続き）',' (continued)')),edge,y+18,18,green,true)
   y+=34
   while(n<lines.length&&y+25<end){text(lines[n++],edge,y+18);y+=25}
   y+=20;first=false
  }
 }
 for(const g of r.groups){
  const table=tableRows(g)
  section(g,table)
  for(const row of table.rows){
   const h=row[0].more?24:lineH
   const newPage=y+h>end
   if(newPage){next();section(g,table,true)}
   if(table.paired)rect(edge+half,y,1,h,'#d7e5e0')
   row.forEach(({d,text:answer,first},i)=>{
    const x=edge+half*i
    if(table.paired||first||newPage)text(d,x+datePad,y+20,15,muted)
    text(answer,x+answerPad,y+20)
   })
   y+=h
   if(!row[0].more)rule(y)
  }
  y+=14
 }
 if(r.groups.length&&r.scaleTrends.length)next()
 for(const t of r.scaleTrends)drawScaleTrend(t)
 finish()
 return result()
}
// One JPEG XObject per page. Byte offsets are tracked independently of string lengths.
function imagePages(pages,w,h){
 const out=[],offsets=[0];let size=0
 function write(v){
  const bytes=typeof v==='string'?new TextEncoder().encode(v):v
  size+=bytes.length;out.push(bytes)
 }
 function obj(i,s,bytes){
  offsets[i]=size
  write(i+' 0 obj\n'+s)
  if(bytes){write('\nstream\n');write(bytes);write('\nendstream')}
  write('\nendobj\n')
 }
 write('%PDF-1.4\n')
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>')
 obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>')
 pages.forEach((bytes,i)=>{
  const n=3+i*3,draw='q 595.28 0 0 841.89 0 0 cm /PageImage Do Q'
  obj(n,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /PageImage '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>')
  obj(n+1,'<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>',bytes)
  obj(n+2,'<< /Length '+draw.length+' >>',draw)
 })
 const offset=size
 write('xref\n0 '+offsets.length+'\n0000000000 65535 f \n')
 for(const pos of offsets.slice(1))write(String(pos).padStart(10,'0')+' 00000 n \n')
 write('trailer\n<< /Root 1 0 R /Size '+offsets.length+' >>\nstartxref\n'+offset+'\n%%EOF\n')
 return new Blob(out,{type:'application/pdf'})
}
function savePdf(){
 try{
  const view=readyPdf()
  if(view)deliver(view.doc.blob(),'pdf')
 }catch{reportFailure()}
}
