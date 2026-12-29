// A single selection and snapshot feed the screen, print and PDF paths.
let includeNote=false,sampleNoteActive=false
let reportEnd,reportMode='summary'
function editReportMemo(value){
 if(value===reportedNote)return
 sampleNoteActive=false
 reportedNote=value
 if(includeNote){
  includeNote=false
  $('includeMemo').checked=false
  toast(L('メモを下書きに戻しました。掲載するには再選択してください。','Note moved to drafts. Select it again to include it.'))
  reportPreview()
 }else{
  $('memoState').textContent=value.trim()?L('下書き','Draft'):''
 }
 $('includeMemo').disabled=!value.trim()
}
// Initialize each new range once. An explicit clear must survive navigation.
let reportDefaultPending=true
// Drop an automatic pick when its prompt leaves the active plan. Keep manual choices.
const autoReportIds=new Set()
function clearScope(useDefaults=false){
 reportDefaultPending=useDefaults
 autoReportIds.clear()
 releasePdf()
 reportSet.clear();reportScaleIds.clear();reportMode='summary'
 includeNote=false
 $('print').innerHTML=''
}
function reportIds(){return inQuestionOrder(recorded(reportEnd,reportDays))}
function selectedReport(){return reportIds().filter(id=>reportSet.has(id))}
// The report summarizes the whole period. Keep ordinary review captions independent.
function reportStats(id,ds,kind,scheduled){
 const stats=series(id,ds)
 const rate=responseStats(id,ds,scheduled)
 stats.coverage=rateSummary(rate)
 const additional=stats.n-rate.answered
 if(additional>0)stats.extraCoverage=L('予定外の記録 '+additional+'日','Unscheduled: '+additional+(additional===1?' day':' days'))
 if(kind==='ordinal'&&stats.n){
  const values=stats.a.filter(v=>v!=null)
  if(values.length)return {...stats,head:L('最小 – 最大','Min – max'),value:id==='MO15'?signedMood(Math.min(...values))+L(' 〜 ',' to ')+signedMood(Math.max(...values)):Math.min(...values)+' – '+Math.max(...values)+' / '+stats.hi}
 }
 return stats
}
function reportSnapshot(){
 const ds=days(reportEnd,reportDays)
 const scheduled=scheduledIds(ds)
 const groups=selectedReport().map(id=>{
  const q=get(id),kind=inputSpec(q).kind
  return {id,label:q.question[lang]+(custom[id]?' · '+id:''),kind,
   stats:reportStats(id,ds,kind,scheduled),trend:comparisonSeries(id,ds),rows:dailyRows(id,ds),
   sleepClock:id==='SL01'?sleepClockData(ds):null}
 })
 const note=includeNote&&reportedNote.trim()?reportedNote:''
 const selected=eligibleForms(ds).filter(x=>reportScaleIds.has(x.id))
 const supplements=selected.map(({label,detail})=>({label,detail}))
 return {ds,groups,note,supplements,scaleTrends:reportScaleSeries(selected),period:ds[0]+' – '+reportEnd,rows:groups.reduce((n,g)=>n+g.rows.length,0)}
}
function reportCounts(r,paper=false){
 const n=r.groups.length,m=r.rows,k=r.supplements.length,parts=[]
 if(n)parts.push(n+L('項目',n===1?' prompt':' prompts')+(paper?'  /  ':L('・',' · '))+m+L(paper?'件':'件の記録',m===1?' entry':' entries'))
 if(k)parts.push(L('評価尺度 '+k+'件',k+(k===1?' scale result':' scale results')))
 return parts.join(' · ')||(r.note?L('相談メモ','Discussion note'):'')
}
function reportPeriod(){
 const start=shift(reportEnd,1-reportDays),format=d=>fmt(d,{year:'numeric',month:'numeric',day:'numeric'})
 const label=format(start)+(reportDays===1?'':' – '+format(reportEnd))
 return `<section class="reportPeriod" aria-label="${L('対象期間','Date range')}">
 <div class="reviewDates">
 ${btn(I('cal',17)+label+I('down',16),'reviewCalendar(true)','outline','id="reportPeriod" aria-haspopup="dialog" aria-label="'+L('期間を指定','Choose date range')+' · '+label+'"')}
 ${reportEnd===today?'':btn(L('今日まで','End today'),'setReportPeriod(today,reportDays)','link')}
 </div>
 ${tabs(reviewRanges.map(n=>n+L('日',' days')),reviewRanges.indexOf(reportDays),'changeReport')}
 </section>`
}
function setReportPeriod(end,n){
 if(!Number.isInteger(n)||n<1||n>90||end>today||end<shift(today,-89)||reportEnd===end&&n===reportDays)return
 const changed=reportSet.size||reportScaleIds.size||includeNote
 if(changed&&!confirm(L('期間を変更すると、使用中の質問だけを選択し、評価尺度は全解除します。メモは下書きに戻ります。変更しますか？','Change the date range? Only active daily prompts will be selected, all assessment scales cleared and your note kept as a draft.')))return
 reportDays=n;reportEnd=end;clearScope(true);render()
 $('reportPeriod')?.focus?.({preventScroll:true})
}
function changeReport(i){setReportPeriod(reportEnd,reviewRanges[i])}
function reportChoices(active,other){
 const ds=days(reportEnd,reportDays)
 const choice=id=>{
  const count=ds.filter(d=>done(id,d)).length
  return `<label class="check diaryPick"><input type="checkbox" onchange="toggleReport(this,'${id}')" ${reportSet.has(id)?'checked':''}>
  <span>${name(id)}${reportCheckType(id)?' <small hidden class="pill demo" data-export-check="'+id+'">'+L('要確認','Confirm')+'</small>':''}</span>
  <small>${count+L('件',count===1?' entry':' entries')}</small></label>`
 }
 if(!active.length&&!other.length)return `<p class="sub">${L('この期間に日々の記録はありません。','No daily entries in this period.')}</p>`
 const past=other.map(choice).join('')
 return active.map(choice).join('')+(other.length?
  `<details class="pastPicks" ${other.some(id=>reportSet.has(id))?'open':''}>
  <summary>${L('現在使っていない質問','Inactive prompts')}<small id="pastCount"></small>${I('down',16)}</summary>${past}</details>`:'')
}
function bulkReport(all){
 reportDefaultPending=false
 autoReportIds.clear()
 if(all)for(const id of reportIds())reportSet.add(id)
 else reportSet.clear()
 render()
 $(all?'allReport':'clearReport')?.focus?.({preventScroll:true})
}
function bulkScales(all){
 reportScaleIds.clear()
 if(all)for(const id of reportScaleCounts().keys())reportScaleIds.add(id)
 render()
 $(all?'allScales':'clearScales')?.focus?.({preventScroll:true})
}
function reportBulkHeader(isScale,empty=false){
 const title=isScale?L('評価尺度','Assessment scales'):L('日々の記録','Daily entries')
 const labelId=isScale?'reportScalesTitle':'reportDailyTitle'
 const action=isScale?'bulkScales':'bulkReport',suffix=isScale?'Scales':'Report'
 const control=(all,label)=>btn(label,action+'('+all+')','link','id="'+(all?'all':'clear')+suffix+'"'+(empty?' disabled':''))
 return `<div class="between reportBulk">
 <h2 id="${labelId}" class="flex">${I(isScale?'chart':'list',21)}${title}</h2>
 <div role="group" aria-labelledby="${labelId}">
 ${control(true,L('全選択','Select all'))}
 ${control(false,L('全解除','Clear all'))}</div></div>`
}
// The legacy Android backup format marks every custom prompt. Use its actual type.
function reportCheckType(id){
 const q=get(id)
 if(!custom[id]&&q.confirm_export)return 'always'
 return q.answer.ja==='自由記述'||q.detail==='text'?'written':''
}
function checkReportAnswer(id,a,detailed){
 if(a?.state!=='answered'||a.absence)return false
 const type=reportCheckType(id)
 if(type==='always')return true
 if(!detailed||type!=='written')return false
 return get(id).detail==='text'?a.v==='yes'&&!!a.detail:!!a.v
}
function approveReport(snapshot,detailed){
 const labels=[]
 for(const {id,rows} of snapshot.groups){
  if(!rows.some(({a})=>checkReportAnswer(id,a,detailed)))continue
  const label=get(id).question[lang]+(custom[id]?' · '+id:'')
  labels.push('・'+label+(get(id).detail==='text'?L('（記述を含む）',' (including written details)'):''))
 }
 if(!labels.length)return true
 const heading=L('次の項目をレポートに含めて出力しますか？','Include these items in the exported report?')
 return confirm([heading,...labels].join('\n'))
}
function reportPage(){
 const ids=reportIds(),counts=reportScaleCounts()
 const current=new Set(reviewIds())
 const active=ids.filter(id=>current.has(id)),other=ids.filter(id=>!current.has(id))
 for(const id of autoReportIds)if(!current.has(id)){
  reportSet.delete(id)
  autoReportIds.delete(id)
 }
 if(reportDefaultPending&&active.length){
  reportDefaultPending=false
  for(const id of active)if(!reportSet.has(id)){reportSet.add(id);autoReportIds.add(id)}
 }
 return title(L('診察用レポート','Appointment report'),L('診察で見せたい記録を選ぶと、プレビューが更新されます。','Select entries to update the report preview.'))+`
 <div id="reportEditor" role="region" aria-label="${L('掲載する記録の選択','Report selection')}" tabindex="-1">${reportPeriod()}</div>
 <div class="cols reportLayout">
 <section class="card reportSetup${ids.length+counts.size>9?' manyPicks':''}">
 ${reportBulkHeader(false,!ids.length)}
 ${btn(I('doc',17)+L('プレビューを見る','View preview'),"jumpReport('previewCard')",'secondary reportJump','id="reportJump" hidden')}
 <div class="diaryPicks">${reportChoices(active,other)}</div>
 ${appendixOptions(counts)}
 <details class="reportFold" ${reportedNote?'open':''}>
 <summary>${I('pencil',19)}${L('相談メモ','Discussion note')}<small id="memoState" role="status"></small>${I('down',18)}</summary>
 <textarea aria-label="${L('相談メモ','Discussion note')}" id="memo" aria-describedby="memoHint" oninput="editReportMemo(this.value)" maxlength="500" placeholder="${L('例：朝起きる時間について相談したい（架空の内容のみ）','Example: Discuss wake-up times (fictional entries only)')}">${E(reportedNote)}</textarea>
 <small id="memoHint">${L('メモを編集した後は、掲載するか選び直してください。','After editing, select the note again to include it.')}</small>
 <label class="check"><input type="checkbox" id="includeMemo" ${reportedNote.trim()?'':'disabled'} onchange="includeNote=this.checked;reportPreview()" ${includeNote?'checked':''}><span>${L('このメモをレポートに載せる','Include this note in the report')}</span></label>
 </details>
 </section>
 <section class="card reportOutput" id="previewCard" tabindex="-1" aria-labelledby="reportPreviewTitle">
 <div class="between"><h2 class="flex" id="reportPreviewTitle">${I('doc',21)}${L('PDFプレビュー','PDF preview')}</h2>
 ${btn(L('選択に戻る','Edit selection'),"jumpReport('reportEditor')",'link returnReport')}</div>
 <div role="status" id="exportSummary"></div>
 <div id="pdfFormat" hidden><label for="pdfMode">${L('PDF形式','PDF format')}</label><select id="pdfMode" aria-describedby="pdfScope" onchange="reportMode=this.value;reportPreview()"><option value="summary">${L('要約版','Summary')}</option><option value="detail" ${reportMode==='detail'?'selected':''}>${L('詳細版','Detailed')}</option></select></div>
 <p class="sub" id="pdfScope" aria-live="polite"></p>
 <div class="exports" id="exportButtons">${btn(I('save',17)+L('PDF保存','Save PDF'),'savePdf()','primary','id="pdf"')}${btn(I('print',17)+L('印刷','Print'),'printReport()','outline','id="printButton"')}</div>
 <small id="exportHint"></small>
 <div id="preview"></div>
 </section></div>`
}
function jumpReport(id){
 const target=$(id)
 target.focus({preventScroll:true});target.scrollIntoView({block:'start'})
}
function toggleReport(box,id){
 autoReportIds.delete(id)
 reportDefaultPending=false
 if(box.checked)reportSet.add(id)
 else reportSet.delete(id)
 reportPreview()
}
function reportPreview(){
 const r=reportSnapshot(),empty=!r.rows&&!r.note&&!r.supplements.length
 $('pdfFormat').hidden=!r.rows&&!r.supplements.length
 if($('pdfFormat').hidden)$('pdfMode').value=reportMode='summary'
 const detail=$('pdfMode').value==='detail'
 for(const badge of document.querySelectorAll('[data-export-check]')){
  const id=badge.dataset.exportCheck
  badge.hidden=!r.ds.some(d=>done(id,d)&&checkReportAnswer(id,last(id,d),detail))
 }
 const hasText=r.groups.some(g=>g.kind==='text'||get(g.id).detail)
 $('pdfScope').hidden=!hasText
 $('pdfScope').textContent=!hasText?'':detail?
  L('選んだ質問の自由記述や任意の詳細も掲載します。','Includes written answers and optional details for selected prompts.'):
  L('質問の自由記述や任意の詳細は掲載しません。','Written answers and optional details are omitted.')
 $('pdf').disabled=$('printButton').disabled=true
 $('exportButtons').hidden=$('exportHint').hidden=$('exportSummary').hidden=empty
 $('clearReport').disabled=!r.groups.length
 if($('clearScales'))$('clearScales').disabled=!r.supplements.length
 $('reportJump').hidden=empty
 $('print').innerHTML=''
 const active=new Set(reviewIds()),past=r.groups.filter(g=>!active.has(g.id)).length
 const marked=n=>n?L(n+'件選択',n+' selected'):''
 if($('pastCount'))$('pastCount').textContent=marked(past)
 $('memoState').textContent=r.note?L('掲載する','Included'):reportedNote.trim()?L('下書き','Draft'):''
 $('exportSummary').textContent=reportCounts(r)+(r.note&&(r.rows||r.supplements.length)?L(' · 相談メモ',' · Note'):'')
 $('exportHint').textContent=L('保存したPDFは端末に残ります。','Saved PDFs remain on your device.')
 if(!empty){showReportPdf(r);return}
 releasePdf()
 $('preview').innerHTML=`<div class="previewPlaceholder" role="status">
 <div class="paperIcon">${I('doc',41)}</div><b>${L('まだ内容が選ばれていません','Nothing selected yet')}</b>
 <p>${L('選んだ内容がここに表示されます。','Your selections will appear here.')}</p></div>`
}
function deliver(blob,ext,filename){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob)
 a.download=filename||'QLog-demo-'+reportEnd+'-'+reportDays+'d.'+ext
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
