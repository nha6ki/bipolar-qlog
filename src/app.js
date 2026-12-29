'use strict'
const $=s=>document.getElementById(s), L=(ja,en)=>lang==='ja'?ja:en, E=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const paths={
 wallet:'M20 8H5a2 2 0 0 1 0-4h13v4 M3 6v12a2 2 0 0 0 2 2h15V8 M21 11h-5a3 3 0 0 0 0 6h5z M16 14h.5',
 pill:'M4 12 12 4a5.66 5.66 0 0 1 8 8l-8 8a5.66 5.66 0 0 1-8-8Z M8 8l8 8',
 cloud:'M6 19a5 5 0 0 1-.7-9.95A7 7 0 0 1 19 10a4.5 4.5 0 0 1-.5 9H6Z',
 waves:'M2 7Q4.5 4 7 7T12 7T17 7T22 7 M2 12Q4.5 9 7 12T12 12T17 12T22 12 M2 17Q4.5 14 7 17T12 17T17 17T22 17',
 pencil:'M15 5L19 9M4 16L3 21L8 20L21 7Q22 6 21 5L19 3Q18 2 17 3Z',
 reorder:'M4 6H20M4 12H16M4 18H12',
 globe:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18',
 leaf:'M3 21l12-12M6 18Q0 6 20 3Q22 23 6 18Z',
 sparkle:'M10 4Q10 12 2 13Q10 14 10 22Q11 14 18 13Q11 12 10 4ZM19 2V8M16 5H22',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 trend:'M3 4V20H22M6 15L11 10L14 13L21 6',
 print:'M6 8V3H18V8M6 17H3V8H21V17H18M6 14H18V21H6ZM17 11H18',
 shield:'M12 2Q16 5 20 5V11Q20 18 12 22Q4 18 4 11V5Q9 5 12 2M8.5 11.5L11 14L16 9',
 sunset:'M2 17H22M5 21H19M6 17a6 6 0 0 1 12 0M12 3V7M3 8L6 10M18 10L21 8',
 home:'M3 10L12 3 21 10V21H15V14H9V21H3Z',
 list:'M5 3H19V21H5Z M9 8H15 M9 12H15 M9 16H13',
 chart:'M3 3V21H22 M7 16V11 M13 16V5 M19 16V9',
 doc:'M5 2H14L20 8V22H5Z M14 2V8H20 M9 12H16 M9 16H15',
 moon:'M20 15A9 9 0 0 1 9 3A9.5 9.5 0 1 0 20 15Z',
 check:'M5 12L10 17 20 6',add:'M12 4V20M4 12H20',
 lock:'M5 10H19V21H5Z M8 10V7A4 4 0 0 1 16 7V10 M12 15V17',
 arrow:'M4 12H20M14 6L20 12 14 18',next:'M9 5L16 12 9 19',back:'M15 5L8 12 15 19',
 walk:'M14 5A1.6 1.6 0 1 1 14 1.8A1.6 1.6 0 1 1 14 5 M5 13L6 9 12 7 16 12H20 M12 7L10 14 15 17 16 22 M10 14L8 19 4 21',
 sun:'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.4 6.4M17.6 17.6L19 19M5 19L6.4 17.6M17.6 6.4L19 5',
 cal:'M3 5H21V21H3Z M7 3V7 M17 3V7 M3 10H21 M7 14H8M12 14H13M7 17H8',
 x:'M5 5L19 19 M5 19L19 5', clock:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12 M12 7V12L16 14',
 heart:'M12 21L3 12C-2 5 7 0 12 7C17 0 26 5 21 12Z',
 bolt:'M14 2L4 14H11L10 22L20 10H13Z',
 star:'M12 2L15 9 22 10 17 15 18 22 12 18 6 22 7 15 2 10 9 9Z',
 up:'M5 15L12 8 19 15',down:'M5 9L12 16 19 9',save:'M12 3V16M7 11L12 16 17 11M4 16V21H20V16'}
const I=(k,n=20,fill=false)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg>'
const logo='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="512" height="512" aria-hidden="true"><defs><clipPath id="edge"><rect width="120" height="120" rx="26"/></clipPath></defs><g clip-path="url(#edge)"><path fill="var(--sky)" d="M0 0H120V120H0Z"/><circle fill="var(--sun)" cx="39" cy="38" r="24"/><path fill="var(--deep)" d="M0 53C43 79 71 26 120 43V49C73 33 46 86 0 57Z"/><path fill="var(--deep)" d="M0 64C46 92 76 39 120 55V120H0Z"/><path fill="var(--sky)" d="M56 84C77 98 98 80 97 62A23 23 0 1 1 56 84Z"/></g></svg>'
const btn=(text,action,cls='',attrs='')=>'<button type="button" class="'+cls+'" onclick="'+E(action)+'" '+attrs+'>'+text+'</button>',ic=(icon,action,title,dis=false)=>btn(I(icon),action,'ic','aria-label="'+E(title)+'" title="'+E(title)+'" '+(dis?'disabled':'')), opt=(v,name,sel)=>'<option value="'+E(v)+'" '+(String(v)===String(sel)?'selected':'')+'>'+E(name)+'</option>'
const dayKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),dt=d=>new Date(d+'T12:00:00'),shift=(d,n)=>{let a=dt(d);a.setDate(a.getDate()+n);return dayKey(a)},days=(end,n)=>Array.from({length:n},(_,i)=>shift(end,i-n+1))
const fmt=(d,o={month:'short',day:'numeric'})=>dt(d).toLocaleDateString(L('ja-JP','en-US'),o),dow=d=>dt(d).getDay(),dateLabel=d=>fmt(d,{month:'long',day:'numeric',weekday:'short'}),now=()=>new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})
let today=dayKey(new Date()),savedPlans=new Map(),diaryStart=null
let lang='ja',tab=0,date=today,plan,archive,log,favs,custom,serial,range=7,mode=0,review=0,reportSet,reportDays=7,reportedNote='',toastTimer
const map=new Map([...bank,...legacyBank].map(x=>[x.id,x])),get=id=>map.get(id)||custom[id],txt=x=>E(x[lang]),question=id=>txt(get(id).question)
function slots(){return [L('朝','Morning'),L('夜','Evening'),L('随時','Any time'),L('週1回','Weekly')]}
function baseTime(q){return ({'起床後':0,'一日の終わり':1,'今の状態':1,'随時':2,'週1回':3})[q.timing.ja]}
const item=id=>({id,slot:baseTime(get(id)),weekday:dow(today)})
// Keep past sample schedules intact. A fresh daily plan needs no setup.
const starterIds=['SL01','MO01','MO02']
function reset(showExample=false){
 walkthrough=false;sampleNoteActive=false;pendingBed=null
 releasePdf()
 /*DEV*/stopTrial()/*END*/
 comparison=null;compareDraft.clear()
 today=dayKey(new Date());savedPlans.clear();resetPeriodic();diaryStart=null
 search=category='';$('print').innerHTML='';selection=[]
 custom={};serial=0;favs=new Set();log={};reportSet=new Set();autoReportIds.clear();reportDefaultPending=true;includeNote=false;reportedNote=''
 archive=['SL01','SL03','EX01','EN01','MO01','MO02'].map(item);plan=starterIds.map(item)
 range=reportDays=7;date=reportEnd=today;reportMode='summary';review=0;mode=4;resetAdvice()
 if(showExample){diaryStart=shift(today,-55);seedWalkthrough();return}
 /*DEV*/
 days(today,56).forEach((d,i)=>{
  let nums=[6.5,7,8,6,7.5,6.5,7.5],values=[i>=49?nums[i-49]:[6,7,7.5,8,7,6.5,7.5,6][i%8],d+'T'+['07:00','07:45','06:55','07:30','08:00','07:10'][i%6],i%3?'yes':'no',String([3,4,2,3,3,4,3][i%7]),String([1,2,2,1,3,1][i%6]),String([2,2,1,1,2][i%5])]
  archive.forEach(({id},j)=>{if(i===55&&j>=3||i<49&&j>2&&(i+j)%8===1)return
   log[d+'_'+id]=[{state:'answered',v:values[j],at:j<2?'08:10':'19:55',demo:true}]})
 })
 /*END*/
}
function startEmpty(){log={};archive=structuredClone(plan);diaryStart=today}
const hist=(id,d)=>log[d+'_'+id]||[],last=(id,d)=>hist(id,d).at(-1)
function ans(id,d){
 const a=last(id,d)
 return a?.state==='answered'&&eligible(get(id),d)?a.v:null
}
function answeredOn(id,d){return last(id,d)?.state==='answered'&&eligible(get(id),d)}
// Link only when both prompts are due on that date. A new enrollment cannot
// retrospectively make a response given in standalone mode disappear.
function linked(q,d){
 const c=q.condition
 if(!c||last(q.id,d)?.standalone)return false
 const due=id=>planFor(d).some(p=>p.id===id&&scheduledOn(p,d))
 return due(q.id)&&due(c.parent)
}
function standalone(q,d){
 return !linked(q,d)||['skip','unknown','na'].includes(last(q.condition.parent,d)?.state)
}
function eligible(q,d){
 if(standalone(q,d))return true
 const c=q.condition
 if(last(q.id,d)&&!last(c.parent,d)){
  const prior={FI02:'FI01',PS02:'PS01',CP03:'CP01'}[q.id]
  if(prior&&ans(prior,d)==='yes')return true
 }
 return matches(c,ans(c.parent,d))
}
function matches(c,v){
 if(v==null||v===''||Array.isArray(v)&&!v.length)return false
 if(c.operator==='excludes')return ![v].flat().includes(c.value)
 return c.operator==='eq'?v===c.value:Number(v)>=c.value
}
// Freeze the schedule when a day ends so old entries remain editable.
function planFor(d){return d===today?plan:savedPlans.get(d)??archive}
function syncDay(next=dayKey(new Date())){
 if($('sheet').open)return
 const expired=expireBedtime()
 if(next===today){if(expired&&tab===0)render();return}
 const previous=today
 // On resume keep the schedule for intervening dates too. The earliest
 // selectable report ends 89 days ago and can span another 89 days.
 const snapshot=structuredClone(plan)
 const first=shift(next,-178)
 for(let d=previous<first?first:previous;d<next;d=shift(d,1))savedPlans.set(d,snapshot)
 for(const d of savedPlans.keys())if(d<first||d>=next)savedPlans.delete(d)
 /*DEV*/stopTrial()/*END*/;today=next
 if(((tab===0||tab===1)&&date===previous)||date>today||date<shift(today,-89)){
  date=today
 }
 if(reportEnd>today||reportEnd<shift(today,-89)){reportEnd=today;clearScope(true)}
 if(tab===1&&!viewingScales())return
 render()
 if(tab===0)toast(L('日付が変わりました。','The date changed. ')+dateLabel(date))
}
function scheduledOn(x,d){return !get(x.id).merged_into&&!x.paused&&(x.slot!==3||x.weekday===dow(d))}
function active(d){return planFor(d).filter(x=>scheduledOn(x,d)&&eligible(get(x.id),d)).sort((a,b)=>a.slot-b.slot)}
function states(){
 const skip=L('スキップ','Skipped')
 // Read historical codes without offering them as new actions.
 return {skip,unknown:skip,na:L('対象外','Excluded'),void:L('条件外・再回答待ち','Previous answer inactive')}
}
const done=(id,d)=>last(id,d)&&last(id,d).state!=='void'&&eligible(get(id),d)
function unit(q){return inputSpec(q).unit?.[lang]??''}
function signedMood(v){return Number(v)>0?'+'+v:String(v).replace('-','−')}
function display(id,a){
 if(!a)return L('未入力','Not logged')
 if(a.state!=='answered')return states()[a.state]
 let q=get(id),v=a.v
 if(a.absence&&a.absence===q.absence?.code)return q.absence[lang]
 if(id==='MO15')return signedMood(v)+' · '+txt(q.options.find(o=>o.code===v))
 if(id==='SL21'||a.interval)return sleepDisplay(a.interval||v)
 if(id==='SL01')return sleepDuration(Math.round(v*60))+L('（手入力）',' (manual)')
 if(q.detail&&a.detail&&v==='yes')return L('はい','Yes')+' · '+a.detail
 if(q.options.length)return [v].flat().map(v=>[...q.options,...(q.legacy_options||[])].find(o=>o.code===v)?.[lang]||v).join(L('、',', '))
 if(q.answer.ja==='時刻')return v.replace('T',' ')
 return (String(v)+' '+unit(q)).trim()
}
function versioned(id){
 return custom[id]?question(id)+' · '+id:question(id)
}
function name(id){
 let names={MO15:trendNames.MO15,SL21:trendNames.SL21,SL01:trendNames.SL01,SL03:trendNames.SL03,EX01:['外出','Going out'],EN01:['活力','Energy'],MO01:['気分の落ち込み','Low mood'],MO02:['気分の高ぶり','Elevated mood'],AC01:['新しい予定','New plans']}
 return names[id]?L(...names[id]):versioned(id)
}
function toast(s){$('toast').textContent=s;$('toast').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').style.display='none',2700)}
let dirty=false,ending=false,sheetScroll=0
function guardSheet(){
 if(!window.history||window.history.state?.qlogSheet||ending)return
 try{window.history.pushState({qlogSheet:true},'')}catch{} // Some file viewers block history.
}
function closeSheet(){
 endPicker(false);compareDraft.clear();periodDraft=null
 const wasForm=!!$('sheet').querySelector?.('#periodicForm')
 const s=$('sheet')
 dirty=false
 s.close();s.innerHTML=''
 if(window.history?.state?.qlogSheet&&!ending){
  ending=true;window.history.back()
 }
 syncDay()
 if(wasForm){discardUntouchedForms();render()}
}
function resumeSheet(){
 $('discard').hidden=true
 $('sheetBody').hidden=false
 $('sheet').scrollTop=sheetScroll
 $('sheetTitle').focus({preventScroll:true})
}
function requestClose(){
 if(!dirty){closeSheet();return}
 if(!$('discard').hidden){resumeSheet();return}
 sheetScroll=$('sheet').scrollTop
 $('sheetBody').hidden=true
 $('discard').hidden=false
 $('keep').focus()
}
function modal(title,body){
 let s=$('sheet')
 dirty=false
 s.setAttribute('aria-labelledby','sheetTitle')
 s.innerHTML='<div class="dh between"><h2 tabindex="-1" id="sheetTitle">'+title+'</h2>'+ic('x','requestClose()',L('閉じる','Close'))+'</div><div class="inside" id="sheetBody">'+body+'</div>'+
 '<div class="inside" id="discard" hidden><h3>'+L('保存していない変更を破棄しますか？','Discard unsaved changes?')+'</h3><div class="stack">'+
 btn(L('入力に戻る','Keep editing'),'resumeSheet()','primary','id="keep"')+
 btn(L('変更を破棄','Discard changes'),'closeSheet()','outline danger')+'</div></div>'
 if(!s.open){guardSheet();s.showModal()}
 s.scrollTop=0
 $('sheetTitle')?.focus?.({preventScroll:true})
}
function fitSheet(){
 const v=window.visualViewport
 if(!v||v.scale>1.05)return
 const s=$('sheet')
 s.style.setProperty('--view-height',v.height+'px')
 s.style.setProperty('--keyboard',Math.max(0,window.innerHeight-v.height-v.offsetTop)+'px')
 if(s.open&&document.activeElement?.matches('input,textarea,select')){
  document.activeElement.scrollIntoView({block:'nearest'})
 }
}
function bindMobile(){
 const s=$('sheet')
 s.oninput=s.onchange=e=>{if(!picker&&!e?.target?.closest?.('/*DEV*/#deviceChecks,/*END*/.trendSearch,.comparePicker'))dirty=true}
 s.oncancel=e=>{e.preventDefault();requestClose()}
 window.addEventListener('popstate',()=>{
  if(ending){ending=false;if(s.open)guardSheet();return}
  if(s.open){
   requestClose()
   if(s.open)guardSheet()
  }
 })
 window.addEventListener('beforeunload',e=>{
  if(dirty){e.preventDefault();e.returnValue=true}
 })
 window.visualViewport?.addEventListener('resize',fitSheet)
 fitSheet()
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncDay()})
 window.addEventListener('pageshow',()=>syncDay())
 setInterval(()=>{if(!document.hidden)syncDay()},10000)
}
function openReview(){
 review=0
 // Start every visit with the current plan. Filters only affect this visit.
 comparison=null
 go(2)
}
function go(i){/*DEV*/invited=false;/*END*/tab=i;closeSheet();render();scrollTo(0,0)
 const heading=$('app').querySelector?.('h1')
 if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
}
function title(h,p,extra=''){
 const style=tab===1&&mode!==4&&!viewingScales()?'compact':'chapter chapter'+tab
 return `<div class="between title ${style}"><div><h1>${h}</h1>${p?'<p class="sub">'+p+'</p>':''}</div>${extra}</div>`
}
function tabs(arr,n,fn){return '<div class="tabset">'+arr.map((x,i)=>btn(x,fn+'('+i+')',i===n?'on':'','aria-pressed="'+(i===n)+'"')).join('')+'</div>'}
// Shared by Questions and Review. The second choice always refers to scales.
function sectionHeader(heading,action,group,first,selected,controls=''){
 const option=(icon,label,fn,on)=>btn(I(icon,17)+label,fn,on?'on':'','aria-pressed="'+on+'"')
 return `<div class="questionHeader">
 <div class="between planHead"><h1>${heading}</h1>${action}</div>
 <div class="sectionControls">
 <div class="tabset questionSwitch" role="group" aria-label="${group}">
 ${option(first.icon,first.label,first.action,!selected)}
 ${option('doc',L('評価尺度','Assessment scales'),first.scalesAction,selected)}
 </div>${controls}</div></div>`
}
// Only explicit choices override the OS. No diary content belongs in this key.
const themeKey='bql.theme.v1'
const darkScheme=window.matchMedia?.('(prefers-color-scheme: dark)')
function initialTheme(){
 try{
  const saved=window.localStorage?.getItem(themeKey)
  if(saved==='dark'||saved==='light')return saved
 }catch{}
 return null
}
let preferredTheme=initialTheme()
const currentTheme=()=>preferredTheme||(darkScheme?.matches?'dark':'light')
function themeLabel(){
 return currentTheme()==='dark'?L('ライトモードに切り替え','Switch to light mode'):L('ダークモードに切り替え','Switch to dark mode')
}
function themeIcon(){
 return I(currentTheme()==='dark'?'sun':'moon',20)
}
const tabIcon=document.querySelector?.('#tabIcon')
const lightIcon=tabIcon?.getAttribute('href')
function applyTheme(){
 const mode=currentTheme()
 document.documentElement.setAttribute?.('data-theme',mode)
 document.querySelector?.('meta[name="theme-color"]')?.setAttribute('content',mode==='dark'?'#20203b':'#ffffff')
 if(tabIcon)tabIcon.href=mode==='dark'?tabIcon.dataset.dark:lightIcon
 // Update in place so focus, dates, form drafts and the open report survive.
 const button=document.querySelector?.('#themeButton')
 if(button){
  button.title=themeLabel()
  button.setAttribute('aria-label',themeLabel())
  button.innerHTML=themeIcon()
 }
}
function toggleTheme(){
 preferredTheme=currentTheme()==='dark'?'light':'dark'
 applyTheme()
 try{
  const storage=window.localStorage
  storage?.setItem(themeKey,preferredTheme)
 }catch{} // Storage may be unavailable in private browsing or local files.
}
function themeButton(){
 const title=E(themeLabel())
 return btn(themeIcon(),'toggleTheme()','ic themeButton','id="themeButton" aria-label="'+title+'" title="'+title+'"')
}
darkScheme?.addEventListener?.('change',()=>{if(!preferredTheme)applyTheme()})

// Filled silhouettes distinguish the current destination even in monochrome.
const pageMarks={
 home:[
  'M5 4.8H19Q21 4.8 21 7V19Q21 21 19 21H5Q3 21 3 19V7Q3 4.8 5 4.8Z',
  'M3.5 9H20.5M8.4 14.7L11 17.3L15.8 12.5',
  'M7.5 2.4V6.4M16.5 2.4V6.4'
 ],
 list:[
  'M3 10.8C3 5.9 6.8 2.7 12.1 2.7S21.5 6.1 21.5 11C21.5 16 17.7 19.3 12 19.3Q10.5 19.3 9.5 19L4 21.4L5 16.2Q3 14.1 3 10.8Z',
  'M9.4 8.7C9.9 5.5 15 5.7 14.8 8.9C14.7 10.8 12 10.8 12 12.6M12 15.7V15.8'
 ],
 chart:[
  'M3 12.5Q3 11 4.5 11H6Q7.5 11 7.5 12.5V20.5H3ZM9.75 5Q9.75 3.5 11.25 3.5H12.75Q14.25 3.5 14.25 5V20.5H9.75ZM16.5 9Q16.5 7.5 18 7.5H19.5Q21 7.5 21 9V20.5H16.5Z'
 ],
 doc:[
  'M6 2.5H14L20 8.5V19.5Q20 21.5 18 21.5H6Q4 21.5 4 19.5V4.5Q4 2.5 6 2.5Z',
  'M13.5 3V9H19.5M8 13H16M8 17H13.5'
 ]
}
function pageIcon(key,size=23){
 const [body,detail,tabs]=pageMarks[key]
 return `<svg class="pageIcon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
 <path class="pageShape" d="${body}"/>${detail?'<path class="pageDetail" d="'+detail+'"/>':''}${tabs?'<path d="'+tabs+'"/>':''}</svg>`
}

function render(){
 releasePdf()
 document.documentElement.lang=lang
 document.title=L('Bipolar Q-Log｜双極症のセルフ記録・体験版','Bipolar Q-Log | Bipolar mood diary demo')
 const about=L('Bipolar Q-Log のクレジットとライセンス','Bipolar Q-Log credits and licenses')
 const brand='<div class="brand">'+btn(logo+'<span>Bipolar <b>Q-Log</b></span>','openLicenses()','aboutButton','aria-label="'+about+'" title="'+about+'" aria-haspopup="dialog"')+'</div>'
 const languageSwitch=btn(I('globe',17)+L('EN','日本語'),'toggleLang()','language','aria-label="'+L('English','日本語')+'"')
 const pages=[
  ['home',L('今日','Today'),'returnToday()'],
  ['list',L('質問','Questions'),'openPlan()'],
  ['chart',L('振り返り','Review'),'openReview()'],
  ['doc',L('レポート','Report'),'go(3)']
 ]
 const nav=pages.map(([icon,label,action],i)=>
  btn(pageIcon(icon)+label,action,tab===i?'on':'',tab===i?'aria-current="page"':'')
 ).join('')
 const utilities='<div class="flex utilities"><span class="pill demo">'+L('体験版','Demo')+'</span>'+
  themeButton()+languageSwitch+'</div>'
 $('hd').innerHTML='<div class="head">'+brand+(/*DEV*/invited?languageSwitch:/*END*/'<nav aria-label="'+L('メインメニュー','Main menu')+'">'+nav+'</nav>'+utilities)+'</div>'
 renderDemoNotice()
 /*DEV*/if(invited){
  $('app').innerHTML=trialIntro();return
 }/*END*/
 $('app').innerHTML=/*DEV*/trialBar()+/*END*/[todayPage,questionsPage,reviewPage,reportPage][tab]()
 if(tab===1&&mode<3)listQs()
 if(tab!==3)$('print').innerHTML=''
 if(tab===3)reportPreview()
}
function toggleLang(){
 const restore=document.activeElement?.classList?.contains('language')
 const translateMemo=walkthrough&&sampleNoteActive
 /*DEV*/stopTrial()/*END*/;lang=L('en','ja')
 if(translateMemo)reportedNote=sampleMemo()
 render()
 if(restore)$('hd').querySelector('.language')?.focus({preventScroll:true})
}
/*DEV*/
function restart(empty){
 if(!confirm(L('入力内容と予定を消しますか？','Clear entries and schedules on this page?')))return
 reset()
 if(empty)startEmpty();else seedCheckHistory()
 go(0)
}
/*END*/
setInterval(()=>checkReminders(),5000)
const mean=a=>a.reduce((s,n)=>s+n,0)/a.length,number=v=>Number(v.toFixed(2)).toString()
function setDate(d){if(!d||d>today||d<shift(today,-89)){render();return}date=d;render()}
function pastAnswers(list){
 // Keep unconfigured demo entries available for trends and reports.
 // Paused items stay in the plan. Retired custom answers may have left it.
 const scheduled=new Set(list.map(x=>x.id))
 const configured=new Set(planFor(date).map(x=>x.id))
 const other=recorded(date,1).filter(id=>
  !scheduled.has(id)&&!get(id).merged_into&&(configured.has(id)||!last(id,date).demo)
 )
 if(!other.length)return ''
 const title=L('その他の記録','Other entries')
 const note=L('現在の質問設定に含まれていない記録です。回答の進捗には含めません。','These entries are outside the current schedule and don’t count toward your progress.')
 const rows=other.map(id=>btn('<span class="name">'+name(id)+'</span><span class="value">'+E(display(id,last(id,date)).slice(0,30))+'</span>',"edit('"+id+"')",'line')).join('')
 return `<details class="card group"><summary>${title} (${other.length})</summary><p class="sub">${note}</p>${rows}</details>`
}
function openPlan(){mode=4;category=search='';go(1)}
function returnToday(){
 date=today
 go(0)
}
function toggleDates(){
 const panel=$('dates')
 panel.hidden=!panel.hidden
 $('pickDay').setAttribute('aria-expanded',String(!panel.hidden))
}
function datePanel(){
 // Keep week navigation and direct date entry behind the date button.
 const first=shift(today,-89)
 const start=shift(date,-dow(date))
 const controls=ic('back','browseWeek(-1)',L('前週','Previous week'),start<=first)+
  days(shift(start,6),7).map(d=>{
   const has=recorded(d,1).length>0
   const label=dateLabel(d)+(has?L(' 記録あり',' with entries'):'')
   const state=d<first||d>today?'disabled':''
   return btn('<small>'+fmt(d,{weekday:'short'})+'</small><b>'+dt(d).getDate()+'</b><i class="'+(has?'':'blank')+'"></i>',
    "setDate('"+d+"')",date===d?'chosen':'','aria-pressed="'+(date===d)+'" aria-label="'+label+'" '+state)
  }).join('')+ic('next','browseWeek(1)',L('翌週','Next week'),shift(start,6)>=today)
 return `<div class="card datePanel" id="dates" hidden><div class="between wrap">
 <label for="jumpDay">${L('日付を選ぶ','Choose a date')}</label>
 <input id="jumpDay" type="date" value="${date}" max="${today}" min="${first}" onchange="setDate(this.value)"></div>
 <div class="week">${controls}</div></div>`
}
function browseWeek(step){
 const target=shift(date,step*7),first=shift(today,-89)
 setDate(target>today?today:target<first?first:target)
 toggleDates()
 $('pickDay').focus()
}
// The original five starter examples have specific marks. Other questions use their
// primary category, independent of language, schedule, order and answer.
const journalSymbols={
 sleep:'M18.8 15.2A8.9 8.9 0 0 1 8.8 4.1 9.1 9.1 0 1 0 18.8 15.2Z M16.8 2.5Q16.8 6.3 13.3 6.7Q16.8 7.1 16.8 10.9Q17 7.1 20.6 6.7Q17 6.3 16.8 2.5Z',
 low:'M12 3V14M7.6 9.7L12 14.2L16.4 9.7M2.5 16.5Q12 24 21.5 16.5',
 high:'M12 21V10M7.6 14.3L12 9.8L16.4 14.3M2.5 7.5Q12 0 21.5 7.5',
 energy:'M13.6 2L4.8 13.5H11L10.2 22L19.2 10.4H13Z',
 outside:'M19.5 9.8C19.5 15 12 21.7 12 21.7S4.5 15 4.5 9.8A7.5 7.5 0 0 1 19.5 9.8Z M14.7 9.8A2.7 2.7 0 1 1 9.3 9.8A2.7 2.7 0 1 1 14.7 9.8Z',
 focus:'M3 8V5Q3 3 5 3H8M16 3H19Q21 3 21 5V8M21 16V19Q21 21 19 21H16M8 21H5Q3 21 3 19V16M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12Z',
 chat:'M4 17C-1 11 3 3 12 3S25 13 18 18Q14 21 9 19L3 21ZM8 11H8.1M12 11H12.1M16 11H16.1',
 people:'M12 8A3.6 3.6 0 1 1 4.8 8A3.6 3.6 0 1 1 12 8ZM2 20Q2 14 8.4 14T15 20 M15 5Q21 8 15 11.5 M17 14.5Q21.5 15.5 21.5 20',
 work:'M3 7H21V20H3ZM8.5 7V4H15.5V7M3 11Q12 15 21 11M12 12.5V15',
 choice:'M12 21V15Q12 10 5 7M4 12V5H11M19 7L15 11M13 5H20V12',
 phone:'M7 2.5H17Q19 2.5 19 5V19Q19 21.5 17 21.5H7Q5 21.5 5 19V5Q5 2.5 7 2.5ZM10.5 18H13.5',
 meal:'M3 4V8Q3 12 6.5 12T10 8V4M6.5 4V21M19 21V3Q14 6 14 14H19',
 body:'M2 12H7L10 4L14 20L17 12H22',
 flag:'M5 21V4Q8 2 13 4T21 4V14Q18 16 13 14T5 14',
 eye:'M2 12Q12-3 22 12Q12 27 2 12ZM15.2 12A3.2 3.2 0 1 1 8.8 12A3.2 3.2 0 1 1 15.2 12Z'
}
const questionMarks={
 SL01:['sleep','blue'],SL21:['sleep','blue'],SL03:['sunset','gold'],
 MO01:['low','blue'],MO02:['high','rose'],EX01:['outside','plain']
}
const categoryMarks={
 MO:['heart','rose'],AX:['cloud','blue'],EN:['energy','gold'],CO:['focus','plain'],
 SL:['sleep','blue'],RY:['clock','blue'],AC:['cal','plain'],EX:['walk','plain'],
 SP:['chat','blue'],SO:['people','rose'],WK:['work','plain'],DL:['home','gold'],
 IM:['choice','blue'],FI:['wallet','plain'],DG:['phone','blue'],FD:['meal','gold'],
 PH:['body','rose'],ST:['flag','gold'],CP:['leaf','plain'],QL:['star','gold'],
 MD:['pill','blue'],PS:['eye','plain'],RV:['list','plain']
}
function promptIcon(id){
 const [key,tone]=questionMarks[id]||categoryMarks[get(id)?.primary_category]||['pencil','plain']
 const path=journalSymbols[key]||paths[key]
 return `<span class="sym ${tone}" aria-hidden="true"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg></span>`
}
function journalRow({id,slot}){
 const saved=done(id,date)
 let value=saved?display(id,last(id,date)):L('回答する','Answer')
 if(id==='SL21'&&ans(id,date))value=sleepDuration(ans(id,date).minutes)
 if(id==='SL01'&&ans(id,date)!=null)value=sleepDuration(Math.round(ans(id,date)*60))
 if(get(id).answer.ja==='時刻'&&value.startsWith(date))value=value.slice(-5)
 const text=value.length>22?value.slice(0,20)+'…':value
 return btn(`${promptIcon(id)}
 <span class="name">${name(id)}<small>${slots()[slot]}</small></span>
 <span class="value${saved?'':' answerLabel'}">${E(text)}</span>
 ${saved&&last(id,date).state==='answered'?'<span class="checked">'+I('check',14)+'</span>':''}`,"edit('"+id+"')",'line','data-id="'+id+'"')
}
function todayPage(){
 const list=active(date),isToday=date===today,scheduled=todayScales()
 const n=list.filter(x=>done(x.id,date)).length,remaining=list.length-n
 const day=fmt(date,{year:'numeric',month:'short',day:'numeric',weekday:'short'})
 const pick=btn(I('cal',17)+day+I('down',15),'toggleDates()','dateBtn','id="pickDay" aria-controls="dates" aria-expanded="false"')
 let status='',action=''
 if(remaining){
  const left=L('あと'+remaining+'問',remaining+' left')
  const count=n+' / '+list.length+' '+L('問','prompts')
  status=`<div class="dayProgress"><span role="progressbar" aria-label="${count}" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${list.length}"><i style="width:${100*n/list.length}%"></i></span><b>${left}</b></div>`
 }else if(walkthrough&&list.length&&list.every(x=>last(x.id,date)?.demo)){
  status='<b class="flex complete">'+I('check',18)+L('入力例・'+n+'問',n===1?'1 sample answer':n+' sample answers')+'</b>'
 }else if(list.length){
  status='<b class="flex complete">'+I('check')+(scheduled?L('日々の質問は回答済みです','Daily prompts complete'):L('記録が終わりました','Check-in complete'))+'</b>'
 }else{
  status='<p class="noPlan">'+L('この日の質問はありません。','No questions for this day.')+'</p>'
  if(isToday)action=btn(L('質問を選ぶ','Choose prompts'),'openPlan()','primary')
 }
 const guided=walkthrough&&isToday
 const sleepDue=list.some(x=>x.id==='SL01')
 const rows=list.map(x=>{
  if(!isToday||x.id!=='SL01')return journalRow(x)
  return (awaitingWake()?'':journalRow(x))+sleepAction()
 }).join('')+(isToday&&pendingBed&&!sleepDue?sleepAction():'')
 return `<div class="journal stack${guided?' guided':''}">
 <section class="hero">
 <div class="heroDate">${pick}${isToday?'':btn(L('今日へ','Today'),'setDate(today)','link')}</div>
 <h1>${isToday?L('今日の記録','Today'):L('過去の記録','Past entries')}</h1>
 ${status}${action}
 ${guided&&list.length?'<small class="demoHint">'+(remaining?L('未回答の項目は架空の内容で試せます。','Try the remaining prompts with fictional answers.'):L('項目を選ぶと回答を編集できます。','Choose an entry to edit the sample answer.'))+'</small>':''}</section>
 ${datePanel()}
 ${diaryStart&&date<diaryStart?'<p class="info pastNotice">'+L('記録開始前の日です。入力した回答は予定外の記録として残り、回答率には含まれません。','This date precedes the diary. Entries will be marked as unscheduled and excluded from response rates.')+'</p>':''}
 ${rows?'<section class="card group dayList" aria-label="'+L('記録する項目','Check-in prompts')+'">'+rows+'</section>':''}
 ${guided?demoGuide():''}
 ${scheduled}
 ${pastAnswers(list)}</div>`
}
function field(q,v){
 let t=q.answer.ja,spec=inputSpec(q)
 if(spec.kind==='sleep_interval')return sleepFields(v)
 if(q.options.length){
  selection=v==null?[]:[v].flat()
  return diaryChoices(q)+optionalDetail(q,v)
 }
 if(t==='自由記述')return '<textarea id="val" aria-label="'+txt(q.answer)+'" maxlength="'+spec.maxUtf16+'" placeholder="'+L('架空の内容でお試しください','Use fictional entries only')+'">'+E(v??'')+'</textarea>'
 if(t==='時刻'){
  if(spec.sameDay)return '<input type="time" step="60" id="val" aria-label="'+txt(q.answer)+'" value="'+E(v?.startsWith(date+'T')?v.slice(-5):'')+'">'
  const min=spec.earliest?' min="'+shift(date,-1)+'T00:00"':''
  return '<input id="val" aria-label="'+txt(q.answer)+'" type="datetime-local"'+min+' max="'+date+'T23:59" value="'+E(v??'')+'">'
 }
 const {min,max,step}=spec
 return '<input type="number" id="val" aria-label="'+txt(q.values)+'" inputmode="'+(step===1?'numeric':'decimal')+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+E(v??'')+'" placeholder="'+E(unit(q))+'"><small>'+txt(q.values)+'</small>'
}
function paint(q){
 document.querySelectorAll('[data-opt]').forEach(b=>{let on=selection.includes(b.dataset.opt);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);if(b.querySelector('.tick'))b.querySelector('.tick').innerHTML=on?I('check',18):''})
}
function choose(id,code){
 dirty=true
 let q=get(id)
 if(q.absence&&absenceSelected)setAbsence(id,false)
 const exclusive=k=>k==='none'||k==='no_action'
 selection=q.answer.ja!=='複数選択'?[code]:selection.includes(code)?selection.filter(i=>i!==code):exclusive(code)?[code]:[...selection.filter(i=>!exclusive(i)),code]
 if(q.detail)$('extraField').hidden=code!=='yes'
 paint(q)
 updateSaveLabel(id)
}
function updateSaveLabel(id){
 // An edit returns to the list. A new answer can unlock a conditional prompt.
 const value=get(id).answer.ja==='複数選択'?selection:get(id).options.length?selection[0]:$('val')?.value
 const more=!done(id,date)&&planFor(date).some(x=>{
  if(x.id===id||!scheduledOn(x,date)||done(x.id,date))return false
  const q=get(x.id)
  return q.condition?.parent===id&&linked(q,date)?matches(q.condition,value):eligible(q,date)
 })
 $('dailySave').textContent=more?L('保存して次へ','Save & next'):L('保存','Save')
}
function saveDaily(id,state='answered'){
 saveAnswer(id,state,!done(id,date))
}
function edit(id){
 if(id==='SL01'&&date===today&&awaitingWake())return openSleepStep(true)
 const q=get(id),a=last(id,date),prev=hist(id,date)
 absenceSelected=!!(q.absence&&a?.absence===q.absence.code&&standalone(q,date))
 const skipped=['skip','unknown','na'].includes(a?.state)
 modal(dateLabel(date),`<div class="stack"><div class="flex wrap"><span class="pill">${txt(q.category)}</span><small>${inputLabel(q)}</small></div><h3>${question(id)}</h3>
 ${diaryContext(q)}${diaryField(q)}
 ${a&&a.state!=='answered'?'<p class="sub">'+E(display(id,a))+'</p>':''}
 <div class="answerActions">
 <div id="err" class="error" role="alert"></div>
 <div class="saveRow">
 ${skipped?'':btn(L('スキップ','Skip'),"saveDaily('"+id+"','skip')",'link skipAction')}
 ${btn(L('保存','Save'),"saveDaily('"+id+"')",'primary','id="dailySave"')}</div></div>
 ${prev.length?'<details><summary>'+L('保存・訂正履歴','Revision history')+' ('+prev.length+')</summary>'+prev.slice().reverse().map(a=>'<div class="history"><small>'+E(a.at)+'</small><br>'+E(display(id,a))+'</div>').join('')+'</details>':''}</div>`)
 if(q.absence&&!q.options.length&&$('val'))$('val').disabled=absenceSelected
 paint(q);openedAt=Date.now()
 updateSaveLabel(id)
 if($('val'))$('val').oninput=()=>updateSaveLabel(id)
 if($('val'))$('val').onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing&&e.target.type==='number'){
   e.preventDefault();saveDaily(id)
  }
 }
}
function finishAnswer(advance,savedState){
 const next=advance&&active(date).find(x=>!done(x.id,date))
 if(next){
  render();edit(next.id)
  return
 }
 const target=date
 closeSheet();render()
 if(savedState==='skip')toast(L('スキップしました','Skipped'))
 else if(savedState==='answered')toast(fmt(target)+L('の回答をこの画面に保存しました',' · Saved for this session'))
}
function saveAnswer(id,state,advance=false){
 if(state!=='answered'&&state!=='skip')return
 if(state==='skip'){
  const prompt=dirty?L('入力中の内容を破棄して「'+states()[state]+'」にしますか？','Discard your changes and mark this as “'+states()[state]+'”?'):
   last(id,date)?.state==='answered'?L('保存済みの回答をスキップに変更しますか？','Replace your saved answer with a skip?'):''
  if(prompt&&!confirm(prompt))return
 }
 let q=get(id),v=null,extra={}
 if(state==='answered'&&q.condition&&standalone(q,date))extra.standalone=true
 if(state==='answered'&&q.absence&&absenceSelected&&extra.standalone){
  extra.absence=q.absence.code
 }else if(state==='answered'){
 if(id==='SL01'&&$('sleepAuto')?.checked){
  const interval=updateSleep(true);if(!interval)return
  v=interval.minutes/60;extra.interval=interval
 }else if(id==='SL21'){v=updateSleep(true);if(!v)return}
 else if(q.options.length)v=q.answer.ja==='複数選択'?(selection.length?[...selection].sort():null):selection[0]
 else {let e=$('val');if(!e.checkValidity()){e.reportValidity();return}v=e.value.trim();if(e.type==='number'&&v!=='')v=Number(v);if(inputSpec(q).sameDay&&v)v=date+'T'+v}
 if(q.detail&&v==='yes'){
  const input=$('extraValue')
  if(!input.checkValidity()){input.reportValidity();return}
  const text=input.value.trim()
  if(text)extra.detail=text
 }
 if(v==null||v===''){$('err').textContent=L('値を入力するか、回答を選択してください。','Enter a value or select an option.');return}
 }
 commitDailyAnswer(id,state,v,extra,advance)
}
function commitDailyAnswer(id,state,v,extra,advance){
 const old=last(id,date)
 if(old&&old.state===state&&JSON.stringify([v,extra.interval,extra.detail,extra.absence])===JSON.stringify([old.v,old.interval,old.detail,old.absence])){finishAnswer(advance);return}
 const kids=state==='answered'?bank.filter(x=>x.condition?.parent===id&&linked(x,date)&&done(x.id,date)&&!matches(x.condition,v)):[]
 if(kids.length&&!confirm(L('追加質問の回答を履歴だけに残し、集計から外しますか？','Keep follow-up answers in history only and exclude them from summaries?')))return
 // Changes after preview require selection again, including invalidated follow-ups.
 const changedScope=date<=reportEnd&&date>=shift(reportEnd,1-reportDays)&&[id,...kids.map(x=>x.id)].reduce((changed,k)=>reportSet.delete(k)||changed,false)
 const at=dayKey(new Date())+' '+now()
 ;(log[date+'_'+id]??=[]).push({v,state,at,...extra,seconds:Math.round((Date.now()-openedAt)/1000)})
 for(let x of kids)log[date+'_'+x.id].push({state:'void',v:null,at})
 /*DEV*/trialSaved(id,state)/*END*/
 finishAnswer(advance,state)
 if(changedScope)toast(L('変更した項目はレポートで再選択してください。','Reselect changed prompts in your report.'))
}
let search='',category=''
const findPlan=id=>plan.find(x=>x.id===id)
// 0 all, 1 registered, 2 favorites, 4 plan, 5 reorder.
const pageSize=20
let shown=pageSize
function availableQuestions(){return [...Object.values(custom).filter(q=>!q.retired),...bank]}
function viewingScales(){return tab===1&&mode===6}
function questionsPage(){
 if(mode===6)return periodicPage()
 if(mode===4||mode===5)return planPage()
 const back=btn(I('back',16)+L('質問の管理','Manage questions'),'changeMode(4)','link backPlan')
 const categories=new Map(Object.entries(categoryLabels).map(([key,label])=>[key,label[lang]]))
 for(const q of Object.values(custom))if(!q.retired)categories.set(primaryCategory(q),q.category[lang])
 const heading=title(L('質問を追加','Add prompts'),'',btn(I('add',17)+L('自分で作る','Create'),'newQ()','outline mini'))
 const nav=[0,2,1].map(i=>btn([L('すべて','All'),L('登録済み','My list'),L('お気に入り','Favorites')][i],
  'browseFilter('+i+')',i===mode?'on':'','id="browse'+i+'" aria-pressed="'+(i===mode)+'"')).join('')
 return `<div class="journal libraryView">${back}${heading}
 <div class="card"><div class="tools"><label class="searchBox">${I('search',18)}<input type="search" id="search" placeholder="${L('質問文・キーワード・ID','Search by keyword or ID')}" aria-label="${L('質問検索','Search')}" value="${E(search)}" oninput="search=this.value;listQs(true)"></label>
 <select id="cat" aria-label="${L('カテゴリ','Category')}" onchange="category=this.value;listQs(true)">${opt('',L('全カテゴリ','All categories'),category)+[...categories].map(([k,v])=>opt(k,v,category)).join('')}</select></div>
 <div class="tabset filters">${nav}</div>
 <div class="between resultHead"><small id="matches" role="status"></small>${btn(L('絞り込み解除','Clear filters'),'changeMode(mode)','link','id="clearFilters" hidden')}</div>
 <div id="rows"></div></div></div>`
}
function changeMode(m){mode=m;category=search='';shown=pageSize;render();scrollTo(0,0)}
function browseFilter(m){mode=m;shown=pageSize;render();$('browse'+mode)?.focus()}
function listQs(resetPage=false){
 if(resetPage)shown=pageSize
 const key=search.trim().toLowerCase()
 const items=mode===1?plan.map(p=>get(p.id)):availableQuestions()
 const results=items.filter(q=>!q.retired&&(mode!==2||favs.has(q.id))&&(!category||inCategory(q,category))&&
  (!key||diaryMatch(q,key)))
 const viaRelated=q=>!!category&&primaryCategory(q)!==category
 // Surface a specific prompt before pages of category-only matches.
 if(key&&mode!==1){
  const direct=q=>[...(trendNames[q.id]||[]),...Object.values(q.question),diaryTerms[q.id]||''].some(s=>s.toLowerCase().includes(key))
  results.sort((a,b)=>Number(direct(b))-Number(direct(a)))
 }
 const nRelated=results.filter(viaRelated).length
 if(nRelated&&mode!==1)results.sort((a,b)=>Number(viaRelated(a))-Number(viaRelated(b)))
 $('matches').textContent=results.length+L('件',results.length===1?' result':' results')+
  (nRelated?L('（うち関連 '+nRelated+'件）',' · '+nRelated+' related'):'')
 $('clearFilters').hidden=!category&&!search
 const empty=mode===2&&!favs.size?L('星を押すと、ここに質問が表示されます。','Star a prompt to see it here.'):L('一致する質問がありません。','No matching prompts.')
 const limit=category?results.length:shown
 $('rows').innerHTML=results.slice(0,limit).map(q=>{
  const id=q.id,x=findPlan(id),added=x&&!x.paused
  const label=viaRelated(q)?'<b class="relatedMark">'+L('関連','Related')+'</b> '+txt(q.category):txt(q.category)
  const meta=[label,added?describeSlot(x):inputLabel(q),pairedLabel(q)].filter(Boolean).join(' · ')
  const info=btn('<span>'+question(id)+'</span><small>'+meta+'</small>',"config('"+id+"')",'promptInfo','data-info="'+id+'"')
  const star=btn(I('star',19,favs.has(id)),"favorite('"+id+"')",'ic '+(favs.has(id)?'gold':''),'aria-label="'+L('お気に入り','Favorite')+' · '+name(id)+'" aria-pressed="'+favs.has(id)+'"')
  const verb=x?L('再開','Resume'):L('追加','Add')
  const action=added?'<span class="inUse">'+L('使用中','Active')+'</span>':
   btn(verb,"toggleQ('"+id+"')",'mini outline','data-add="'+id+'" aria-label="'+verb+' · '+name(id)+'"')
  return '<div class="libraryRow">'+info+star+action+'</div>'
 }).join('')+(results.length?'':'<div class="empty">'+empty+'</div>')+
 (limit<results.length?btn(L('もっと見る','Show more'),'showMoreQuestions()','outline full'):'')
}
function showMoreQuestions(){
 const previous=shown
 shown+=pageSize;listQs()
 document.querySelectorAll('#rows .promptInfo')[previous]?.focus()
}
function favorite(id){if(favs.has(id))favs.delete(id);else favs.add(id);listQs()}
function move(id,n){
 const x=findPlan(id)
 if(!x||x.paused||Math.abs(n)!==1)return
 const group=plan.filter(p=>!p.paused&&p.slot===x.slot)
 const y=group[group.indexOf(x)+n]
 if(!y)return
 const i=plan.indexOf(x),j=plan.indexOf(y)
 plan[i]=y;plan[j]=x
 render()
 $('reorder'+id)?.focus({preventScroll:true})
}
function addQ(id){
 if(get(id).merged_into)return addQ(get(id).merged_into)
 let x=findPlan(id)
 if(!x){x=item(id);plan.push(x)}
 x.paused=false
 return x
}
function toggleQ(id){
 const p=findPlan(id)
 if(p&&!p.paused)p.paused=true
 else addQ(id)
 const keepOpen=tab===1&&mode===4&&$('pausedList')?.open
 render()
 if(keepOpen&&$('pausedList'))$('pausedList').open=true
 toast(L('質問リストを更新しました','Prompt list updated'))
 return true
}
function pausePrompt(id){
 if(dirty&&!confirm(L('保存していない設定を破棄して休止しますか？','Discard unsaved changes and pause this prompt?')))return
 if(toggleQ(id))closeSheet()
}
function config(id){
 const q=get(id),existing=findPlan(id),p=existing||item(id),c=q.condition
 const inUse=existing&&!p.paused
 const related=relatedLabels(q).map(txt).join(L('、',', '))
 const classification=related?L('主カテゴリ　','Primary · ')+txt(q.category)+'<br>'+L('関連カテゴリ　','Related · ')+related:txt(q.category)
 modal(L('質問の詳細','Prompt details'),`<div class="stack"><small>${id} · ${classification}</small><h3>${question(id)}</h3><div class="info">${inputLabel(q)}　${txt(q.values)}${q.absence?'<br>'+L('単独で使う場合は「'+txt(q.absence)+'」も選べます。','On its own, you can also select “'+txt(q.absence)+'”.'):''}</div>${q.hint?'<small>'+txt(q.hint)+'</small>':''}
 ${c?'<small>'+conditionNote(q)+'</small>':''}
 ${'<label>'+L('回答する時間帯','Schedule')+'<select class="full" id="slot" onchange="weekField()">'+slots().map((s,i)=>opt(i,s,p.slot)).join('')+'</select></label><select class="full" id="wd" aria-label="'+L('曜日','Weekday')+'">'+Array.from({length:7},(_,i)=>opt(i,fmt(shift(today,i-dow(today)),{weekday:'long'}),p.weekday)).join('')+'</select>'}
 ${reportCheckType(id)?'<p class="alert">'+(reportCheckType(id)==='always'?L('レポート出力時に確認します。','You’ll be asked before exporting this item.'):L('記述を詳細版に載せるときに確認します。','You’ll be asked before exporting written answers in a detailed report.'))+'</p>':''}
 ${custom[id]?btn(L('新版を作成','Create revision'),"newQ('"+id+"')",'outline'):''}
 <div class="saveRow">${inUse?btn(L('休止する','Pause'),"pausePrompt('"+id+"')",'link skipAction'):''}
 ${btn(inUse?L('保存','Save'):existing?L('再開','Resume'):L('追加','Add'),"applyQ('"+id+"')",'primary')}</div></div>`)
 weekField()
}
function weekField(){$('wd').hidden=$('slot').value!=='3'}
function applyQ(id){
 const x=addQ(id)
 x.slot=+$('slot').value;x.weekday=+$('wd').value
 closeSheet();changeMode(4)
}
const qqTypes=['二択','5段階','7段階','数値','時刻','時間','単一選択','複数選択','自由記述']
function newQ(old=''){
 if(dirty&&!confirm(L('保存していない設定を破棄しますか？','Discard unsaved settings?')))return
 let q=custom[old],t=q?.answer.ja||'二択'
 modal(L('自分で質問を作る','New custom prompt'),`<form id="newForm" class="stack" onsubmit="createQ(event,'${old}')">
 ${old?'<p class="info">'+L('元の質問は新版に置き換わります。過去の回答は旧版に残ります。','The new version replaces this prompt. Earlier entries stay with the old version.')+'</p>':''}
 <label>${L('質問文','Prompt')}<input id="customName" required maxlength="100" value="${E(q?.question.ja||'')}"></label>
 <label>${L('回答形式','Answer type')}<select id="customType" onchange="customFields()">${qqTypes.map((k,i)=>opt(k,L(k,['Yes or no','5 points','7 points','Number','Date and time','Minutes','Single choice','Multiple choice','Text'][i]),t)).join('')}</select></label>
 <label id="unitBox">${L('単位','Unit')}<input id="customUnit" maxlength="12" value="${E(q?.unit||'')}"></label>
 <label id="choiceBox">${L('選択肢を1行に1つ（2〜12件）','One option per line (2–12)')}<textarea id="customChoices" maxlength="420">${E(q?.options.filter(o=>o.code!=='none').map(o=>o.ja).join('\n')||'')}</textarea></label><div id="err" class="error"></div><button class="primary">${L('質問を作成','Create prompt')}</button></form>`);customFields()
}
function customFields(){let t=$('customType').value;$('unitBox').hidden=t!=='数値';$('choiceBox').hidden=!t.includes('選択')}
function createQ(e,old){
 e.preventDefault();let promptText=$('customName').value.trim(),t=$('customType').value,unit=t==='数値'?$('customUnit').value.trim():'',o=[],tag=t.includes('段階')
 if(!promptText){$('err').textContent=L('質問文を入力してください。','Enter a prompt.');return}
 if(t==='二択')o=get('EX01').options
 if(tag)o=Array.from({length:parseInt(t)},(_,i)=>({code:String(i+1),ja:String(i+1),en:String(i+1)}))
 if(t.includes('選択')){
 let a=$('customChoices').value.split('\n').map(s=>s.trim()).filter(Boolean)
 const multi=t==='複数選択',none={code:'none',ja:'この中にはない',en:'None of these'}
 if(a.length<2||a.length>12||new Set(a).size!==a.length){$('err').textContent=L('異なる選択肢を2〜12件入力してください。','Enter 2–12 distinct options.');return}
 if(multi&&a.some(s=>['該当なし',none.ja,none.en].includes(s))){$('err').textContent=L('「この中にはない」は自動で追加されます。','“None of these” is added automatically.');return}
 o=a.map((s,i)=>({code:String(i+1),ja:s,en:s}));if(multi)o.push(none)
 }
 let id='UQ'+(++serial),aen=['Yes or no','5 points','7 points','Number','Date and time','Minutes','Single choice','Multiple choice','Text'][qqTypes.indexOf(t)]
 custom[id]={id,question:{ja:promptText,en:promptText},answer:{ja:t,en:aen},category:{ja:'自作',en:'Custom'},values:{ja:o.length?o.map(x=>x.ja).join('／'):t==='時間'?'0〜1440分・整数':t==='数値'?'0以上・小数可 '+unit:t,en:o.length?o.map(x=>x.en).join(' / '):t==='時間'?'0–1440 minutes':t==='数値'?'Non-negative '+unit:aen},unit,options:o,timing:{ja:'随時'},confirm_export:true,previous:old}
 let x=addQ(id);if(old){const p=findPlan(old);custom[old].retired=true;plan=plan.filter(x=>x.id!==old);if(p){x.slot=p.slot;x.weekday=p.weekday}}
 changeMode(4);config(id)
}
function recorded(end,n){
 let ds=new Set(days(end,n));return [...new Set(Object.keys(log).filter(k=>ds.has(k.slice(0,10))&&done(k.slice(11),k.slice(0,10))).map(k=>k.slice(11)))]
}
function statValue(id,d){
 let q=get(id),v=ans(id,d);if(v==null)return null
 if(id==='SL21')return v.minutes/60
 if(q.answer.ja==='二択')return v==='yes'?1:0
 if(q.answer.ja.includes('段階')||typeof v==='number')return Number(v)
 return null
}
function bootDemo(query){
 /*DEV*/invited=false;/*END*/tab=0
 /*DEV*/bootTrial(query)/*END*/
 const params=query?new URLSearchParams(query):null
 if(params?.get('lang')==='en')lang='en'
 const empty=/*DEV*/!invited&&!checkMode&&/*END*/params?.get('demo')==='empty'
 reset(/*DEV*/!invited&&!checkMode&&/*END*/!empty)
 if(empty)startEmpty();else seedCheckHistory()
 restoreBedtime()
 // A fresh sample must not complete the night the visitor is still recording.
 const sample=last('SL01',today)
 if(sample?.demo&&pendingBed&&pendingBed.stamp<sample.interval?.wake)delete log[today+'_SL01']
 if(walkthrough)seedSampleReport()
 // Retire only the old schedule key. Never read or persist a schedule.
 try{window.localStorage?.removeItem('bql.scalePlans.v1')}catch{}
 const view=/*DEV*/!invited&&/*END*/params?.get('view')
 if(view==='questions'){
  tab=1;mode=0;shown=pageSize
  const code=params.get('category'),id=params.get('id')
  if(Object.hasOwn(categoryLabels,code))category=code
  if(bank.some(q=>q.id===id))search=id
 }
 if(view==='goals'){tab=1;mode=4}
 if(view==='sleep'){tab=0}
 if(view==='report')tab=3
 if(view==='scales'){tab=1;mode=6}
 if(view==='review'){tab=2;review=0}
 if(view==='history'){tab=2;review=2}
 render()
 if(view==='goals'){
  const key=new URLSearchParams(query).get('topic')
  const index=topicData.findIndex(t=>t.key===key)
  $('topicToggle')?.setAttribute('aria-expanded','true')
  if(index>=0)previewTopic(index)
  else $('goalPicker')?.scrollIntoView?.({block:'start'})
 }
 if(view==='sleep'){edit('SL01');if(!awaitingWake())setSleepMode(true)}
}
applyTheme()
bootDemo(window.location?.search);bindMobile()
