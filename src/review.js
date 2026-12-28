// A missing value has no point. Never draw a line across it.
function chartSpec(values,ds,lo,hi){
 const ticks=[lo,...(hi-lo>1?[(hi+lo)/2]:[]),hi].map(v=>({v,text:lo<0&&hi===-lo?signedMood(v):number(v)}))
 const left=Math.max(31,Math.max(...ticks.map(t=>t.text.length))*7.6+10)
 const x=i=>left+(331-left)*(ds.length===1 ? .5 : i/(ds.length-1)),y=v=>124-98*(v-lo)/(hi-lo)
 const dates=ds.map((d,i)=>({i,label:ds.length<=7?dt(d).getDate():d.slice(5).replace('-','/')}))
  .filter(({i})=>ds.length<=7||i===ds.length-1||i%Math.ceil(ds.length/4)===0&&i<=(ds.length-1)*.8)
 return {ticks,dates,left,x,y}
}
function plot(vals,ds,lo,hi,second=null){
 if(!vals.some(v=>v!==null)&&!second?.some(v=>v!==null))return '<div class="empty">'+L('記録がありません','No data')+'</div>'
 const {ticks,dates,left,x,y}=chartSpec(vals,ds,lo,hi)
 const marks=second?[1,2,3,4,5].map(v=>({v,text:String(v)})):ticks
 const axis=marks.map(t=>'<path d="M'+left+' '+y(t.v)+'H334" stroke="#cbded9" stroke-dasharray="3 4"/><text x="'+(left-(second?11:6))+'" y="'+(y(t.v)+4)+'" text-anchor="end">'+t.text+'</text>').join('')+
  dates.map(t=>'<text x="'+x(t.i)+'" y="149" text-anchor="middle">'+t.label+'</text>').join('')
 function trace(values,color,alternate=false){
  let path='',dots=''
  const radius=ds.length>28?1.7:ds.length>7?3.1:4.6
  values.forEach((v,i)=>{
   if(v===null){
    if(!second)dots+='<path d="M'+(x(i)-1.5)+' 131h3" stroke="#859995" stroke-width="2"/>'
    return
   }
   path+=(i&&values[i-1]!==null?'L':'M')+x(i)+' '+y(v)
   const overlap=second&&second[i]===vals[i]
   const r=alternate?radius*(overlap ? .57 : .76):overlap?radius*1.32:radius
   const mark=alternate?`rect x="${x(i)-r}" y="${y(v)-r}" width="${2*r}" height="${2*r}" transform="rotate(45 ${x(i)} ${y(v)})"`:`circle cx="${x(i)}" cy="${y(v)}" r="${r}"`
   dots+=`<${mark} fill="${color}" stroke="white" stroke-width="${ds.length>28?.5:1.3}"><title>${ds[i]} · ${v}</title></${alternate?'rect':'circle'}>`
  })
  return `<path d="${path}" fill="none" stroke="${color}" stroke-width="${second?2.2:2.4}" stroke-linejoin="round" ${alternate?'stroke-dasharray="5 3"':''}/>${dots}`
 }
 const labels=vals.map((v,i)=>ds[i]+' '+(v??'–')+(second?' / '+(second[i]??'–'):'')).join(', ')
 const lines=second?trace(vals,'#5366ac')+trace(second,'#b45b23',true):trace(vals,'#106a60')
 return `<svg class="plot" viewBox="0 0 356 158" role="img" aria-label="${E(labels)}" font-size="12" fill="#415e5a">${axis}${lines}</svg>`
}
function series(id,ds){
 let sleepBands
 const q=get(id),a=ds.map(d=>statValue(id,d)),b=a.filter(x=>x!==null)
 const bin=q.answer.ja==='二択',scale=q.answer.ja.includes('段階')
 const lo=scale?Number(q.options[0].code):bin||!b.length?0:Math.max(0,Math.floor(Math.min(...b)-1))
 const hi=scale?Number(q.options.at(-1).code):bin||!b.length?1:Math.ceil(Math.max(...b)+1)
 let head=bin?L('「はい」の日数','Days with Yes'):scale?L('直近の回答','Latest response'):L('平均','Average')
 let value=!b.length?'':bin?b.filter(Boolean).length+L('日',b.filter(Boolean).length===1?' day':' days'):scale?display(id,{state:'answered',v:String(b.at(-1))}):id==='SL21'?sleepDuration(Math.round(mean(b)*60)):(number(mean(b))+' '+unit(q)).trim()
 if(id==='SL01'&&b.length){
  const auto=[],manual=[]
  a.forEach((hours,i)=>{if(hours!=null)(last(id,ds[i]).interval?auto:manual).push(hours)})
  const avg=items=>sleepDuration(Math.round(mean(items)*60))
  const split=(timed,label,values)=>({label,average:avg(values),
   a:a.map((hours,i)=>hours!=null&&!!last(id,ds[i])?.interval===timed?hours:null)})
  sleepBands=[]
  if(auto.length)sleepBands.push(split(true,L('就寝〜起床（自動）','Time in bed (auto)'),auto))
  if(manual.length)sleepBands.push(split(false,L('睡眠時間（手入力）','Sleep (manual)'),manual))
  if(auto.length&&manual.length){
   head=L('方法別の平均','Averages')
   value=L('手入力 ','Manual ')+avg(manual)+L(' ／ 就寝〜起床 ',' / In bed ')+avg(auto)
  }else{
   head=auto.length?L('就寝〜起床の平均','Avg. time in bed'):L('平均（手入力）','Manual average')
   value=avg(b)
  }
 }
 const n=ds.filter(d=>answeredOn(id,d)).length
 const absent=q.absence?ds.filter(d=>answeredOn(id,d)&&last(id,d).absence===q.absence.code):[]
 return {id,ds,a,head,value,bin,lo,hi,n,absent,sleepBands,coverage:n+' / '+ds.length+L('日分の回答',' days with values')}
}
function chartSummary(s){
 const coverage=[s.coverage,s.extraCoverage].filter(Boolean).join(' · ')
 if(!s.value)return '<small>'+coverage+'</small>'
 return `<div class="between chartCaption"><div><small>${s.head}</small><h2 class="subtle">${E(s.value)}</h2></div><small>${coverage}</small></div>
 ${s.sleepBands?.length?s.sleepBands.map(b=>'<h4>'+b.label+'</h4>'+plot(b.a,s.ds,0,s.hi)).join(''):plot(s.a,s.ds,s.lo,s.hi)}
 <small>${s.bin?L('1＝はい、0＝いいえ。','1 = Yes, 0 = No. '):''}${s.n<s.ds.length?L('下の短い線は値のない日です。','Dashes mark days without a value.'):''}</small>`
}
function dailyRows(id,ds){
 return ds.slice().reverse().filter(d=>done(id,d)).map(d=>({d,a:last(id,d),text:display(id,last(id,d))}))
}
function dailyTable(rows){
 return !rows.length?'<p class="empty">'+L('記録がありません','No entries')+'</p>':'<table class="values"><thead><tr><th>'+L('日付','Date')+'</th><th>'+L('記録','Entry')+'</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+r.d+'</td><td>'+E(r.text)+'</td></tr>').join('')+'</tbody></table>'
}
// The diary and report keep independent end dates. Inspecting a point is local to the graph.
const reviewRanges=[7,14,28,90]
function rangeTabs(){return tabs(reviewRanges.map(n=>n+L('日',' days')),reviewRanges.indexOf(range),'changeRange')}
function changeRange(i){range=reviewRanges[i];render()}
function changeReview(i){
 review=i
 render();scrollTo(0,0)
 if(i!==1)document.querySelector?.('.review-layout .questionSwitch [aria-pressed="true"]')?.focus?.({preventScroll:true})
}
function reviewDates(){
 const first=shift(date,1-range)
 const label=viewingScales()?dateLabel(date):range===1?fmt(date):fmt(first)+' – '+fmt(date)
 const action=viewingScales()?L('日付を選ぶ','Choose date'):L('期間を指定','Choose date range')
 return `<div class="reviewDates">${btn(I('cal',17)+label+I('down',15),'reviewCalendar()','outline','id="reviewPeriod" aria-haspopup="dialog" aria-label="'+action+' · '+label+'"')}
 ${date!==today?btn(L('今日に戻す','Reset to today'),'setDate(today)','link'):''}</div>`
}
// Keep the two endpoints local to the dialog until the user applies them.
let periodDraft=null
function reviewCalendar(report=false){
 const single=!report&&viewingScales()
 const end=report?reportEnd:date
 periodDraft={report,start:single?null:shift(end,1-(report?reportDays:range)),end,edge:single?'end':'start',month:end,single}
 drawReviewCalendar()
}
function periodDays(start,end){
 // Date-only ISO strings use UTC, so daylight-saving transitions count as one day.
 return start&&end&&start<=end?1+(Date.parse(end)-Date.parse(start))/86400000:0
}
function periodBounds(){
 // The diary supports 90 end dates. A 90-day preset can start earlier.
 const {edge,start}=periodDraft,oldest=shift(today,-89)
 if(edge==='start')return [shift(oldest,-89),today]
 if(!start)return [oldest,today]
 return [start>oldest?start:oldest,shift(start,89)<today?shift(start,89):today]
}
function editPeriodEdge(edge){
 const p=periodDraft
 p.edge=edge
 p.month=p[edge]||p.month
 drawReviewCalendar()
}
function moveReviewMonth(offset){
 const month=dt(periodDraft.month)
 month.setDate(1);month.setMonth(month.getMonth()+offset)
 periodDraft.month=dayKey(month)
 drawReviewCalendar(offset<0?'prevMonth':'nextMonth')
}
function pickReviewDate(d){
 const p=periodDraft,[min,max]=periodBounds()
 if(d<min||d>max)return
 if(p.single){closeSheet();setDate(d);return}
 if(p.edge==='start'){
  p.start=d
  // Start a fresh range. Do not show the previous end as a new selection.
  p.end=null
  p.edge='end'
 }else{
  // Further taps adjust only the end until the start field is chosen.
  p.end=d
 }
 p.month=d
 drawReviewCalendar('periodDay'+d)
}
function applyReviewPeriod(){
 const {start,end,report}=periodDraft
 const n=periodDays(start,end)
 if(!n||n>90||end>today||end<shift(today,-89))return
 closeSheet()
 if(report){
  setReportPeriod(end,n)
  $('reportPeriod')?.focus?.({preventScroll:true})
  return
 }
 range=n
 setDate(end)
 $('reviewPeriod')?.focus?.({preventScroll:true})
}
function drawReviewCalendar(focus){
 const {start,end,edge,single}=periodDraft
 const [min,max]=periodBounds()
 const anchor=periodDraft.month<min?min:periodDraft.month>max?max:periodDraft.month
 periodDraft.month=anchor
 const month=dt(anchor)
 month.setDate(1)
 const first=dayKey(month)
 month.setMonth(month.getMonth()+1);month.setDate(0)
 const lastDay=dayKey(month)
 const entries=new Set(Object.keys(log).filter(k=>done(k.slice(11),k.slice(0,10))).map(k=>k.slice(0,10)))
 const headers=Array.from({length:7},(_,i)=>'<small>'+fmt(shift(first,i-dow(first)),{weekday:'short'})+'</small>').join('')
 const cells=Array.from({length:month.getDate()},(_,i)=>{
  const d=shift(first,i),has=entries.has(d),boundary=d===start||d===end
  const inside=boundary||(!single&&!!end&&start<d&&d<end)
  const endpoint=single?'':d===start&&d===end?L(' 開始日・終了日',' Start and end date'):
   d===start?L(' 開始日',' Start date'):d===end?L(' 終了日',' End date'):''
  const label=dateLabel(d)+endpoint+(has?L(' 記録あり',' with entries'):'')
  const cls=(boundary?'boundary':inside?'within':'')+(has?' logged':'')+
   (!single&&boundary&&d===end&&(d!==start||edge==='end')?' periodEnd':'')
  return btn(i+1,"pickReviewDate('"+d+"')",cls,'id="periodDay'+d+'" aria-describedby="sheetTitle" aria-label="'+label+'" aria-pressed="'+inside+'" '+(d>max||d<min?'disabled':''))
 }).join('')
 const field=(key,title,value)=>{
  const step=key==='start'?(edge==='end'?I('check',14):'1'):'2'
  const text=value?fmt(value,{year:'numeric',month:'short',day:'numeric'}):L('未選択','Not selected')
  return btn('<small><span aria-hidden="true">'+step+'</span>'+title+'</small><b>'+text+'</b>',
   "editPeriodEdge('"+key+"')",'outline '+(key==='end'?'periodEnd':'periodStart'),'aria-pressed="'+(key===edge)+'"')
 }
 const n=periodDays(start,end)
 const apply=btn(n?L(n+'日間を表示','Show '+n+(n===1?' day':' days')):L('期間を表示','Show range'),'applyReviewPeriod()','primary full',n?'':'disabled')
 const heading=edge==='start'?L('開始日を選択','Select start date'):L('終了日を選択','Select end date')
 modal(single?L('日付を選ぶ','Choose date'):heading,`
 ${single?'':'<div class="periodFields">'+field('start',L('開始日','Start date'),start)+field('end',L('終了日','End date'),end)+'</div>'}
 <div class="between">
 ${btn(I('back',18),'moveReviewMonth(-1)','ic','id="prevMonth" aria-label="'+L('前月','Previous month')+'" '+(first<=min?'disabled':''))}
 <b aria-live="polite">${fmt(first,{year:'numeric',month:'long'})}</b>
 ${btn(I('next',18),'moveReviewMonth(1)','ic','id="nextMonth" aria-label="'+L('翌月','Next month')+'" '+(lastDay>=max?'disabled':''))}</div>
 <div class="cal reviewCal">${headers}${'<span></span>'.repeat(dow(first))}${cells}</div>
 <div class="periodKey"><small>${L('記録あり','With entries')}</small>${single?'':'<small>'+L('最長90日間','Up to 90 days')+'</small>'}</div>
 ${single?'':apply}`)
 if(focus)$(focus)?.focus?.({preventScroll:true})
}
// Follow the same order as My questions, independent of today's due dates.
function myQuestionRows(){
 return plan.filter(x=>!x.paused).sort((a,b)=>a.slot-b.slot)
}
function reviewIds(){return myQuestionRows().map(x=>x.id)}
// Order only the supplied subset. Historical prompts stay after the current plan.
function inQuestionOrder(ids){
 const remaining=new Set(ids)
 const active=reviewIds().filter(id=>remaining.delete(id))
 return [...active,...remaining]
}
function reviewItems(){
 const ids=reviewIds(),inUse=new Set(ids)
 const past=recorded(date,range).filter(id=>!inUse.has(id)&&get(id))
 return {ids,past}
}
function trendName(id){return trendNames[id]?E(L(...trendNames[id])):question(id)}
function comparisonOptions(){
 const {ids,past}=reviewItems()
 // Keep selected past questions available when the period changes.
 for(const id of comparison.ids)if(!ids.includes(id)&&!past.includes(id))past.push(id)
 return {ids,past}
}
function trendPicker(){
 const {ids,past}=comparisonOptions(),ds=days(date,range)
 compareDraft=new Set(comparison.ids)
 const option=id=>{
  const n=ds.filter(d=>answeredOn(id,d)).length
  const title=trendName(id)
  const text=title===question(id)?'':question(id)+' · '
  const info='<span>'+title+'<small>'+text+'<span class="trendMeta">'+id+' · '+L('回答 '+n+'日',n+(n===1?' day answered':' days answered'))+'</span></small></span>'
  return `<label class="quickRow" data-prompt="${id}"><input type="checkbox" ${compareDraft.has(id)?'checked':''} onchange="pickComparison('${id}',this.checked)">${info}</label>`
 }
 const group=(label,rows)=>rows.length?'<section class="trendGroup"><h3>'+label+'</h3>'+rows.map(option).join('')+'</section>':''
 modal(L('表示する質問','Prompts to show'),`<div class="comparePicker">
 <label class="searchBox trendSearch">${I('search',17)}
 <input type="search" placeholder="${L('質問文・キーワード・ID','Search by keyword or ID')}" aria-label="${L('質問検索','Search')}" oninput="filterTrends(this.value)"></label>
 <div class="compareActions">
 ${btn(L('すべて選択','Select all'),"selectComparison('all')",'outline')}
 ${btn(L('使用中のみ','Active only'),"selectComparison('active')",'outline',ids.length?'':'disabled')}
 ${btn(L('選択を解除','Clear'),"selectComparison('none')",'link')}</div>
 <div id="trendChoices">
 ${group(L('使用中の質問','Active prompts'),ids)}
 ${group(L('過去の記録','Past entries'),past)}</div>
 <p id="noTrends" hidden>${L('一致する質問はありません。','No matching prompts.')}</p>
 <div class="quickFoot">${btn('','applyComparison()','primary full','id="applyCompare" disabled aria-live="polite"')}</div></div>`)
 updateCompareButton()
}
function filterTrends(query){
 const search=query.trim().toLowerCase()
 let n=0
 for(const group of document.querySelectorAll('#trendChoices .trendGroup')){
  let visible=0
  for(const el of group.querySelectorAll('[data-prompt]')){
   const id=el.dataset.prompt
   el.hidden=!el.textContent.toLowerCase().includes(search)&&!matchesCandidate(id,query)
   if(!el.hidden)visible++
  }
  group.hidden=!visible
  n+=visible
 }
 $('noTrends').hidden=n>0
}
function reviewHeader(){
 const title=L('振り返り','Review')
 const rates=L('質問別の回答率','Response rates')
 const support=btn(I('heart',18)+L('相談先を見る','Get support'),'openScaleSupport()','reviewSupport','aria-haspopup="dialog"')
 if(review===1)return `<div class="between rateNav">${btn(I('back',16)+title,'changeReview(0)','link backPlan')}${support}</div>
 <div class="reviewTitle"><h1>${rates}</h1>${reviewDates()}</div>`
 const tools=review===0?`<div class="dailyTools">${reviewDates()}
 ${btn(I('chart',17)+rates,'changeReview(1)','link ratesLink')}</div>`:checkResources()
 return sectionHeader(title,support,L('振り返りの種類','Review type'),{
  icon:'chart',label:L('日々の記録','Daily records'),action:'changeReview(0)',scalesAction:'changeReview(2)'
 },review===2,tools)
}
function reviewPage(){
 const ds=days(date,range)
 let body
 if(review===1)body=checkInReview(ds)
 else if(review===2)body=scaleHistoryPage()
 else{
  const items=reviewItems()
  comparison??={ids:items.ids,view:'chart'}
  const empty='<div class="empty"><p>'+L('使用中の質問はありません。','No active prompts.')+'</p>'+
   btn(L('質問を選ぶ','Choose prompts'),'openPlan()','primary space')+
   (items.past.length?btn(L('過去の記録を見る','View past entries'),'trendPicker()','outline space'):'')+'</div>'
  body=`<section class="card reviewGraph">
   ${comparison.ids.length?compareHeader(items):''}
   <div class="periodChoice">${rangeTabs()}</div>
   ${comparison.ids.length?compareView(ds):empty}
   </section>`
 }
 return `<div class="review-layout stack${review===1?' ratePage':review===2?' scaleReview':''}">${reviewHeader()}${body}</div>`
}

// Use the schedule in effect on each day. A paused or unscheduled prompt is
// outside the denominator, even if an older answer is still in the diary.
function scheduledIds(ds){
 return new Map(ds.map(d=>[d,new Set(active(d).map(x=>x.id))]))
}
function rateState(id,d,scheduled){
 if((diaryStart&&d<diaryStart)||!scheduled.get(d).has(id))return 'outside'
 const a=last(id,d)
 return !a||a.state==='void'?'missing':a.state
}
function responseStats(id,ds,scheduled=scheduledIds(ds)){
 const count={answered:0,na:0,unknown:0,skip:0,missing:0,outside:0},secs=[]
 for(const d of ds){
  const state=rateState(id,d,scheduled)
  count[state]++
  const a=last(id,d)
  if(state==='answered'&&!a.demo&&Number.isFinite(a.seconds))secs.push(a.seconds)
 }
 const total=count.answered+count.unknown+count.skip+count.missing
 return {...count,total,secs,pct:total?Math.round(100*count.answered/total):null}
}
function rateSummary(s){
 if(!s.total)return L('対象日なし','No eligible days')
 return L('回答 '+s.answered+'日 / '+s.total+'日','Answered '+s.answered+' of '+s.total+(s.total===1?' day':' days'))
}
function rateRow(id,s){
 const bar=s.total?`<span class="rateBar" aria-hidden="true"><i style="width:${100*s.answered/s.total}%"></i></span>`:''
 return btn(`<span class="rateHead"><b>${name(id)}</b><strong>${s.total?s.pct+'%':'—'}</strong>${I('next',17)}</span>
 ${bar}<span class="rateNumbers">${rateSummary(s)}</span>`,
  "rateDetails('"+id+"')",'rateRow','aria-haspopup="dialog" data-rate="'+id+'"')
}
function checkInReview(ds){
 const scheduled=scheduledIds(ds)
 const items=reviewIds().map(id=>({id,stats:responseStats(id,ds,scheduled)}))
 if(!items.length)return `<section class="card emptyRates"><p>${L('使用中の質問はありません。','No active prompts.')}</p>
 ${btn(L('質問を選ぶ','Choose prompts'),'openPlan()','primary space')}</section>`
 return `<section class="card rates">${rangeTabs()}
 <h2>${L('使用中の質問','Active prompts')} <small>${promptCount(items.length)}</small></h2>
 <div class="rateRows">${items.map(x=>rateRow(x.id,x.stats)).join('')}</div></section>`
}
function rateDetails(id){
 const ds=days(date,range),scheduled=scheduledIds(ds)
 const s=responseStats(id,ds,scheduled)
 const labels={...states(),answered:L('回答済み','Answered'),missing:L('未回答','Unanswered'),outside:L('対象外','Not scheduled')}
 const rows=ds.reverse().map(d=>{
  const state=rateState(id,d,scheduled)
  const day=`<span>${dateLabel(d)}</span><span class="rateStatus ${state}">${labels[state]}</span>`
  if(state==='outside'||d<shift(today,-89))return '<div class="rateDay inactive">'+day+'</div>'
  return btn(day+I('next',16),"openRateDay('"+d+"')",'rateDay','aria-label="'+E(dateLabel(d)+' · '+labels[state]+' · '+L('日誌を開く','Open diary'))+'"')
 }).join('')
 const timing=s.secs.length?'<p class="sub">'+L('平均回答時間 '+Math.round(mean(s.secs))+'秒（自分の回答 '+s.secs.length+'件）','Average time '+Math.round(mean(s.secs))+' s ('+s.secs.length+' timed answers)')+'</p>':''
 modal(L('日ごとの回答状況','Daily status'),`<div class="rateDetails">
 <h3>${versioned(id)}</h3>
 <div class="rateBreakdown"><b>${rateSummary(s)}${s.total?' · '+s.pct+'%':''}</b>
 ${s.outside+s.na?'<small>'+L('集計から除外 '+(s.outside+s.na)+'日',(s.outside+s.na)+' days excluded')+'</small>':''}</div>
 ${timing}
 <p class="sub">${L('日付を選ぶと、その日の日誌を開きます。','Choose a date to open that day’s diary.')}</p>
 ${rows}</div>`)
}
function openRateDay(d){
 if(d<shift(today,-89)||d>today)return
 closeSheet();setDate(d);go(0)
}
