// Scale schedules are independent of daily prompts and are opt-in per instrument.
const scalePlans=new Map()
function scaleIntervalLabel(n){
 return n===1?L('毎日','Daily'):L(n+'日ごと','Every '+n+' days')
}
function overlapsScale(a,b){
 return a!==b&&moodForms.includes(a)&&moodForms.includes(b)&&(a==='phq4'||b==='phq4')
}
function scheduleClashes(id,plans=scalePlans){
 return [...plans.keys()].filter(other=>overlapsScale(id,other))
}
function validScheduleDay(day){
 return typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&dayKey(dt(day))===day
}
function validSchedule(p){
 return p&&Number.isInteger(p.interval)&&p.interval>0&&p.interval<=365&&validScheduleDay(p.next)&&
  typeof p.time==='string'&&(!p.time||/^([01]\d|2[0-3]):[0-5]\d$/.test(p.time))
}
function storeScalePlan(id,plan,remove=[]){
 for(const key of remove)scalePlans.delete(key)
 if(plan)scalePlans.set(id,plan)
 else scalePlans.delete(id)
}
function latestScaleDay(id){
 return recentForms().find(r=>r.id===id&&!r.demo)?.end
}
function effectiveScaleDay(id){
 const p=scalePlans.get(id)
 if(!p)return null
 if(p.next>today)return p.next
 // A conflicting manual answer or draft makes this questionnaire unavailable today.
 return formConflict(id,today)?shift(today,1):today
}
function dueScales(){
 return Object.keys(scaleDisplay).filter(id=>effectiveScaleDay(id)===today)
}
function advanceScalePlan(id,day){
 const p=scalePlans.get(id)
 if(p)storeScalePlan(id,{...p,next:shift(day,p.interval)})
}
function scheduleDateLabel(day){
 return day===today?L('今日','Today'):fmt(day,{...(day.slice(0,4)!==today.slice(0,4)?{year:'numeric'}:{}),month:'short',day:'numeric'})
}
function scalePlanButton(id){
 const p=scalePlans.get(id)
 const caption=p?L('予定を変更','Edit schedule'):L('予定を設定','Schedule')
 return btn(I('cal',16)+caption,`editScalePlan('${id}')`,'planLink'+(p?' planned':''),`aria-label="${caption} · ${scales[id].name}" aria-haspopup="dialog"`)
}
function scalePlanSummary(id){
 const p=scalePlans.get(id)
 if(!p)return ''
 const day=effectiveScaleDay(id)
 return `<div class="planSummary">${scaleIntervalLabel(p.interval)}<span>${L('次回 ','Next ')}${scheduleDateLabel(day)}</span>${p.time?`<span>${I('clock',14)} ${p.time}</span>`:''}</div>`
}
function editScalePlan(id){
 if(!Object.hasOwn(scales,id))return
 syncDay()
 const p=scalePlans.get(id),interval=p?.interval??(scales[id].days||1)
 const mostRecent=latestScaleDay(id)
 let next=p?effectiveScaleDay(id):mostRecent?shift(mostRecent,interval):today
 if(next<today)next=today
 if(next===today&&formConflict(id,today))next=shift(today,1)
 const clashes=scheduleClashes(id),choices=[1,7,14,28]
 const replace=clashes.map(key=>scales[key].name).join(' / ')
 const title=L('回答スケジュール','Response schedule')
 modal(title,`<form class="scalePlanner stack" onsubmit="event.preventDefault();saveScalePlan('${id}')">
 <div class="plannerTitle">${I(scaleDisplay[id].icon,22)}<div><b>${scaleTitle(id)}</b><small>${scales[id].name} · ${id==='bdsx'?L('今この瞬間','Right now'):L('過去'+scales[id].days/7+'週間','Past '+scales[id].days+' days')}</small></div></div>
 <div class="planFields">
 <label>${L('回答間隔','Repeat')}<select id="planRepeat" onchange="updateScaleFields()">
 ${choices.map(n=>opt(n,scaleIntervalLabel(n),interval)).join('')}${opt('custom',L('日数を指定','Custom interval'),choices.includes(interval)?'':'custom')}</select></label>
 <label id="customRepeat" ${choices.includes(interval)?'hidden':''}>${L('日数（1〜365日）','Days (1–365)')}<input id="planDays" type="number" min="1" max="365" step="1" inputmode="numeric" value="${interval}" required ${choices.includes(interval)?'disabled':''}></label>
 <label>${p?L('次回の回答日','Next date'):L('初回の回答日','First date')}<input id="planDate" type="date" min="${today}" value="${next}" required></label>
 </div>
 <p class="planHint">${L('予定日になると「今日」に表示します。次回は回答した日から数えます。','Appears on Today when due. The next interval starts on the day you answer.')}</p>
 <div class="planChoice">
 <label class="check"><input id="planNotify" type="checkbox" onchange="updateScaleFields()" ${p?.time?'checked':''}><span>${L('画面内で知らせる','In-page reminder')}</span></label>
 <label id="planTimeBox" ${p?.time?'':'hidden'}>${L('時刻','Time')}<input type="time" id="planTime" value="${p?.time||'20:00'}" required ${p?.time?'':'disabled'}></label>
 <small>${L('ページを表示している間のみ、指定時刻に案内します。','Only while this page is visible at the chosen time.')}</small>
 </div>
 <small>${L('体験版の予定は再読み込みで消えます。','Reloading clears demo schedules.')}</small>
 ${clashes.length?`<div class="info">${L('質問が重なるため、設定すると '+replace+' の定期回答はオフになります。回答履歴は残ります。','Due to overlapping questions this replaces the schedule for '+replace+'. Responses are kept.')}</div>`:''}
 <div id="planProblem" role="alert" hidden></div>
 ${btn(clashes.length?L('予定を切り替える','Replace schedule'):p?L('変更を保存','Save changes'):L('予定を設定','Set schedule'),`saveScalePlan('${id}')`,'primary')}
 ${p?btn(L('定期回答をオフにする','Turn off schedule'),`disableScalePlan('${id}')`,'link'):''}
 </form>`)
}
function updateScaleFields(){
 const custom=$('planRepeat').value==='custom'
 $('customRepeat').hidden=$('planDays').disabled=!custom
 $('planTimeBox').hidden=$('planTime').disabled=!$('planNotify').checked
}
function scalePlanError(message){
 const error=$('planProblem')
 error.hidden=false;error.textContent=message
}
function saveScalePlan(id){
 if(!Object.hasOwn(scales,id)||$('sheet').querySelector?.('.scalePlanner button.primary:disabled'))return
 const repeat=$('planRepeat').value
 const plan={interval:Number(repeat==='custom'?$('planDays').value:repeat),next:$('planDate').value,
  time:$('planNotify').checked?$('planTime').value:''}
 const day=dayKey(new Date())
 if(!validScheduleDay(plan.next)||plan.next<day)
  return scalePlanError(L('今日以降の日付を選んでください。','Choose today or a later date.'))
 if($('planNotify').checked&&!plan.time)
  return scalePlanError(L('お知らせの時刻を選んでください。','Choose a reminder time.'))
 if(!validSchedule(plan))
  return scalePlanError(L('間隔は1〜365日の整数で指定してください。','Enter a whole number of days from 1 to 365.'))
 if(plan.next===day&&latestScaleDay(id)===day)
  return scalePlanError(L('今日は回答済みです。明日以降を選んでください。','Already answered today. Choose a later date.'))
 if(plan.next===day&&formConflict(id,day))
  return scalePlanError(L('今日の回答や下書きと重複します。明日以降を選んでください。','Overlaps with an answer or draft today. Choose a later date.'))
 storeScalePlan(id,plan,scheduleClashes(id))
 closeSheet();render()
 toast(plan.next===today?L('「今日」に追加しました','Added to Today'):L('次回の回答日　','Next date: ')+dateLabel(plan.next))
}
function disableScalePlan(id){
 storeScalePlan(id,null)
 closeSheet();render();toast(L('定期回答をオフにしました','Schedule turned off'))
}
function skipScaleOnce(id){
 if(effectiveScaleDay(id)!==today)return
 const next=shift(today,scalePlans.get(id).interval)
 if(!confirm(L(scales[id].name+' を今回は見送りますか？ 次回は'+dateLabel(next)+'です。','Skip '+scales[id].name+' this time? Next: '+dateLabel(next))))return
 storeScalePlan(id,{...scalePlans.get(id),next})
 render();toast(L('次回の回答日　','Next date: ')+dateLabel(next))
}
function todayScales(){
 if(date!==today)return ''
 const ids=dueScales()
 if(!ids.length)return ''
 const rows=ids.map(id=>{
  const f=scales[id],draft=formDrafts.get(id),blocked=draft&&draft.lang!==lang
  const label=draft?L('再開する','Resume'):L('回答する','Answer')
  const step=draft?L('下書き ','Draft ')+formPeriod(draft):f[lang].items.length+L(id==='bdsx'?'項目':'問',' items')
  return `<div class="scaleDue">
  <div><b>${scaleTitle(id)}</b><small>${f.name} · ${step}</small></div>
  ${blocked?`<small>${L('英語表示で再開できます。','Switch to Japanese to resume.')}</small>`:btn(label,`openForm('${id}',today)`,'outline',`aria-label="${f.name} · ${label}"`)}
  <div class="dueActions">${draft?btn(L('下書きを破棄','Discard draft'),`dropDraft('${id}')`,'link'):''}${btn(L('今回は見送る','Skip this time'),`skipScaleOnce('${id}')`,'link')}</div>
  </div>`
 }).join('')
 return `<section class="card dueScales"><div class="dueHeading"><h2>${I('cal',19)}${L('今日の評価尺度','Scales for today')}</h2>${btn(L('予定を変更','Schedules'),'openScaleList()','link')}</div>${rows}</section>`
}
function openScaleList(){
 mode=6;go(1)
}
function checkReminders(time=now()){
 if(document.hidden||$('sheet').open)return
 const scalesDue=dueScales().filter(id=>{
  const p=scalePlans.get(id)
  return p.time===time&&p.notified!==today
 })
 for(const id of scalesDue)scalePlans.get(id).notified=today
 if(scalesDue.length)toast(L('記録の時間です','Time to check in'))
}
