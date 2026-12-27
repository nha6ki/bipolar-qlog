// The diary day is the wake date. Compute wall-clock minutes, independent of host timezone offsets.
function sleepInterval(day,bed,wake){
 const clock=/^(?:[01]\d|2[0-3]):[0-5]\d$/
 if(!clock.test(bed)||!clock.test(wake)||bed===wake)return null
 const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3))
 const start=bed>wake?shift(day,-1):day
 return {bed:start+'T'+bed,wake:day+'T'+wake,minutes:(minutes(wake)-minutes(bed)+1440)%1440}
}
function sleepDuration(m){
 if(m===0)return L('0分','0 min')
 const h=Math.floor(m/60),r=m%60
 return [h?h+L('時間',' h'):'',r?r+L('分',' min'):''].filter(Boolean).join(L('',' '))
}
function sleepDisplay(v){
 const prefix=v.bed.slice(0,10)===v.wake.slice(0,10)?'':L('前日 ','Previous day ')
 return prefix+v.bed.slice(-5)+' → '+v.wake.slice(-5)+L('（',' (')+sleepDuration(v.minutes)+L('）',')')
}
function sleepFields(v){
 const field=(id,label,time,day)=>`<div><label for="${id}">${label}</label>
  <input type="time" id="${id}" step="60" value="${E(time?.slice(-5))}" aria-describedby="${id}Day" oninput="updateSleep()">
  <small id="${id}Day">${day}</small></div>`
 return `<div class="sleepFields">
  ${field('sleepBed',L('就寝時刻','Bedtime'),v?.bed,sleepBedDay(v))}
  ${field('sleepWake',L('起床時刻','Out of bed'),v?.wake,fmt(date)+L('（記録日）',' (entry date)'))}
 </div>
 <div class="sleepResult"><span>${L('睡眠時間の目安','Estimated sleep')}</span>
 <output id="sleepResult" for="sleepBed sleepWake" aria-live="polite">${v?sleepDuration(v.minutes):'—'}</output></div>
 <small>${L('寝床に入ってから出るまでの時間を、起床日に記録します。寝つくまでや途中で起きていた時間も含みます。','Logged on the day you got up. Time in bed includes time spent awake.')}</small>`
}
function sleepBedDay(v){
 if(!v)return L('時刻から日付を判定','Date set from times')
 const start=v.bed.slice(0,10)
 return fmt(start)+(start===date?L('（当日）',' (same day)'):L('（前日）',' (previous day)'))
}
function updateSleep(saving=false){
 const bed=$('sleepBed').value,wake=$('sleepWake').value
 const v=sleepInterval(date,bed,wake)
 $('sleepBedDay').textContent=sleepBedDay(v)
 $('sleepResult').textContent=v?sleepDuration(v.minutes):'—'
 $('err').textContent=bed&&bed===wake?L('就寝と起床が同じ時刻のため、睡眠時間を計算できません。','Identical times cannot determine a duration.'):
  saving&&!v?L('就寝時刻と起床時刻を両方入力してください。','Enter both bedtime and wake time.'):''
 return v
}

// Both paths write a single SL01 revision. Only the time-based path stores the source times.
function sleepEntry(q,v){
 const interval=last(q.id,date)?.interval
 const auto=!!interval||v==null
 const radio=(id,label,on)=>'<label><input type="radio" name="sleepMode" id="'+id+'" '+(on?'checked':'')+' onchange="setSleepMode('+(id==='sleepAuto')+')"><span>'+label+'</span></label>'
 return '<div class="sleepMode">'+radio('sleepAuto',L('時刻から計算','From times'),auto)+radio('sleepManual',L('時間を入力','Enter hours'),!auto)+'</div>'+
  '<div class="sleepPane" id="clockPane" '+(auto?'':'hidden')+'>'+sleepFields(interval)+'</div>'+
  '<div class="sleepPane" id="hourPane" '+(auto?'hidden':'')+'><label for="val">'+L('睡眠時間（時間）','Sleep duration (hours)')+'</label>'+
  '<input type="number" id="val" min="0" max="24" step="0.01" inputmode="decimal" value="'+E(auto?'':v)+'" placeholder="'+L('例：7.5','e.g. 7.5')+'">'+
  '<small>'+L('実際に眠った時間の目安を入力します。7時間30分なら7.5です。','Estimate time asleep. Enter 7.5 for 7 h 30 min.')+'</small></div>'
}
function setSleepMode(auto){
 $('sleepAuto').checked=auto;$('sleepManual').checked=!auto
 $('clockPane').hidden=!auto;$('hourPane').hidden=auto
 $('err').textContent=''
 if(auto)updateSleep()
}

// A bedtime is a draft, never an SL01 answer. Only the local wall-clock minute
// can cross a reload, with explicit consent for this night and this demo mode.
let pendingBed=null
const bedKey=()=>'bql.bedtime.v1.'+(walkthrough?'sample':'empty')
function recentBedtime(stamp){
 if(typeof stamp!=='string'||!/^\d{4}-\d\d-\d\dT([01]\d|2[0-3]):[0-5]\d$/.test(stamp))return false
 const day=dayKey(new Date()),time=now()
 return (stamp.slice(0,10)===day&&stamp.slice(-5)<=time)||
  (stamp.slice(0,10)===shift(day,-1)&&stamp.slice(-5)>time)
}
function restoreBedtime(){
 try{
  const key=bedKey(),stamp=window.localStorage?.getItem(key)
  if(recentBedtime(stamp))pendingBed={stamp,keep:true}
  else if(stamp!=null)window.localStorage.removeItem(key)
 }catch{} // Storage may be disabled. In-memory entry still works.
}
function replaceBedtime(stamp=null,keep=false){
 if(keep||pendingBed?.keep){
  try{
   const store=window.localStorage,key=bedKey()
   const saved=store.getItem(key)
   if((pendingBed?.keep&&saved!==pendingBed.stamp)||(!pendingBed?.keep&&recentBedtime(saved))){
    $('err').textContent=L('別のタブで就寝記録が変更されました。元のタブで確認してください。','Check the bedtime in the other tab first.')
    return false
   }
   if(keep)store.setItem(key,stamp)
   else if(saved===pendingBed?.stamp)store.removeItem(key)
  }catch{
   $('err').textContent=pendingBed?.keep?
    L('一時保存を解除できません。ブラウザーの保存設定を確認してください。','Cannot clear the draft. Check browser storage permissions.'):
    L('一時保存できません。チェックを外すとこの画面で続けられます。','Storage unavailable. Uncheck the box to continue in this tab.')
   return false
  }
 }
 pendingBed=stamp?{stamp,keep}:null
 return true
}
function expireBedtime(){
 if(!pendingBed||recentBedtime(pendingBed.stamp))return false
 if(pendingBed.keep)try{
  const store=window.localStorage,key=bedKey()
  if(store.getItem(key)===pendingBed.stamp)store.removeItem(key)
 }catch{}
 pendingBed=null
 return true
}
function awaitingWake(){
 return pendingBed&&!done('SL01',today)&&(pendingBed.stamp.slice(0,10)<today||pendingBed.stamp.slice(-5)<'12:00')
}
function bedSummary(){
 return fmt(pendingBed.stamp.slice(0,10))+' '+pendingBed.stamp.slice(-5)+L(' 就寝',' · Bedtime')
}
function sleepAction(){
 if(!pendingBed)return '<div class="bedAction">'+btn(I('moon',17)+L('就寝を記録','Log bedtime'),'openSleepStep(false)','bedStart')+'</div>'
 return `<div class="bedAction waiting">
  <div>${btn(E(bedSummary())+I('pencil',15),'openSleepStep(false)','bedEdit','aria-label="'+E(L('就寝を編集','Edit bedtime')+' · '+bedSummary())+'"')}
  <small>${pendingBed.keep?L('ブラウザーに一時保存中','Saved temporarily in this browser'):L('この画面でのみ保持','This page only')}</small></div>
  ${btn(I('sun',17)+L('起床を記録','Log wake time'),'openSleepStep(true)','primary')}</div>`
}
function openSleepStep(waking){
 const day=dayKey(new Date()),previous=shift(day,-1)
 if(waking&&!pendingBed)return
 const title=waking?L('起床を記録','Log wake time'):pendingBed?L('就寝を編集','Edit bedtime'):L('就寝を記録','Log bedtime')
 const start=pendingBed?.stamp||day+'T'+now()
 const dayField=waking?`<p class="info">${E(bedSummary())}</p>`:
  `<div><label for="bedDay">${L('就寝日','Bedtime date')}</label><select id="bedDay">
  ${opt(day,L('今日','Today')+' · '+fmt(day),start.slice(0,10))}
  ${opt(previous,L('昨日','Yesterday')+' · '+fmt(previous),start.slice(0,10))}</select></div>`
 const description=waking?
  `<div class="sleepResult"><span>${L('睡眠時間の目安','Time in bed')}</span><output id="wakeResult" for="stepTime" aria-live="polite"></output></div>
  <small>${L('寝つくまでや途中で起きていた時間も含みます。起床日の記録になります。','Includes time awake in bed. Saved on the day you got up.')}</small>
  ${last('SL01',day)?.demo?'<small>'+L('今日の睡眠の入力例を更新します。','This updates today’s sample sleep entry.')+'</small>':''}`:
  `<label class="keepBed"><input id="bedKeep" type="checkbox" ${pendingBed?.keep?'checked':''}>
  <span>${L('タブを閉じても就寝日時を保持する','Keep bedtime after closing this tab')}</span></label>
  <small>${L('オフの場合は朝までこのページを開いたままにしてください。オンの場合は同じブラウザーで再開できます。共有端末ではオフにしてください。','Leave this page open until morning, or check the box to resume in the same browser. Leave it off on shared devices.')}</small>
  <small>${L('起床の記録・取り消し時、または就寝から24時間後にページを開いたときに削除します。','The draft clears on completion or cancellation, or when the page is active after 24 hours.')}</small>`
 modal(title,`<div class="stack sleepStep">
  ${dayField}
  <div><label for="stepTime">${waking?fmt(day)+L(' の起床時刻',' · Wake time'):L('就寝時刻','Bedtime')}</label>
  <input type="time" id="stepTime" required step="60" value="${waking?now():start.slice(-5)}" ${waking?'oninput="wakePreview()"':''}></div>
  ${description}
  <div id="err" role="alert" class="error"></div>
  <small>${L('架空の時刻でお試しください。','Use fictional times only.')}</small>
  ${btn(L('保存','Save'),waking?'saveWakeTime()':'saveBedtime()','primary')}
  ${!waking&&pendingBed?btn(L('就寝の記録を取り消す','Discard bedtime'),'cancelBedtime()','link danger'):''}</div>`)
 openedAt=Date.now()
 if(waking)wakePreview()
}
function saveBedtime(){
 const stamp=$('bedDay').value+'T'+$('stepTime').value
 if(!recentBedtime(stamp)){
  $('err').textContent=L('現在までの24時間以内の就寝日時を入力してください。','Enter a bedtime within the past 24 hours.')
  return
 }
 if(!replaceBedtime(stamp,$('bedKeep').checked))return
 closeSheet();render()
 toast(L('起きたら「起床を記録」を選んでください。','Choose “Log wake time” when you get up.'))
}
function cancelBedtime(){
 if(!confirm(L('就寝の記録を取り消しますか？','Discard this bedtime?'))||!replaceBedtime())return
 closeSheet();render()
}
function wakePreview(){
 const wake=$('stepTime').value,stamp=pendingBed.stamp
 const v=sleepInterval(today,stamp.slice(-5),wake)
 const error=dayKey(new Date())!==today?L('日付が変わりました。閉じて開き直してください。','The date changed. Close and reopen this dialog.'):
  wake>now()?L('未来の時刻は入力できません。','Choose a time up to now.'):
  v?.bed!==stamp?L('就寝より後で、24時間以内の起床時刻を入力してください。','Enter a wake time after bedtime and less than 24 hours later.'):''
 $('err').textContent=error
 $('wakeResult').textContent=error?'—':sleepDuration(v.minutes)
 return error?null:v
}
function saveWakeTime(){
 const v=wakePreview()
 if(!v)return
 const prior=last('SL01',today)
 if(prior?.state==='answered'&&!prior.demo&&!confirm(L('今日の睡眠記録を更新しますか？','Update today’s sleep entry?')))return
 if(!replaceBedtime())return
 date=today
 commitDailyAnswer('SL01','answered',v.minutes/60,{interval:v},false)
}
