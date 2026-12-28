// The comparison is a view of the diary. The draft lasts only while its dialog is open.
let comparison=null,compareDraft=new Set()
const compareColors=['var(--plot1,#126e63)','var(--plot2,#515faf)','var(--plot3,#ac531b)','var(--plot4,#855090)','var(--plot5,#28698d)','var(--plot6,#925368)']
function selectComparison(scope){
 // Search only filters the list. Bulk actions cover the full picker.
 const {ids,past}=comparisonOptions()
 compareDraft=new Set(scope==='all'?[...ids,...past]:scope==='active'?ids:[])
 for(const row of document.querySelectorAll('#trendChoices [data-prompt]')){
  row.querySelector('input').checked=compareDraft.has(row.dataset.prompt)
 }
 updateCompareButton()
}
function pickComparison(id,on){
 if(on)compareDraft.add(id)
 else compareDraft.delete(id)
 updateCompareButton()
}
function updateCompareButton(){
 const n=compareDraft.size,b=$('applyCompare')
 b.disabled=!n
 b.textContent=n?L(n+'問を表示','Show '+promptCount(n)):L('質問を選択','Select prompts')
}
function applyComparison(){
 if(!compareDraft.size)return
 comparison.ids=inQuestionOrder(compareDraft)
 comparison.highlight=null
 closeSheet();render();$('compareEdit')?.focus?.({preventScroll:true})
}
function compareHeader({ids,past}){
 const n=comparison.ids.length,all=ids.length===n&&ids.every((id,i)=>comparison.ids[i]===id)
 const title=all?L('使用中の質問','Active prompts'):L('表示中の質問','Selected prompts')
 const edit=!all||n>1||past.length?btn(L('表示項目を変更','Edit selection'),'trendPicker()','link','id="compareEdit" aria-haspopup="dialog"'):''
 return `<div class="compareHeader"><b>${title} <small>${promptCount(n)}</small></b>${edit}</div>`
}
function setCompareView(view){
 comparison.view=view
 render();$('view-'+view)?.focus?.({preventScroll:true})
}
function highlightLine(id){
 comparison.highlight=comparison.highlight===id?null:id
 render();$('key'+id)?.focus?.({preventScroll:true})
}
function compareName(id){
 return custom[id]?versioned(id):trendName(id)
}
function compareReading(id,d,scheduled){
 const answer=last(id,d)
 if(!answer||answer.state==='void'||!eligible(get(id),d)){
  return (!diaryStart||d>=diaryStart)&&scheduled.has(id)?L('未回答','Unanswered'):L('対象外','Not scheduled')
 }
 const text=display(id,answer)
 if(id==='MO15'||answer.absence||answer.state!=='answered'||inputSpec(get(id)).kind!=='ordinal'||text===String(answer.v))return text
 return answer.v+' · '+text
}
// Start on the most recent day with the greatest overlap, unless a date was already chosen.
function comparisonIndex(ds){
 const current=ds.indexOf(comparison.day)
 if(current>=0)return current
 let best=-1,index=0
 ds.forEach((d,i)=>{
  const n=comparison.ids.filter(id=>answeredOn(id,d)).length
  if(n>=best){best=n;index=i}
 })
 return index
}
function compareStep(index){
 const i=Math.max(0,Math.min(range-1,Number(index)))
 const d=shift(date,i-range+1)
 comparison.day=d
 const scheduled=new Set(active(d).map(x=>x.id))
 $('compareDay').textContent=compareDate(d)
 $('compareOpen').setAttribute('aria-label',dateLabel(d)+' · '+L('この日の記録','Open day'))
 $('comparePrev').disabled=i===0
 $('compareNext').disabled=i===range-1
 $('compareOpen').disabled=d<shift(today,-89)
 for(const id of comparison.ids){
  const value=compareReading(id,d,scheduled)
  $('reading'+id).textContent=value
  syncCompareTrack(id,i,dateLabel(d)+' · '+value)
  if(id==='SL01')syncCompareTrack('SL01Clock',i,dateLabel(d)+' · '+(last(id,d)?.interval?value:'—'))
  if(id==='SL01'&&comparison.splitSleep){
   const timed=!!last(id,d)?.interval
   syncCompareTrack('SL01Manual',i,dateLabel(d)+' · '+(timed?'—':value))
   syncCompareTrack('SL01Auto',i,dateLabel(d)+' · '+(timed?value:'—'))
  }
 }
 for(const id of comparison.tracks)syncCompareTrack(id,i,dateLabel(d))
}
function syncCompareTrack(id,i,value){
 const slider=$('scrub'+id)
 if(!slider)return
 slider.value=i
 slider.setAttribute('aria-valuetext',value)
 $('cursor'+id).style.left=(range===1?50:100*i/(range-1))+'%'
}
function compareShift(delta){
 compareStep(days(date,range).indexOf(comparison.day)+delta)
}
function openCompareDay(){
 if(comparison.day<shift(today,-89)||comparison.day>today)return
 setDate(comparison.day);go(0)
}
function compareDate(d){return fmt(d,{month:'short',day:'numeric',weekday:'short'})}
function compareStepper(i,ds){
 return `<div class="dayStepper compareStep">
 ${btn(I('back',18),'compareShift(-1)','ic','id="comparePrev" aria-label="'+L('前日','Previous day')+'" '+(!i?'disabled':''))}
 ${btn('<span id="compareDay" aria-live="polite">'+compareDate(ds[i])+'</span>','openCompareDay()','compareDate','id="compareOpen" aria-label="'+dateLabel(ds[i])+' · '+L('この日の記録','Open day')+'" '+(ds[i]<shift(today,-89)?'disabled':''))}
 ${btn(I('next',18),'compareShift(1)','ic','id="compareNext" aria-label="'+L('翌日','Next day')+'" '+(i===ds.length-1?'disabled':''))}
 </div>`
}
// Put the break in the clock axis in the longest unused interval.
// In particular, 23:50 and 00:10 are normally only 20 minutes apart.
function clockSeries(id,ds,values){
 const minutes=values.map(v=>v==null?null:Number(v.slice(11,13))*60+Number(v.slice(14,16)))
 if(!minutes.some(v=>v!=null))return {id,ds,a:minutes}
 return {id,ds,...clockScale(minutes),clock:true}
}
function clockScale(minutes){
 const sorted=minutes.filter(v=>v!=null).sort((a,b)=>a-b)
 let start=sorted[0],gap=start+1440-sorted.at(-1)
 for(let i=1;i<sorted.length;i++){
  const delta=sorted[i]-sorted[i-1]
  if(delta>gap){gap=delta;start=sorted[i]}
 }
 const a=minutes.map(v=>v!=null&&v<start?v+1440:v)
 const end=start+1440-gap,step=end-start>180?60:15
 let lo=Math.floor(start/step)*step,hi=Math.ceil(end/step)*step
 if(hi-lo<60){lo=Math.floor((start+end)/2)-30;hi=lo+60}
 if(hi-lo>=1440){lo=start;hi=end}
 return {a,lo,hi}
}
function clockLabel(v){
 const minute=(Math.round(v)+1440)%1440
 return [Math.floor(minute/60),minute%60].map(n=>String(n).padStart(2,'0')).join(':')
}
// Short axis labels only. Keep the full choice in the reading and table.
const choiceAxes={
 RY09:{1:['日中のみ','Day only'],2:['夜間のみ','Night only'],3:['日中と夜間','Both'],4:['仕事・授業なし','No work/class']},
 MD01:{not_scheduled:['予定なし','No doses due'],as_planned:['予定どおり','As planned'],none_taken:['服用せず','None taken'],other_pattern:['一部変更','Different']},
 PS03:{no:['変化なし','Not noticed'],unsure:['時間帯不明','Time unknown'],2:['昼','Midday / PM']},
 AC12:{none:['活動なし','No activity']},
 EX06:{4:['筋力運動','Strength'],none:['運動なし','No exercise']},
 ST02:{1:['仕事・学業','Work / study'],3:['人間関係','Relations'],6:['移動','Travel'],none:['負担なし','No stress']},
 CP02:{no_action:['対処なし','None tried'],quiet:['刺激を減らす','Quiet'],steps:['手順を分ける','Steps'],prepare:['明日の準備','Preparation'],2:['人に話す','Talk'],3:['体を動かす','Movement'],4:['予定を減らす','Fewer plans'],5:['環境を変える','Change place'],none:['いずれもなし','None listed']}
}
function comparisonSeries(id,ds){
 const q=get(id),{kind}=inputSpec(q)
 if(['number','sleep_interval','ordinal','binary'].includes(kind)){
  const values=series(id,ds)
  if(!['時間','整数','日数'].includes(q.answer.ja))return values
  // Duration and count bars always start at zero, even for a narrow range.
  const peak=Math.max(1,...values.a.filter(v=>v!=null))
  const step=10**Math.max(0,Math.floor(Math.log10(peak))-1)
  const hi=q.answer.ja==='日数'?7:peak===1?1:Math.ceil(peak/(2*step))*2*step
  return {...values,bars:true,lo:0,hi}
 }
 const a=ds.map(d=>ans(id,d))
 if(kind==='local_datetime')return clockSeries(id,ds,a)
 if(kind==='text')return {id,ds,a,lanes:[{label:L('記入日','Entry'),hits:a.map(v=>v!=null)}]}
 const lanes=[...q.options,...(q.legacy_options||[])].map(o=>{
  const short=choiceAxes[id]?.[o.code]
  const label=short?L(...short):o[lang]
  const chars=Array.from(label),max=lang==='ja'?8:14
  return {label:chars.length>max?chars.slice(0,max-1).join('')+'…':label,title:o[lang],hits:a.map(v=>Array.isArray(v)?v.includes(o.code):v===o.code)}
 }).filter(row=>row.hits.some(Boolean))
 return {id,ds,a,lanes}
}
function comparisonMargin(s){
 if(!s.a.some(v=>v!=null))return 0
 if(s.clock||s.sleepBands?.length)return 53
 if(s.lanes)return Math.max(...s.lanes.map(row=>row.label.length*(lang==='ja'?13:7.5)+10))
 return s.bin?51:chartSpec(s.a,s.ds,s.lo,s.hi).left+(s.bars?11:0)
}
// All rows share x coordinates, dates and a single selected day.
function comparePlot(s,left,index,reading,right=25,track=s.id,caption=compareName(s.id)){
 const {id,ds,a,lo,hi,bin,lanes}=s
 const {ticks}=chartSpec(a,ds,lo??0,hi??1)
 const x=compareX(ds,left,right)
 const radius=ds.length>28?1.6:ds.length>7?2.7:3.8
 const dot=(i,y)=>`<circle cx="${x(i)}" cy="${y}" r="${radius}" fill="currentColor" stroke="white" stroke-width="${ds.length>28?.45:.9}"/>`
 const guide=(y,label,title)=>`<path d="M${left} ${y}H${356-right}" stroke="#cfdfdc" stroke-dasharray="3 4"/><text x="${left-(s.bars?17:6)}" y="${y+4}" text-anchor="end">${title?'<title>'+E(title)+'</title>':''}${E(label)}</text>`
 let height=79,marks=''
 if(lanes){
  height=Math.max(62,44+22*(lanes.length-1))
  lanes.forEach(({label,title,hits},row)=>{
   const cy=lanes.length===1?21:12+row*22
   marks+=guide(cy,label,title)
   hits.forEach((hit,i)=>{if(hit)marks+=dot(i,cy)})
  })
 }else{
  if(s.bars)height=103
  const baseline=height-25
  const y=v=>baseline-(baseline-11)*(v-lo)/(hi-lo)
  for(const t of ticks){
   if(s.bars&&get(id).answer.ja==='日数'&&!Number.isInteger(t.v))continue
   const label=bin?(t.v?L('はい','Yes'):L('いいえ','No')):s.clock?clockLabel(t.v):t.text
   marks+=guide(y(t.v),label)
   if(id==='MO15'&&t.v===0)marks+='<path d="M'+left+' '+y(0)+'H'+(356-right)+'" stroke="currentColor" opacity=".4"/>'
  }
  let line='',points=''
  a.forEach((v,i)=>{
   if(v===null)return
   if(s.bars){
    const width=Math.min(22,(356-left-right)/ds.length*.64)
    const top=y(v)
    points+=v===0?dot(i,baseline):`<rect class="valueBar" x="${x(i)-width/2}" y="${top}" width="${width}" height="${baseline-top}" rx="${Math.min(3,width/4)}" fill="currentColor"/>`
    return
   }
   if(!bin)line+=(i&&a[i-1]!==null?'L':'M')+x(i)+' '+y(v)
   points+=dot(i,y(v))
  })
  if(line)marks+=`<path d="${line}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`
  marks+=points
 }
 return plotFrame({id:track,ds,left,right,index,marks,height,name:caption,value:dateLabel(ds[index])+' · '+reading})
}
function compareX(ds,left,right){
 return i=>left+(356-right-left)*(ds.length===1 ? .5 : i/(ds.length-1))
}
function plotFrame({id,ds,left,right,index,marks,height,name,value}){
 const {dates}=chartSpec([],ds,0,1),x=compareX(ds,left,right)
 const labels=dates.map(t=>`<text x="${x(t.i)}" y="${height-6}" text-anchor="middle">${t.label}</text>`).join('')
 const track=ds.length===1?'':`<div class="compareTrack" style="left:${100*left/356}%;right:${100*right/356}%;top:${400/height}%;bottom:${1600/height}%">
 <i id="cursor${id}" style="left:${100*index/(ds.length-1)}%"></i>
 <input id="scrub${id}" type="range" min="0" max="${ds.length-1}" value="${index}" aria-label="${name+' · '+L('日付','Date')}" aria-valuetext="${E(value)}" oninput="compareStep(this.value)">
 </div>`
 return `<div class="comparePlot">
 <svg viewBox="0 0 356 ${height}" aria-hidden="true" fill="#4b6562">${marks}${labels}</svg>
 ${track}</div>`
}
function compareGraphs(ds,index){
 const seriesList=comparison.ids.map((id,i)=>({...comparisonSeries(id,ds),i}))
 const scheduled=new Set(active(ds[index]).map(p=>p.id))
 const left=Math.max(31,...seriesList.map(comparisonMargin))
 const byId=new Map(seriesList.map(s=>[s.id,s]))
 const grouped=new Map()
 comparison.tracks=[]
 comparison.splitSleep=false
 for(const group of matchingGroups(ds)){
  for(const id of group.ids)grouped.set(id,group)
 }
 // Render each group at its first member; keep every other row in place.
 return seriesList.map(s=>{
  const group=grouped.get(s.id)
  if(!group)return compareRow(s,ds,index,scheduled,left)
  if(group.ids[0]!==s.id)return ''
  const track='Overlay'+s.id
  comparison.tracks.push(track)
  return overlayPlot(group.ids.map(id=>byId.get(id)),ds,index,scheduled,left,track,group.title)
 }).join('')
}
// Each column belongs to a wake date. Minutes before its midnight are negative.
function sleepClockData(ds){
 const spans=ds.map(d=>{
  const v=answeredOn('SL01',d)&&last('SL01',d).interval
  if(!v)return null
  const end=Number(v.wake.slice(-5,-3))*60+Number(v.wake.slice(-2))
  return {start:end-v.minutes,end,v}
 })
 const entries=spans.filter(Boolean)
 if(!entries.length)return null
 const first=Math.min(...entries.map(p=>p.start)),lastMinute=Math.max(...entries.map(p=>p.end))
 const step=[60,120,180,240,360,480,720].find(n=>Math.ceil(lastMinute/n)-Math.floor(first/n)<=5)
 const lo=Math.floor(first/step)*step,hi=Math.ceil(lastMinute/step)*step
 return {spans,lo,hi,step}
}
function sleepClockPlot(ds,index,left){
 const clock=sleepClockData(ds)
 if(!clock)return ''
 const {spans,lo,hi,step}=clock
 const right=25,x=compareX(ds,left,right),y=v=>12+108*(v-lo)/(hi-lo)
 const radius=Math.min(4.3,119/ds.length),width=Math.min(13,173/ds.length)
 let marks=''
 for(let v=lo;v<=hi;v+=step){
  const label=(v<0&&hi-lo>=1440?L('前','−1 '):'')+clockLabel(v)
  marks+=`<path d="M${left} ${y(v)}H${356-right}" stroke="${v===0?'#9daac8':'#cfdfdc'}" stroke-dasharray="${v===0?'none':'3 4'}"/>
   <text x="${left-7}" y="${y(v)+4}" text-anchor="end">${label}</text>`
 }
 spans.forEach((p,i)=>{
  if(!p)return
  const a=y(p.start),b=y(p.end),cx=x(i)
  marks+=`<g class="sleepSpan"><title>${E(fmt(ds[i])+' · '+sleepDisplay(p.v))}</title>
   <path d="M${cx} ${a}V${b}" stroke="#cdd9ea" stroke-width="${width}" stroke-linecap="round"/>
   <g color="var(--plot2,#515faf)">${lineMarker(0,cx,a,radius)}</g>
   <g color="var(--plot7,#a95813)">${lineMarker(1,cx,b,radius)}</g></g>`
 })
 const name=L('就寝・起床時刻','Bedtime and wake time')
 const value=dateLabel(ds[index])+' · '+(spans[index]?sleepDisplay(spans[index].v):'—')
 return `<div class="sleepBand clockBand"><div><b>${name}</b><span>${L('起床日ごと','By wake date')}</span></div>
  <div class="clockKey"><span>${L('就寝','Bedtime')}</span><span>${L('起床','Wake time')}</span></div>
  ${plotFrame({id:'SL01Clock',ds,left,right,index,marks,height:148,name,value})}</div>`
}
function compareRow(s,ds,index,scheduled,left){
 const {id,i}=s,reading=compareReading(id,ds[index],scheduled),q=get(id)
 const scale=id==='MO15'?signedMood(s.lo)+L(' 〜 ',' to ')+signedMood(s.hi):q.answer.ja.includes('段階')?'1–'+q.options.length:
  ['SL21','SL01'].includes(id)||compareName(id).endsWith(E(unit(q)))?'':unit(q)
 const absent=q.absence?ds.filter(d=>answeredOn(id,d)&&last(id,d).absence).length:0
 const note=absent?'<small>'+absenceSummary(q,absent)+'</small>':''
 if(s.sleepBands?.length){
  comparison.splitSleep=s.sleepBands.length===2
  const panels=s.sleepBands.map((band,k)=>{
   const track=comparison.splitSleep?id+(k?'Manual':'Auto'):id
   const chart=comparePlot({...s,a:band.a},left,index,band.a[index]!=null?reading:'—',25,track,band.label)
   return `<div class="sleepBand" style="--series:${k?'var(--plot2,#515faf)':'var(--plot1,#126e63)'}"><div><b>${band.label}</b><span>${L('平均 ','Avg. ')+band.average}</span></div>${chart}</div>`
  }).join('')
  return `<section class="compareRow" data-series="SL01" style="--series:var(--plot1,#126e63)">
   <div class="compareLegend"><h3>${compareName(id)}</h3><strong id="readingSL01">${E(reading)}</strong></div>${sleepClockPlot(ds,index,left)}${panels}</section>`
 }
 const plot=s.a.some(v=>v!=null)?comparePlot(s,left,index,reading)+note:
  note||'<div class="compareEmpty">'+L('この期間に回答はありません','No answers in this period')+'</div>'
 return `<section class="compareRow" data-series="${id}" style="--series:${compareColors[i%compareColors.length]}">
 <div class="compareLegend"><h3 title="${versioned(id)}">${compareName(id)}${scale?'<small>'+E(scale)+'</small>':''}</h3>
 <strong id="reading${id}">${E(reading)}</strong></div>
 ${plot}</section>`
}
// Related items only. Matching units or the same number of options alone
// are insufficient: e.g. energy levels and mood intensity are different scales.
const relatedTrends=[
 ['気分','Mood','MO01 MO02 MO03 MO04'],
 ['悲しさと楽しさ','Sadness and enjoyment','MO05 MO07'],
 ['不安と心配','Anxiety and worry','AX01 AX03'],
 ['落ち着かなさと緊張','Restlessness and tension','AX02 AX04 AX05'],
 ['疲れと休息','Fatigue and rest','EN02 EN05'],
 ['意欲と衝動','Motivation and drive','EN03 EN04'],
 ['思考の流れ','Thought patterns','CO04 CO05'],
 ['就床と入眠','Bedtime and sleep onset','SL04 SL05'],
 ['目覚めと起床','Waking and getting up','SL03 SL09'],
 ['人とのつながり','Social connection','SO03 SO04'],
 ['痛み','Pain','PH02 PH03'],
 ['胃腸の不調','Digestive discomfort','PH04 PH05'],
 ['周囲の刺激','Environmental stress','ST06 ST07'],
 ['日々の充実感','Daily fulfillment','QL03 QL07'],
 ['生活の満足度','Life satisfaction','QL09 QL10']
]
function matchingGroups(ds){
 // Never pull a related series across another prompt, including an unanswered one.
 const families=new Map()
 for(const family of relatedTrends)for(const id of family[2].split(' '))families.set(id,family)
 const groups=[]
 let previous=null,run
 for(const id of comparison.ids){
  const family=families.get(id)
  if(!family||!ds.some(d=>ans(id,d)!=null)){previous=null;continue}
  if(family!==previous)run={title:L(family[0],family[1]),ids:[]}
  run.ids.push(id)
  if(run.ids.length===2)groups.push(run)
  previous=family
 }
 return groups
}
function sharedAxis(lines){
 const first=lines[0]
 let {lo,hi}=first
 if(first.clock){
  // The same midnight break keeps 23:50 and 00:10 twenty minutes apart.
  const scale=clockScale(lines.flatMap(s=>s.a.map(v=>v==null?null:v%1440)))
  lo=scale.lo;hi=scale.hi
  lines.forEach((s,j)=>{s.a=scale.a.slice(j*s.ds.length,(j+1)*s.ds.length)})
 }
 const values=first.clock?[lo,(lo+hi)/2,hi]:Array.from({length:hi-lo+1},(_,i)=>lo+i)
 const ticks=values.map(v=>({v,label:first.clock?clockLabel(v):number(v)}))
 return {lo,hi,ticks}
}
function lineColor(i){
 return compareColors[i]||'hsl('+Math.round((i*137.508)%360)+' 56% var(--curve-lightness,36%))'
}
function lineMarker(i,x,y,r){
 const attrs='fill="currentColor" stroke="white" stroke-width="'+(r<2?.35:1)+'"'
 switch(i%4){
  case 1:return `<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" rx=".6" ${attrs}/>`
  case 2:return `<path d="M${x} ${y-r*1.3}l${r*1.3} ${r*1.3}l${-r*1.3} ${r*1.3}l${-r*1.3} ${-r*1.3}Z" ${attrs}/>`
  case 3:return `<path d="M${x} ${y-r*1.4}l${r*1.25} ${r*2.3}h${-r*2.5}Z" ${attrs}/>`
  default:return `<circle cx="${x}" cy="${y}" r="${r}" ${attrs}/>`
 }
}
function overlayPlot(lines,ds,index,scheduled,left,track,title){
 const {lo,hi,ticks}=sharedAxis(lines),right=25
 const x=compareX(ds,left,right),y=v=>128-114*(v-lo)/(hi-lo)
 const focus=lines.find(s=>s.id===comparison.highlight)
 const radius=ds.length>28?1.55:ds.length>14?2.75:ds.length>7?3.35:4.2
 let marks=ticks.map(t=>`<path d="M${left} ${y(t.v)}H${356-right}" stroke="#cfdfdc" stroke-dasharray="3 4"/>
  <text x="${left-7}" y="${y(t.v)+4}" text-anchor="end">${E(t.label)}</text>`).join('')
 // Draw the highlighted line last, even if two answers coincide exactly.
 for(const s of focus?[...lines.filter(s=>s!==focus),focus]:lines){
  const symbol=lines.indexOf(s)
  let path='',points=''
  s.a.forEach((v,i)=>{
   if(v==null)return
   const cx=x(i),cy=y(v)
   path+=(i&&s.a[i-1]!=null?'L':'M')+cx+' '+cy
   points+=lineMarker(symbol,cx,cy,radius)
  })
  marks+=`<g data-line="${s.id}" color="${lineColor(s.i)}" opacity="${focus&&focus!==s ? .18 : 1}">
   <path d="${path}" fill="none" stroke="currentColor" stroke-width="${focus===s?3:2}" stroke-linejoin="round"/>${points}</g>`
 }
 const plot=plotFrame({id:track,ds,left,right,index,marks,height:155,name:title,value:dateLabel(ds[index])})
 const legend=lines.map(({id,i},j)=>{
  const icon=`<svg width="26" height="16" viewBox="0 0 26 16" aria-hidden="true"><path d="M1 8H25" stroke="currentColor" stroke-width="2"/>${lineMarker(j,13,8,5)}</svg>`
  const label=`${icon}<span>${compareName(id)}</span>
   <strong id="reading${id}">${E(compareReading(id,ds[index],scheduled))}</strong>`
  return btn(label,"highlightLine('"+id+"')",'lineKey',`id="key${id}" data-series="${id}" title="${L('線を強調','Highlight line')}" aria-pressed="${id===focus?.id}" style="--series:${lineColor(i)}"`)
 }).join('')
 return `<section class="overlayGraph"><h3>${title}</h3>${plot}<div class="lineKeys">${legend}</div></section>`
}
function compareTable(ds){
 const {ids,day}=comparison,scheduled=scheduledIds(ds)
 const columns=ids.map((id,i)=>`<th scope="col" title="${versioned(id)}" style="--series:${compareColors[i%compareColors.length]}">${compareName(id)}</th>`).join('')
 const rows=ds.slice().reverse().map(d=>`<tr${day===d?' class="chosenDay"':''}><th scope="row">${fmt(d)}</th>${ids.map(id=>'<td>'+E(compareReading(id,d,scheduled.get(d)))+'</td>').join('')}</tr>`).join('')
 return `<div class="compareTable" tabindex="0" role="region" aria-label="${L('日ごとの比較','Daily comparison')}">
 <table><thead><tr><th scope="col">${L('日付','Date')}</th>${columns}</tr></thead><tbody>${rows}</tbody></table></div>`
}
function compareView(ds){
 const index=comparisonIndex(ds)
 comparison.day=ds[index]
 const {view}=comparison,table=view==='table'
 const options=[['chart',L('グラフ','Chart')],['table',L('表','Table')]]
 const controls=options.map(([key,label])=>btn(label,"setCompareView('"+key+"')",'','id="view-'+key+'" aria-pressed="'+(view===key)+'"')).join('')
 return `<div class="compareBody"><div class="viewModes" role="group" aria-label="${L('表示方法','View')}">${controls}</div>
 ${table?compareTable(ds):'<div class="compareTools">'+compareStepper(index,ds)+'</div>'+compareGraphs(ds,index)}</div>`
}
