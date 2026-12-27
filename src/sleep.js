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
