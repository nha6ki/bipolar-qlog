import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'

const html = fs.readFileSync('.dev/index.html','utf8')
const style = html.split('<style>')[1].split('</style>')[0]
assert(style.startsWith(':root{') && style.includes('.quickSheet{') && !style.includes('function '),'Check bundled stylesheet')
const source = html.split('<script>')[1].split('</script>')[0]
const fields = new Map()
const element = id => {
  if (!fields.has(id)) fields.set(id, {style:{},innerHTML:'',value:'',focus(){},hidden:true,close(){this.open=false},showModal(){this.open=true},setAttribute(){},checkValidity(){return true}})
  return fields.get(id)
}
const document = {addEventListener(){},getElementById:element,documentElement:{},querySelectorAll:()=>[],createElement:tag=>tag==='canvas'?{
 getContext:()=>({scale(){},fillRect(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},arc(){},fill(){},stroke(){},measureText:t=>({width:t.length*8})}),
 toDataURL:()=>'data:image/jpeg;base64,/9j/2Q=='
}:({click(){}})}
const context = {
  document,assert,console,window:{addEventListener(){}},setInterval(){},setTimeout(){},clearTimeout(){},confirm:()=>true,
  structuredClone,scrollTo(){},Blob,atob,TextEncoder,URL:{createObjectURL(){return 'demo'}}
}

function checks(){
  let handlers = 0
  function scan(){
    for (let id of ['hd','app','sheet','preview','rows','pickerBody']) {
      const html = $(id).innerHTML
      for(const [,code] of html.matchAll(/\son\w+="([^"]*)"/g)){
        new Function('event',code.replaceAll('&gt;','>').replaceAll('&lt;','<').replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&amp;','&'))
        handlers++
      }
    }
  }
  assert.equal(bank.length,264)
  assert.deepEqual(bank.filter(q=>q.confirm_export).map(q=>q.id).sort(),['FI02','IM08','IM09'])
  assert(!['AX10','EX08','IM10'].some(get))
  assert.equal(new Set(bank.map(q=>q.category.ja)).size,23)
  for(lang of ['ja','en']){
    for(tab of [0,1,2,3]){ render();scan() }
    tab=1
    for(mode of [0,1,2,4,5]){render();scan()}
    previewTopic(0);scan();prefs.goals=new Set(goals.keys());updatePicker();scan()
    closeSheet();reset()
    $('rows').innerHTML=''
    for(review of [0,1]){tab=2;render();scan()}
    rateDetails("MO01");scan();closeSheet()
    tab=0;render()
    newQ();scan();closeSheet();openChecks();scan()
    for(let q of bank){
      assert(q.question[lang]&&q.answer[lang])
      assert(Number.isInteger(baseTime(q)),q.id)
      edit(q.id);scan()
      assert(!/undefined|NaN/.test($('sheet').innerHTML),q.id)
      config(q.id);scan()
      assert(!/undefined|NaN/.test($('sheet').innerHTML),q.id)
    }
  }
  console.log('PASS bilingual render and handler syntax',handlers)
  lang='ja';reset()
  assert.equal(days(today,56).filter(d=>recorded(d,1).length).length,56)
  assert.equal(active(today).filter(x=>done(x.id,today)).length,1)
  for(let q of bank.filter(q=>q.condition)){
    reset();addQ(q.id)
    const {parent,operator}=q.condition
    assert(eligible(q,today));addQ(parent)
    function answer(yes){
      if(operator==='excludes')selection=[yes?'1':q.condition.value]
      else if(operator==='eq')selection=[yes?'yes':'no']
      else { $('val').type='number';$('val').value=yes?'1':'0' }
      saveAnswer(parent,'answered')
    }
    assert(!eligible(q,today))
    answer(true);assert(eligible(q,today))
    log[today+'_'+q.id]=[{state:'answered',v:q.options[0]?.code??1}]
    assert(recorded(today,7).includes(q.id))
    answer(false);assert(!eligible(q,today))
    assert(!recorded(today,7).includes(q.id))
    answer(true);assert(!done(q.id,today))
    assert.equal(hist(q.id,today).length,2)
  }
  console.log('PASS correction and reactivation for 5 optional conditions')
  reset()
  $('val').value='0';$('val').type='number';saveAnswer('SL01','answered')
  assert.equal(statValue('SL01',today),0)
  saveAnswer('SL01','skip');assert.equal(statValue('SL01',today),null)
  reset();selection=["3"];saveAnswer("EN01","answered");reportPreview();assert($('pdf').disabled&&$('printButton').disabled)
  reportSet.add('EN01');reportedNote='<i>memo</i>';includeNote=true;reportPreview()
  assert($('preview').innerHTML.includes('&lt;i&gt;memo&lt;/i&gt;'))
  assert(!$('preview').innerHTML.includes(question('SL01')))
  assert.deepEqual(reportSnapshot().groups.map(g=>g.id),['EN01']);assert.equal(reportSnapshot().rows,7)
  reset();assert.equal(reportSet.size,0);assert.equal(reportedNote,'')
}
vm.runInNewContext(source+'\n;('+checks.toString()+')()',context)
console.log('PASS zero vs missing, report opt-in, report scope and reset')
function dailyChecks(){
 const day=today
 for(lang of ['ja','en']){
  reset();log={};tab=0
  assert(reviewPage().includes(L('未回答','Unanswered')))
  assert(!reviewPage().includes('class="comparePlot"'))
  edit('SL01');$('discard').hidden=true
  $('val').type='number';$('val').value='6.25'
  $('sheet').oninput();requestClose()
  assert($('sheet').open&&!$('discard').hidden)
  assert(!done('SL01',day))
  resumeSheet();assert.equal($('val').value,'6.25')
  saveAnswer('SL01','answered',true)
  assert.equal(ans('SL01',day),6.25)
  assert($('sheet').innerHTML.includes(question('MO01')))
  requestClose();assert(!$('sheet').open)
  assert(todayPage().includes("edit(&#39;MO01&#39;)"))
  assert(active(day).find(x=>!done(x.id,day)).id==='MO01')
  edit('SL01');$('val').value='0';$('sheet').oninput()
  requestClose();closeSheet()
  assert.equal(ans('SL01',day),6.25)
  edit('SL01');$('val').value='7';saveAnswer('SL01','answered')
  assert.equal(hist('SL01',day).length,2)
  assert.equal(ans('SL01',day),7)
  reset()
 }
 console.log('PASS empty history, resume, save and next, discard, correction in both languages')
 reset();tab=0
 const tomorrow=shift(day,1)
 addQ('AC01')
 edit('AC01');syncDay(tomorrow);assert.equal(today,day)
 $('val').type='number';$('val').value='2';saveAnswer('AC01','answered')
 reportSet.add('SL01')
 syncDay(tomorrow)
 assert.equal(date,tomorrow);assert.equal(reportEnd,day);assert.equal(reportSet.size,1)
 assert(!done('AC01',tomorrow));assert.equal(ans('AC01',day),2)
 findPlan('AC01').paused=true
 assert(active(day).some(x=>x.id==='AC01'))
 assert(!active(tomorrow).some(x=>x.id==='AC01'))
 reset();tab=3;reportSet.add('SL01');syncDay(tomorrow)
 assert.equal(date,day);assert(reportSet.has('SL01'))
 reset();assert.equal(savedPlans.size,0)
 console.log('PASS rollover, prompt snapshot, report period, reset')
}
vm.runInNewContext('('+dailyChecks.toString()+')()',context)

// Cross midnight with a real simulated clock, including save and sheet close.
function midnightCheck(){
 const original=today
 tab=0;log={};addQ('AC01')
 edit('AC01')
 clock.advance()
 syncDay()
 assert.equal(today,original)
 $('val').type='number';$('val').value='3'
 saveAnswer('AC01','answered')
 assert.equal(ans('AC01',original),3)
 assert.equal(today,'2027-01-01')
 assert.equal(date,today)
 assert.equal(ans('AC01',today),null)
 assert.equal(last('AC01',original).at,'2027-01-01 00:01')
 assert(active(original).some(x=>x.id==='AC01'))
 console.log('PASS Dec 31 to Jan 1 during an edit, original answer day, actual save timestamp')
}
let stamp=new Date(2026,11,31,23,59).valueOf()
class Clock extends Date {
 constructor(...args){super(...(args.length?args:[stamp]))}
 static now(){return stamp}
}
vm.runInNewContext(source+'\n;('+midnightCheck.toString()+')()',{
 ...context,window:{addEventListener(){}},Date:Clock,clock:{advance(){stamp+=120000}}
})

function recommendationChecks(){
 let cases=0
 const ids=new Set(goals.flatMap(g=>g[2]))
 assert.equal(ids.size,161)
 assert.deepEqual(goals.map(g=>g[2].length),[23,18,19,23,19,18,22,10,14,16])
 for(const id of ids)assert(get(id)&&!custom[id])
 for(const language of ['ja','en']){
  lang=language;reset();log={};tab=1
  for(let m=1;m<(1<<goals.length);m++){
   prefs.goals=new Set([...goals.keys()].filter(i=>m&(1<<i)))
   const expected=new Set([...prefs.goals].flatMap(i=>goals[i][2]))
   assert.deepEqual(new Set(goalQueue()),expected)
   assert.equal(goalQueue().length,expected.size)
   const groups=candidateGroups(goalQueue())
   const display=groups.flatMap(g=>g.ids)
   assert.equal(display.length,expected.size)
   assert.deepEqual(new Set(display),expected)
   assert(groups.every(g=>g.label&&g.ids.length))
   for(const [j,id] of display.entries()){
    const parent=get(id).condition?.parent
    if(parent)assert(display.indexOf(parent)<j)
   }
   quickPicks.clear()
   for(const id of expected)if(!findPlan(id))quickPicks.add(id)
   const rows=[...plan,...quickRows()]
   assert.deepEqual(new Set(rows.map(x=>x.id)),new Set([...starterIds,...expected]))
   assert.equal(rows.length,new Set(rows.map(x=>x.id)).size)
   for(const x of rows)if(get(x.id).condition){
    assert.equal(x.slot,baseTime(get(x.id)))
    assert.equal(x.weekday,dow(today))
   }
   cases++
  }
  reset();openPlan();plan=structuredClone(archive)
  const original=JSON.stringify(plan),answers=JSON.stringify(log)
  previewTopic(0);chooseQuick('SL14',true)
  assert(!quickPicks.has('SL13'));chooseQuick('SL13',false);assert(quickPicks.has('SL14'))
  requestClose();assert.equal(JSON.stringify(plan),original)
  for(const id of ['SL13','MO01']){
   config(id)
   assert(!/excludeButton|changeExclusion|おすすめの候補から外す|おすすめに戻す|Hide from suggestions|Allow suggestions/.test($('sheet').innerHTML))
   requestClose()
  }
  previewTopic(0);assert(goalQueue().includes('SL14')&&goalQueue().includes('SL13'))
  assert(!/pickExcluded|候補に戻す|Excluded suggestions|Restore suggestions/.test($('pickerBody').innerHTML))
  chooseQuick('SL14',true);chooseQuick('SL13',true);applyQuick()
  assert.equal(JSON.stringify(plan.slice(0,6)),original)
  for(const id of ['EX01','SL03','MO01'])toggleQ(id)
  assert.equal(JSON.stringify(log),answers);assert.equal(reportSet.size,0)
  assert.equal(active(today).length,4);assert(findPlan('EX01').paused)
  assert(pastAnswers(active(today)).includes('EX01'))
  assert.equal(statValue('EX01',today),1)
  selection=['yes'];saveAnswer('SL13','answered')
  assert.equal(active(today).length,5)
  selection=['yes'];saveAnswer('SL14','answered')
  assert.equal(responseStats('SL14',[today]).total,1)
  selection=['no'];saveAnswer('SL13','answered')
  assert.equal(responseStats('SL14',[today]).total,0)
  assert.equal(statValue('SL14',today),null)
  assert(!reportIds().includes('SL14'))
  selection=['yes'];saveAnswer('SL13','answered')
  assert.equal(responseStats('SL14',[today]).missing,1)
  assert.equal(statValue('SL14',today),null)
  toggleQ('SL13');assert(goalQueue().includes('SL14'))
  toggleQ('SL13');assert(goalQueue().includes('SL14'))
  toggleQ('SL14');assert(!goalQueue().includes('SL14'))
  reset();openPlan();previewTopic(7)
  for(const id of ['MD11','MD13','RV12'])chooseQuick(id,true)
  applyQuick();assert.equal(reportSet.size,0)
  assert.equal(findPlan('RV12').slot,3)
  assert.equal(days(today,7).filter(d=>scheduledOn(findPlan('RV12'),d)).length,1)
  reset();openPlan();addQ('EN01').slot=0;previewTopic(0)
  chooseQuick('SL11',true);applyQuick();assert.equal(findPlan('EN01').slot,0)
  reset();assert.equal(prefs.goals.size,0);assert(!('avoid' in prefs))
 }
 console.log('PASS',ids.size,'related prompts,',cases,'bilingual combinations, prompt details, edits, existing schedules, weekly schedules, consent')
}
function consistencyChecks(){
 for(lang of ['ja','en']){
  reset();tab=0;log={}
  const ds=days(today,7)
  for(let i=0;i<6;i++){
   log[ds[i]+'_SL01']=[i<4?{state:'answered',v:i,seconds:i,demo:i===1}:{state:i===4?'unknown':'na'}]
  }
  const s=responseStats('SL01',ds)
  assert.equal(s.answered,4);assert.equal(s.total,6);assert.equal(s.pct,67)
  assert.equal(s.na,1);assert.equal(s.unknown,1);assert.equal(s.missing,1)
  assert.equal(s.secs.length,3);assert.equal(statValue('SL01',ds[0]),0)
  saveAnswer('SL01','skip')
  assert.equal(responseStats('SL01',ds).skip,1)
  assert.equal(responseStats('SL01',ds).total,6)
  assert.equal(responseStats('SL01',[ds[5]]).pct,null)
  for(const q of bank){
   const html=field(q,null)
   for(const o of q.options){
    assert(o.ja&&o.en&&html.includes('data-opt="'+o.code+'"'))
    choose(q.id,o.code);assert(selection.includes(o.code))
    if(q.answer.ja==='複数選択'){
     choose(q.id,o.code);assert(!selection.includes(o.code))
     if(o.code!=='none'&&q.options.some(x=>x.code==='none')){
      choose(q.id,o.code);choose(q.id,'none')
      assert.equal(selection.join(','),'none')
      choose(q.id,o.code);assert.equal(selection.join(','),o.code)
      selection=[]
     }
    }
   }
   if(q.id==='SL01')assert.equal((diaryField(q).match(/type="time"/g)||[]).length,2)
   if(q.id!=='SL01'&&!q.options.length&&q.answer.ja!=='自由記述'&&q.answer.ja!=='時刻'){
    const v=q.values.ja,min=v.startsWith('1以上')?1:v.startsWith('kg')?0.01:0
    const max=v.startsWith('0〜24時間')?24:v.startsWith('0〜1440')?1440:v.startsWith('0〜7日')?7:999999999
    assert(html.includes('min="'+min+'" max="'+max+'" step="'+(v.includes('小数')?0.01:1)+'"'),q.id)
    assert(unit(q)&&!unit(q).includes('undefined'),q.id)
   }
  }
  const event={preventDefault(){}}
  newQ()
  assert(!/customEn|英訳|Alternative English/.test($('sheet').innerHTML))
  $('customName').value='Demo <1>'
  $('customType').value='5段階';createQ(event,'');closeSheet()
  assert.equal(question('UQ1'),'Demo &lt;1&gt;')
  selection=['5'];saveAnswer('UQ1','answered')
  newQ('UQ1')
  assert($('sheet').innerHTML.includes('Demo &lt;1&gt;')&&!$('sheet').innerHTML.includes('customEn'))
  $('customName').value='新版の質問'
  $('customType').value='7段階';createQ(event,'UQ1');closeSheet()
  assert.equal(question('UQ2'),'新版の質問')
  toggleLang();assert.equal(question('UQ2'),'新版の質問');toggleLang()
  selection=['7'];saveAnswer('UQ2','answered')
  assert.equal(statValue('UQ1',today),5);assert.equal(statValue('UQ2',today),7)
  assert(!findPlan('UQ1')&&get('UQ1').retired&&findPlan('UQ2'))
  assert(pastAnswers(active(today)).includes('UQ1'))
  assert(!pastAnswers(active(today)).includes('<1>'))
  assert(reportIds().includes('UQ1')&&reportIds().includes('UQ2'))
  assert.equal(selectedReport().length,0)
 }
 console.log('PASS 4/6, zero, no eligible days, timed count, numeric attributes, choice codes and custom version separation')
}
vm.runInNewContext('('+recommendationChecks.toString()+')();('+consistencyChecks.toString()+')()',context)

function reviewChecks(){
 const event={preventDefault(){}},yes={checked:true}
 for(lang of ['ja','en']){
  reset();tab=2
  for(const wk of [7,14]){
   const ds=days(today,wk)
   for(const d of ds){
    log[d+'_SL01']=[{state:'answered',v:6}]
    log[d+'_EX01']=[{state:'answered',v:'no'}]
   }
   const day=ds[2]
   for(const state of ['na','unknown','skip','void','missing']){
    if(state==='missing')delete log[day+'_SL01']
    else log[day+'_SL01']=[{state,v:null}]
    assert.equal(series('SL01',ds).n,wk-1)
    const svg=comparePlot(comparisonSeries('SL01',ds),31,2,'')
    assert.equal((svg.match(/class="valueBar"/g)||[]).length,wk-1)
    assert(!svg.includes('stroke-linejoin'))
   }
   log[day+'_SL01']=[{state:'answered',v:0}]
   assert.equal(series('SL01',ds).a[2],0)
  }
  reset();tab=3;reportedNote='<memo-private>';reportPreview()
  assert($('pdf').disabled&&$('printButton').disabled)
  toggleReport(yes,'SL01')
  assert.equal(reportSnapshot().note,'')
  includeNote=true;reportPreview()
  const r=reportSnapshot()
  assert.equal(r.rows,7);assert.equal(r.note,reportedNote)
  assert.equal(reportCounts(r),L('1項目・7件の記録','1 prompt · 7 entries'))
  assert.equal(reportCounts({...r,rows:1},true),L('1項目  /  1件','1 prompt  /  1 entry'))
  assert($('preview').innerHTML.includes('&lt;memo-private&gt;'))
  assert.deepEqual(r.groups.map(g=>g.id),['SL01'])
  assert(!JSON.stringify(r.groups).includes('memo-private'))
  window.print=()=>assert($('print').innerHTML.includes('printPaper'))
  prepareReportPrint();assert($('print').innerHTML.includes('printPaper'));window.onafterprint();assert.equal($('print').innerHTML,'')
  toggleReport({checked:false},'SL01')
  assert(!$('pdf').disabled&&!$('printButton').disabled&&!$('preview').innerHTML.includes(question('SL01')))
  toggleReport(yes,'EX01');changeReport(1)
  assert.deepEqual(selectedReport(),reportIds().filter(id=>reviewIds().includes(id)));assert(!includeNote&&!$('pdf').disabled);bulkReport(false)
  assert.equal(reportedNote,'<memo-private>')
  toggleReport(yes,'SL01');$('val').type='number';$('val').value='2.75'
  saveAnswer('SL01','answered');assert(!reportSet.size)
  log[today+'_MD11']=[{state:'answered',v:'=demo,"sample"\nline2'}]
  reportSet.add('MD11')
  assert.equal(reportSnapshot().groups[0].rows[0].text,'=demo,"sample"\nline2')
  clearScope()
  const oldConfirm=confirm
  confirm=()=>{throw Error('Selection must not request export approval')}
  for(const q of bank){
   const a={state:'answered',v:'yes',detail:'FICTION'}
   const always=['IM08','IM09','FI02'].includes(q.id)
   assert.equal(checkReportAnswer(q.id,a,false),always,q.id)
   assert.equal(checkReportAnswer(q.id,a,true),always||q.answer.ja==='自由記述'||q.id==='FD08',q.id)
   assert(!checkReportAnswer(q.id,{state:'skip'},true))
  }
  assert(!checkReportAnswer('FD08',{state:'answered',v:'yes'},true))
  assert(!checkReportAnswer('FD08',{state:'answered',v:'no',detail:'OLD'},true))
  for(const id of ['IM08','IM09','FI02','MD11','PH14']){
   const box={checked:true}
   toggleReport(box,id);assert(box.checked&&reportSet.has(id))
   box.checked=false;toggleReport(box,id);assert(!reportSet.has(id))
  }
  confirm=oldConfirm
 }
 console.log('PASS JA/EN trends 7/14, gaps, correction, print preview, note scope, format-specific export checks across 264 prompts')
}
vm.runInNewContext('('+reviewChecks.toString()+')()',context)

// W5.79. An intentional change must update version, expected digest and handoff notes.
const {createHash}=await import('node:crypto')
const spec=vm.runInNewContext('questionContract()',context)
assert.equal(spec.version,'W5.79')
assert.equal(createHash('sha256').update(JSON.stringify(spec)).digest('hex'),
 '9a5da4a5b92ba664e0bcaf4e073bedcbd743ee34b88cdb53f8248cac8a0536ed')
const expectedBank=['questions','daily-additions'].flatMap(file=>JSON.parse(fs.readFileSync('src/'+file+'.json','utf8')))
const webLabels={
 AC12:['主な活動は特になかった','I had no main activity today'],
 EX06:['運動はしなかった','I didn’t exercise'],
 ST02:['負担を感じる場面はなかった','No situation felt stressful'],
 CP02:['この中に試したものはない','I didn’t try any of the listed methods']
}
for(const [id,[ja,en]] of Object.entries(webLabels)){
 const q=expectedBank.find(x=>x.id===id)
 assert.deepEqual(q.options.at(-1),{code:'none',ja:'該当なし',en:'None of these'})
 Object.assign(q.options.at(-1),{ja,en})
 q.values.ja=q.values.ja.replace('該当なし',ja)
 q.values.en=q.values.en.replace('None of these',en)
}
// The revised recall period has the same default slot. Codes and polarity stay fixed.
const recallEdits=JSON.parse(fs.readFileSync('src/recall.json','utf8'))
const dayIds=expectedBank.filter(q=>q.timing.ja==='今の状態').map(q=>q.id)
assert.equal(dayIds.length,37)
for(const id of dayIds){
 const base=expectedBank.find(q=>q.id===id)
 assert.deepEqual(Object.keys(recallEdits[id]),['ja','en'])
 base.timing={ja:'一日の終わり',en:'End of day'}
}
const moodBase=expectedBank.find(q=>q.id==='MO15')
for(const o of moodBase.options)o.ja=o.ja.replace(/いる$/,'いた')
for(const q of spec.prompts){
 const {ja,en}=q.question
 if(q.timing.ja==='一日の終わり'){
  assert(ja.startsWith(q.id==='RY07'?'今朝':'今日'),q.id)
  assert(/today|this evening|this morning/i.test(en),q.id)
  assert(!/right now/i.test(en),q.id)
 }else if(q.timing.ja==='起床後'){
  assert(/^(昨夜|今朝)/.test(ja),q.id)
  assert(/last night|this morning|during the night/.test(en),q.id)
 }else if(q.timing.ja==='週1回'&&q.id!=='MD09'){
  assert(ja.startsWith('この7日間')&&en.includes('7 days'),q.id)
 }
 for(const [lang,label] of Object.entries(recallEdits[q.id]||{}))assert.equal(q.question[lang],label)
}
assert.equal(spec.prompts.filter(q=>q.timing.ja==='一日の終わり').length,199)
assert.equal(spec.prompts.find(q=>q.id==='MO15').question.ja,'今日の気分は、いつもと比べてどうでしたか？')
console.log('PASS JA/EN recall for 264 prompts, 37 evening revisions, waking and weekly periods')
// Compare stable fields, types, schedules, privacy flags and every code against S03-B.
const archived=vm.runInNewContext('legacyBank',context)
const original=[...spec.prompts,...archived].filter(q=>q.id!=='SL21')
assert.equal(original.length,expectedBank.length)
assert.equal(archived.length,14)
assert.equal(new Set(original.map(q=>q.id)).size,expectedBank.length)
const movedPrimary={MO06:'AX',EN06:'MO',EN10:'AC',EN11:'EX',CO07:'SP',CO08:'IM',RY11:'SL',SO11:'PS',
 DL08:'FI',DL12:'QL',IM08:'FI',IM09:'PH',DG10:'SL',ST04:'QL',ST09:'CP',PS07:'CP',RV01:'MO',RV02:'MO',RV03:'EX',RV04:'SL',RV12:'MD'}
assert.equal(Object.keys(spec.categories).length,23)
for(const q of original){
 const base=expectedBank.find(x=>x.id===q.id)
 const expected=movedPrimary[q.id]||q.id.slice(0,2)
 assert.equal(JSON.stringify(spec.categories[q.id.slice(0,2)]),JSON.stringify(base.category))
 assert.equal(JSON.stringify(q.category),JSON.stringify(spec.categories[expected]))
 if(!q.merged_into)assert.equal(q.primary_category,expected)
 for(const key of ['id','answer','timing','entry','s02_id'])
  assert.equal(JSON.stringify(q[key]),JSON.stringify(base[key]),q.id+' '+key)
 if(!['SL15','SL16','CP02','CP03','PS02','PS03','FI02','FI03','AX07'].includes(q.id))assert.equal(JSON.stringify(q.condition),JSON.stringify(base.condition))
 assert.equal(q.confirm_export,['IM08','IM09','FI02'].includes(q.id),q.id)
 const opts=[...q.options,...(q.legacy_options||[])]
 for(const o of base.options){
  const found=opts.find(x=>x.code===o.code);assert(found,q.id)
  if(q.id!=='MD01')assert.equal(JSON.stringify(found),JSON.stringify(o),q.id)
 }
 if(q.options.length&&!q.detail)for(const k of ['ja','en'])assert.equal(q.values[k],q.options.map(o=>o[k]).join('／'))
}
function handoffChecks(){
 const base=JSON.stringify(questionContract())
 const parents=new Map(bank.filter(q=>q.condition).map(q=>[q.condition.parent,q.condition.operator==='excludes'?'1':q.condition.value]))
 const ordered=bank.slice().sort((a,b)=>Number(!!a.condition)-Number(!!b.condition))
 let total=0
 for(const language of ['ja','en']){
  reset();lang=language;tab=2;log={}
  const expected=new Map()
  for(const q of ordered){
   const {id}=q,spec=inputSpec(q),kind=spec.kind
   assert(Object.hasOwn(questionContract().value_types,kind),id)
   assert(eligible(q,today),id)
   const first=q.options[0],lastOption=q.options.at(-1)
   edit(id)
   let value
   if(first){
    assert.equal(spec.codes.length,new Set(spec.codes).size,id)
    value=parents.get(id)??lastOption.code
    if(kind==='multiple'){
     value=q.options.map(o=>o.code).filter(k=>!spec.exclusive.includes(k)).slice(0,2).sort()
     for(const code of value)choose(id,code)
    }else choose(id,value)
   }else if(kind==='sleep_interval'){
    $('sleepBed').value='23:15';$('sleepWake').value='06:45'
    value={bed:shift(today,-1)+'T23:15',wake:today+'T06:45',minutes:450}
   }else{
    if(kind==='number'){
     value=parents.get(id)??(spec.step===1?spec.min:6.25)
     assert(spec.unit.ja&&spec.unit.en&&spec.unit.code)
     assert.equal(unit(q),spec.unit[lang])
    }else value=kind==='text'?'Demo-'+id+' <A>':today+'T06:15'
    $('val').type={number:'number',text:'textarea',local_datetime:'datetime-local'}[kind]
    $('val').value=spec.sameDay?value.slice(-5):String(value)
   }
   saveAnswer(id,'answered')
   assert.equal(JSON.stringify(ans(id,today)),JSON.stringify(value),id)
   expected.set(id,value);total++
  }
  comparison={ids:bank.map(q=>q.id)}
  const natural=compareGraphs(days(today,7),6)
  assert.deepEqual([...natural.matchAll(/data-series="([^"]+)"/g)].map(m=>m[1]),comparison.ids)
  const activeGroups=relatedTrends.filter(([, ,members])=>members.split(' ').every(id=>comparison.ids.includes(id)))
  const ids=activeGroups.flatMap(([, ,members])=>members.split(' '))
  assert.equal(new Set(ids).size,ids.length)
  // Place each family together to test every supported overlay independently of bank order.
  comparison.ids=[...new Set([...ids,...comparison.ids])]
  const overlay=compareGraphs(days(today,7),6)
  assert.deepEqual([...overlay.matchAll(/data-line="([^"]+)"/g)].map(m=>m[1]).sort(),ids.sort())
  assert.equal((overlay.match(/class="overlayGraph"/g)||[]).length,activeGroups.length)
  for(const [,,members] of relatedTrends){
   const questions=members.split(' ').map(get)
   assert.equal(new Set(questions.map(q=>JSON.stringify([inputSpec(q).kind,q.timing.ja,q.options.map(o=>o.ja)]))).size,1,members)
   assert(questions.every(q=>['local_datetime','ordinal'].includes(inputSpec(q).kind)))
  }
  const tracks=[...overlay.matchAll(/id="scrub([^"]+)"/g)].map(m=>m[1])
  assert.equal(new Set(tracks).size,tracks.length)
  assert.equal(tracks.length,bank.length-ids.length+activeGroups.length)
  assert.deepEqual([...overlay.matchAll(/data-series="([^"]+)"/g)].map(m=>m[1]),comparison.ids)
  for(const id of comparison.ids)if(!ids.includes(id))assert(tracks.includes(id),id)
  assert(!/compareEmpty|NaN|Infinity|undefined|<A>/.test(overlay))
  comparison=null
  tab=3
  for(const q of bank) toggleReport({checked:true},q.id)
  const snap=reportSnapshot()
  assert.equal(snap.rows,264)
  assert.equal(snap.groups.length,264)
  assert(snap.groups.every(g=>g.rows.length===1))
  for(const k of ['ja','en']){
   lang=k
   const r=reportSnapshot()
   for(const g of r.groups){
    const {id,rows:[row]}=g,q=get(id),v=expected.get(id)
    const label=id==='SL01'?L('6時間15分（手入力）','6 h 15 min (manual)'):q.options.length?[v].flat().map(code=>q.options.find(o=>o.code===code)[k]).join(L('、',', ')):
     q.answer.ja==='時刻'?v.replace('T',' '):(v+' '+unit(q)).trim()
    assert.equal(row.text,id==='MO15'?signedMood(v)+' · '+label:label,id);assert.equal(g.label,q.question[k],id)
    assert.equal(row.a.state,'answered',id)
   }
  }
  assert.equal(JSON.stringify(questionContract()),base)
  reportPreview();window.onbeforeprint()
  assert.equal(($('print').innerHTML.match(/printPaper/g)||[]).length,pdfView.doc.count)
  window.onafterprint();assert.equal($('print').innerHTML,'')
  tab=0;window.onbeforeprint();assert.equal($('print').innerHTML,'')
  reset();tab=1;const d=today
  addQ('AC01');syncDay(shift(d,3));assert.equal(date,today)
  findPlan('AC01').paused=true
  for(let i=0;i<3;i++)assert(active(shift(d,i)).some(x=>x.id==='AC01'&&!x.paused))
  assert(!active(today).some(x=>x.id==='AC01'))
  reset();tab=2;log={};plan=[item('EN01')];review=0
  assert(reviewPage().includes(question('EN01')))
  assert.deepEqual(comparison.ids,['EN01'])
 }
 reset();lang='ja';openChecks();markCheck('M2','OK');closeSheet()
 reportedNote='DO-NOT-EXPORT';custom.UQ1={question:{ja:'DO-NOT-EXPORT'}}
 assert(!checkText().includes('DO-NOT-EXPORT'))
 assert.equal(JSON.stringify(questionContract()),base)
 reset();lang='en';openChecks()
 assert(checkText().includes('JA M1=— M2=OK')&&checkText().includes('EN M1=— M2=—'))
 assert.equal(checkCases.length,12)
 closeSheet();reset()
 console.log('PASS W5.1',total,'prompt saves, bilingual display and report data, browser print, multi-day resume, sleep shortcut and isolated device checks')
}
vm.runInNewContext('('+handoffChecks.toString()+')()',context)

function periodicTests(){
 assert.deepEqual(checkCases.map(c=>c[0]),Array.from({length:12},(_,i)=>'M'+(i+1)))
 let totals=0
 for(const [id,n,max,period] of [['phq4',4,3,14],['phq9',9,3,14],['gad7',7,3,14],['phq15',15,2,28],['dmx12',12,3,7]]){
  assert.equal(scales[id].days,period)
  for(const lang of ['ja','en']){
   const q=scales[id][lang]
   assert.equal(q.items.length,n);assert.equal(q.choices.length,max+1)
   assert.equal(q.impact?.length,n===15||n===12?undefined:4)
   assert(!/MISSING|undefined|Copyright|[0-9]$/.test(q.items.join('')+(q.impact||[]).join(' ')))
  }
  for(let sum=0;sum<=n*max;sum++){
   const v=Array.from({length:n},(_,i)=>Math.max(0,Math.min(max,sum-i*max)))
   assert.equal(scaleScore(id,v).score,sum);totals++
   v[0]=null;assert.equal(scaleScore(id,v).score,null)
   for(const bad of [-1,0.5,max+1,undefined,'0',NaN]){v[0]=bad;assert.throws(()=>scaleScore(id,v))}
  }
  assert.throws(()=>scaleScore(id,[]))
  if(id!=='phq15')assert.throws(()=>scaleScore(id,Array(n).fill('skip')))
 }
 for(let omit=1;omit<=15;omit++){
  const v=Array(15).fill(1).fill('skip',0,omit)
  assert.equal(scaleScore('phq15',v).score,omit>5?null:15)
 }
 for(const language of ['ja','en']){
  reset();lang=language;openScaleList()
  const page=()=>$('app').innerHTML
  assert(page().includes('PHQ-4')&&!/庭の手入れ|Travel album|ASRM|架空票/.test(page()))
  range=90;setDate(shift(today,-89));reviewCalendar()
  assert(!$('sheet').innerHTML.includes('periodFields'))
  pickReviewDate(today);assert.equal(date,today);assert.equal(range,90)
  range=7
  const diary=JSON.stringify([log,plan,questionContract()])
  const end=date,g=formKey('phq4',end),t=formKey('phq9',end),b=formKey('phq15',end)
  openForm('phq4');discardUntouchedForms();closeSheet()
  assert(!formConflict('phq9',date))
  openForm('phq4')
  ;[3,2,1].forEach((v,i)=>pickForm('phq4',i,v))
  assert($('saveFormButton').disabled);saveForm('phq4');assert(!formHistory.size);requestClose()
  discardUntouchedForms();openForm('gad7');assert(!$('sheet').open)
  date=shift(end,-1);toggleLang();openForm('phq4');assert(!$('sheet').open)
  toggleLang();openForm('phq4');assert.equal(formDrafts.get('phq4').end,end)
  pickForm('phq4',3,0);pickForm('phq4',-1,3);saveForm('phq4')
  assert.equal(formHistory.get(g)[0].score,6)
  date=end;openForm('phq9');assert(!$('sheet').open);deleteForm(g)
  openForm('phq9')
  assert(!$('sheet').innerHTML.includes('tel:'));assert(!$('scaleHelp').innerHTML)
  pickForm('phq9',8,1);assert($('scaleHelp').innerHTML.includes('tel:'))
  assert($('saveFormButton').disabled);requestClose()
  openForm('phq9');assert($('scaleHelp').innerHTML)
  pickForm('phq9',8,1);assert(!$('scaleHelp').innerHTML)
  for(let i=0;i<8;i++)pickForm('phq9',i,0)
  pickForm('phq9',-1,2);assert($('saveFormButton').disabled)
  pickForm('phq9',8,0);assert(!$('scaleHelp').innerHTML)
  pickForm('phq9',8,1);saveForm('phq9')
  const old=formHistory.get(t)[0]
  assert.equal(old.score,1);assert.equal(old.start,shift(end,-13))
  toggleLang();openForm('phq9');assert(!$('sheet').open);toggleLang()
  openForm('gad7');for(let i=0;i<7;i++)pickForm('gad7',i,3)
  saveForm('gad7');assert.equal(formHistory.get(formKey('gad7',end))[0].score,21)
  openForm('phq15')
  for(let i=0;i<15;i++)pickForm('phq15',i,i===3?'skip':i===0?2:1)
  assert(!$('saveFormButton').disabled);saveForm('phq15')
  assert.equal(formHistory.get(b)[0].score,225/14)
  assert.equal(JSON.stringify([log,plan,questionContract()]),diary)
  tab=3;render();assert.equal(eligibleForms(days(date,7)).length,0)
  assert.equal(reportSnapshot().supplements.length,0)
  changeReport(1);assert.equal(eligibleForms(days(date,14)).length,2)
  assert.equal(reportSnapshot().supplements.length,0);bulkReport(false)
  const plain=reportSnapshot().groups
  setScaleSelection('phq15',true);setScaleSelection('phq9',true)
  assert.equal(reportSnapshot().supplements.length,1)
  assert.deepEqual(reportSnapshot().groups,plain);assert.equal(reportSnapshot().rows,0)
  assert(!$('pdf').disabled);assert(!$('printButton').disabled)
  $('pdfMode').value='detail';reportPreview();window.onbeforeprint();assert($('print').innerHTML.includes('printPaper'));assert(pdfView.doc.description(0).includes('1 / 27'))
  assert(!pdfView.doc.description(0).includes(scales.phq9[lang].items[8]))
  setScaleSelection('phq9',false);window.onbeforeprint();assert(!$('print').innerHTML.includes('1 / 27'))
  setScaleSelection('phq9',true);changeReport(2);assert.equal(reportScaleIds.size,0);bulkReport(false)
  setScaleSelection('phq9',true);setScaleSelection('phq15',true)
  const r=reportSnapshot();assert.equal(r.supplements.length,2)
  for(const a of r.supplements)assert.deepEqual(Object.keys(a),['label','detail'])
  window.onbeforeprint()
  assert($('print').innerHTML.includes('printPaper'));assert(r.supplements.every(a=>a.detail.includes(' / ')))
  // Capture the PDF drawing instructions, independent of JPEG encoding and system fonts.
  const draw=[],create=document.createElement
  const canvas={scale(){},fillRect(){},beginPath(){},arc(){},fill(){},moveTo(){},lineTo(){},stroke(){},measureText(t){return {width:t.length*8}},fillText(t){draw.push(t)}}
  document.createElement=()=>({getContext:()=>canvas,toDataURL:()=>'data:image/jpeg;base64,/9j/2Q=='})
  try {assert.equal(pdfBlob(r,true).type,'application/pdf')} finally {document.createElement=create}
  for(const a of r.supplements)assert(draw.includes(a.label)&&draw.includes(a.detail))
  assert(!draw.join('').includes(scales.phq9[lang].items[8]))
  assert(!draw.join('').includes('GAD-7'))
  openScaleHistory();openForm('phq9');pickForm('phq9',4,2);saveForm('phq9')
  assert.equal(formHistory.get(t).length,2);assert.equal(old.score,1)
  assert.equal(formHistory.get(t)[1].score,3);assert(!reportScaleIds.has('phq9'))
  toggleLang();assert(scaleHistoryPage().includes(old.lang.toUpperCase()))
  toggleLang();openForm('phq9');deleteForm(t)
  assert(!formHistory.has(t)&&!formDrafts.has('phq9'));closeSheet()
  openForm('phq15');dropDraft('phq15');assert(formHistory.has(b));closeSheet()
  reset();assert(!formHistory.size&&!formDrafts.size&&!reportScaleIds.size)
 }
 console.log('PASS W5.37',totals,'possible totals, JA/EN drafts, omission, support, duplicate checks, revisions, output isolation and reset')
}
vm.runInNewContext('('+periodicTests.toString()+')()',context)

function dmxTests(){
 const id='dmx12',f=scales[id]
 assert.equal(f.edition,'2020')
 for(const language of ['ja','en']){
  reset();lang=language;openScaleList()
  const key=formKey(id,date),q=f[lang],end=date,diary=JSON.stringify([plan,log])
  assert(periodicPage().includes('DMX-12'))
  openForm('phq4');pickForm('phq4',0,1);closeSheet()
  assert(!formConflict(id,date))
  openForm(id)
  const page=$('sheet').innerHTML
  assert.equal((page.match(/<fieldset/g)||[]).length,12)
  assert.equal((page.match(/pickForm\(/g)||[]).length,48)
  assert(page.includes('CC BY 4.0')&&page.includes('Fig. '+L('A1','A2')))
  assert(!/DC\/TMD|13点|≥13|skipChoice|2016-06-10|陽性|陰性/.test(page))
  let prev=-1
  for(const line of q.items){const at=page.indexOf(E(line));assert(at>prev);prev=at}
  assert.equal(formDrafts.get(id).start,shift(end,-6))
  for(let i=0;i<8;i++)pickForm(id,i,i<5?2:1)
  assert($('saveFormButton').disabled);saveForm(id);assert(!formHistory.has(key))
  requestClose()
  dropDraft('phq4')
  assert(!periodicPage().includes(L('の下書きを見る','View drafts')))
  toggleLang();openForm(id);assert(!$('sheet').open);toggleLang()
  openForm(id)
  for(let i=8;i<12;i++)pickForm(id,i,3)
  assert($('formProgress').textContent.includes('25 / 36'))
  pickForm(id,11,3);assert($('saveFormButton').disabled)
  pickForm(id,11,3);saveForm(id)
  assert.equal(formHistory.get(key)[0].score,25)
  for(const other of ['phq4','phq9','gad7','phq15'])assert(!formConflict(other,end))
  assert(periodicPage().includes(fmt(shift(end,7),{year:'numeric',month:'short',day:'numeric'})))
  assert.equal(eligibleForms(days(end,6)).length,0)
  assert.equal(eligibleForms(days(shift(end,-1),7)).length,0)
  tab=3;render()
  assert(!reportScaleIds.has(id));bulkReport(false)
  const dailyBefore=reportSnapshot().groups
  assert.equal(reportSnapshot().supplements.length,0)
  setScaleSelection(id,true)
  const [item]=reportSnapshot().supplements
  assert(item.label.includes('DMX-12')&&item.label.includes('2020')&&!item.label.includes('DC/TMD'))
  assert(item.detail.includes('25 / 36')&&item.detail.includes(shift(end,-6)))
  window.onbeforeprint()
  assert($('print').innerHTML.includes('printPaper'));assert(pdfView.doc.description(0).includes('25 / 36'))
  assert(!q.items.some(line=>$('print').innerHTML.includes(E(line))))
  assert.deepEqual(reportSnapshot().groups,dailyBefore)
  tab=2;openForm(id);pickForm(id,11,0);saveForm(id)
  assert(!reportScaleIds.has(id));assert.deepEqual(formHistory.get(key).map(d=>d.score),[25,22])
  deleteForm(key);assert.equal(eligibleForms(days(end,7)).length,0)
  assert.equal(JSON.stringify([plan,log]),diary)
 }
 reset()
 console.log('PASS W5.37 DMX-12 ordering, edition, 8 vs 12, resume, independent dates, corrections, delete and summary-only sharing')
}
vm.runInNewContext('('+dmxTests.toString()+')()',context)

function focusTests(){
 let checks=0
 for(lang of ['ja','en']){
  reset();openPlan();assert.equal(mode,4)
  const initial=JSON.stringify(log)
  assert.deepEqual(active(today).map(x=>x.id),['SL01','MO01','MO02'])
  assert(!questionsPage().includes('id="limit"')&&!questionsPage().includes('data-info='))
  returnToday();edit('MO01');assert($('sheet').innerHTML.includes(question('MO01')));requestClose()
  assert.equal(JSON.stringify(log),initial)
  restart(true);assert.equal(active(today).length,3)
  assert.equal(active(shift(today,-1)).length,3)
  edit('SL01');assert($('sheet').innerHTML.includes(question('SL01')))
  $('val').type='number';$('val').value='7';saveAnswer('SL01','answered',true)
  for(const id of ['MO01','MO02']){
   assert($('sheet').innerHTML.includes(question(id)));choose(id,'3');saveAnswer(id,'answered',true)
  }
  assert(!$('sheet').open);assert(todayPage().includes(L('記録が終わりました','Check-in complete')))
  assert(!todayPage().includes(L('質問を見直す','Review questions')))
  openPlan();assert(!planPage().includes('beginToday()'))
  for(let i=0;i<goals.length;i++){
   reset();openPlan();prefs.goals.add(0)
   const oldPlan=plan.map(x=>({...x})),answers=JSON.stringify(log)
   previewTopic(i);assert($('sheet').open)
   for(const id of goalQueue())chooseQuick(id,true)
   const rows=quickRows()
   assert.equal(rows.length,goals[i][2].filter(id=>!findPlan(id)).length)
   assert(rows.every(x=>quickPicks.has(x.id)&&!findPlan(x.id)))
   requestClose();assert.deepEqual(plan,oldPlan)
   previewTopic(i);for(const id of goalQueue())chooseQuick(id,true)
   applyQuick()
   assert.equal(JSON.stringify(log),answers);assert(!reportSet.size)
   assert.deepEqual(plan,[...oldPlan,...rows])
   checks++
  }
  reset();openPlan();findPlan('MO01').paused=true
  previewTopic(1);chooseQuick('MO01',true);chooseQuick('EN01',true)
  assert.deepEqual([...quickPicks],['EN01']);requestClose()
  prefs.enabled=false;assert(!planPage().includes('previewTopic('))
  prefs.enabled=true;plan.forEach(x=>x.paused=true)
  assert(!planPage().includes('beginToday()'))
  reset()
 }
 console.log('PASS W5.3',checks,'single-goal previews, zero setup, empty and sample, cancellation, selection, pause and completion')
}
vm.runInNewContext('('+focusTests.toString()+')()',context)

// W5.4. Navigation states, report visibility and the data-free artwork.
assert(style.includes('--lake:url("data:image/svg+xml;base64,'))
assert(!style.includes('https://'))
function appearanceTests(){
 for(lang of ['ja','en']){
  reset();go(0)
  const data=JSON.stringify(log)
  for(const page of [0,1,2,3]){
   go(page)
   const view=$('app').innerHTML
   assert.equal((view.match(/<h1>/g)||[]).length,1)
   assert(!view.includes('undefined'))
   assert.equal(($('hd').innerHTML.match(/aria-current="page"/g)||[]).length,1)
   for(const match of (view+$('hd').innerHTML).matchAll(/onclick="([^"]+)"/g)){
    const body=match[1].replaceAll('&gt;','>').replaceAll('&lt;','<').replaceAll('&#39;',"'").replaceAll('&quot;','"').replaceAll('&amp;','&')
    new Function(body)
   }
  }
  assert.deepEqual(selectedReport(),reportIds().filter(id=>reviewIds().includes(id)));bulkReport(false)
  assert($('exportButtons').hidden&&$('exportHint').hidden&&$('exportSummary').hidden)
  assert($('preview').innerHTML.includes('previewPlaceholder'))
  reportSet.add('SL01');reportPreview()
  assert(!$('exportButtons').hidden&&!$('exportHint').hidden&&!$('exportSummary').hidden)
  assert(!$('preview').innerHTML.includes('previewPlaceholder'))
  clearScope();reportPreview();assert($('exportButtons').hidden)
  assert.equal(data,JSON.stringify(log))
 }
 console.log('PASS W5.4 heading, navigation, empty preview, export visibility, local art and data isolation')
}
vm.runInNewContext('('+appearanceTests.toString()+')()',context)

// W5.5. Simulate timing only, never treat a functional test as device approval.
context.URLSearchParams=URLSearchParams
context.performance={now:()=>context.testClock}
function trialTests(){
 lang='ja';reset();go(0)
 const sample=JSON.stringify(log)
 bootTrial('?check=other');assert(!invited)
 bootTrial('?check=M12&lang=en');render();assert(invited&&lang==='en')
 assert($('app').innerHTML.includes('Start device check'))
 assert.equal(JSON.stringify(log),sample)
 leaveIntro();assert(!invited&&!running);assert.equal(JSON.stringify(log),sample)
 for(lang of ['ja','en']){
  testClock=5100
  startTrial(true)
  assert.equal(running,lang);assert(!Object.keys(log).length)
  assert.equal(active(today).length,3);assert.equal(observations[lang].M12,undefined)
  const r=runs[lang]
  trialSaved('SL01','skip');trialSaved('EX01','answered')
  assert.equal(r.first,null)
  edit('SL01');$('val').type='number';$('val').value='6.75'
  testClock=9120;saveAnswer('SL01','answered',true)
  assert.equal(r.first,4);assert.equal(r.all,null)
  testClock=11100;choose('MO01','2');saveAnswer('MO01','answered',true)
  assert.equal(r.all,null)
  testClock=18200;choose('MO02','3');saveAnswer('MO02','answered')
  assert.equal(r.all,13)
  testClock=40100;trialSaved('MO01','answered');assert.equal(r.all,13)
  const saved=JSON.stringify(log)
  openPlan();previewTopic(0);requestClose()
  assert.equal(JSON.stringify(log),saved);assert.equal(plan.length,3)
  openTrial();assert.equal(observations[lang].M12,undefined)
  trialChoice('effort','heavy');trialChoice('setup','yes');trialChoice('status','NG')
  reportedNote='TEST-PRIVATE'
  assert(trialResult().includes('M12=NG first=4s all3=13s confused=yes effort=heavy'))
  for(const result of [trialResult(),checkText()]){
   for(const token of ['TEST-PRIVATE','6.75',today,'SL01','MO02'])assert(!result.includes(token))
  }
  const evidence=trialText(lang);closeSheet();restart(false)
  assert(!running);assert.equal(trialText(lang),evidence)
  assert.equal(observations[lang].M12,'NG')
 }
 assert(checkText().includes('JA M12')&&checkText().includes('EN M12'))
 lang='ja';startTrial(true);assert.equal(observations.en.M12,'NG');assert.equal(runs.en.all,13)
 toggleLang();assert(!running);assert(!trialBar())
 console.log('PASS W5.5 elapsed time, cancellation, bilingual results, opt-in and exclusion of diary values')
}
vm.runInNewContext('('+trialTests.toString()+')()',context)

// W5.6. A sample used for charts must not look like extra work on first use.
function otherEntriesTests(){
 for(lang of ['ja','en']){
  reset();tab=0
  const extra=()=>pastAnswers(active(date))
  const title=L('その他の記録','Other entries')
  const progress=(n,total)=>assert(todayPage().includes(n+' / '+total+' '+L('問','prompts')))
  const initial=JSON.stringify(log)
  assert.equal(extra(),'');assert(!todayPage().includes(title));progress(1,3)
  assert.equal(series('EX01',days(today,7)).n,7)
  assert(done('SL03',today))
  toggleQ('MO02');assert.equal(extra(),'');toggleQ('MO02')
  toggleQ('SL01');progress(0,2)
  assert(extra().includes('<summary>'+title+' (1)</summary>'))
  assert(!extra().includes(' open'));assert(extra().includes(name('SL01')))
  assert(extra().includes(L('現在の質問設定に含まれていない記録です。','These entries are outside the current schedule')))
  assert(!extra().includes('EX01')&&!extra().includes('SL03'))
  setDate(shift(today,-1));assert.equal(extra(),'');assert(!todayPage().includes(name('SL03')));assert(reportIds().includes('SL03'))
  setDate(today);toggleQ('SL01');progress(1,3);assert.equal(extra(),'')
  const sleep=findPlan('SL01')
  sleep.slot=3;sleep.weekday=(dow(today)+1)%7
  assert(extra().includes('SL01'));progress(0,2)
  addQ('EX01');toggleQ('EX01');assert(extra().includes(title+' (2)'))
  assert.equal(JSON.stringify(log),initial)
  restart(true);toggleQ('SL01');assert.equal(extra(),'')
  toggleQ('SL01');selection=['1'];saveAnswer('MO01','answered')
  toggleQ('MO01');assert(extra().includes('MO01'));progress(0,2)
  toggleQ('MO01');assert.equal(extra(),'');progress(1,3)
  restart(false);assert.equal(extra(),'')
 }
 console.log('PASS W5.6 JA/EN other entries, progress, pause, resume, weekday, past dates, demo totals and reset')
}
vm.runInNewContext('('+otherEntriesTests.toString()+')()',context)

// W5.7. One daily checklist, with dates available on demand.
function dailyPageTests(){
 for(lang of ['ja','en']){
  reset();go(0)
  const page=()=>$('app').innerHTML
  const left=n=>assert(page().includes('>'+L('あと'+n+'問',n+' left')+'<'))
  left(2)
  assert.equal((page().match(/data-id=/g)||[]).length,3)
  assert(!page().includes('MoodMirror')&&!page().includes('sideLinks'))
  assert(page().includes('aria-expanded="false"')&&page().includes('id="dates" hidden'))
  assert(page().includes('aria-valuenow="1"'))
  assert(page().includes(name('SL01'))&&page().includes(L('朝','Morning')))
  assert.equal((page().match(/class="value answerLabel"/g)||[]).length,2)
  const before=JSON.stringify(log)
  $('dates').hidden=true;toggleDates();assert(!$('dates').hidden)
  toggleDates();assert($('dates').hidden)
  browseWeek(-1);assert.equal(date,shift(today,-7));assert(!$('dates').hidden)
  assert(page().includes(L('過去の記録','Past entries')))
  setDate(shift(today,-88));browseWeek(-1);assert.equal(date,shift(today,-89))
  setDate(shift(today,-1));browseWeek(1);assert.equal(date,today)
  setDate(shift(today,-2));returnToday();assert.equal(date,today)
  openReview();assert(page().includes('data-series="MO01"')&&page().includes('data-series="MO02"'))
  changeReview(1);assert(page().includes('data-rate='))
  returnToday();assert.equal(JSON.stringify(log),before)
  selection=['1'];saveAnswer('MO01','answered');left(1)
  assert(page().includes("edit(&#39;MO02&#39;)"))
  selection=['2'];saveAnswer('MO02','answered')
  assert(page().includes(L('記録が終わりました','Check-in complete')))
  assert(!page().includes('class="primary"'))
  assert.equal((page().match(/data-id=/g)||[]).length,3)
  restart(true);left(3);assert(page().includes(L('回答する','Answer')))
  plan=[];render()
  assert(!page().includes('progressbar')&&!page().includes('dayList'))
  assert(page().includes(L('質問を選ぶ','Choose prompts')))
 }
 console.log('PASS W5.7 JA/EN daily checklist, remaining counts, completion, date limits, navigation and empty state')
}
vm.runInNewContext('('+dailyPageTests.toString()+')()',context)

// W5.8. Each prompt has one activation target, including after a language change.
function dailyActionTests(){
 for(lang of ['ja','en']){
  reset();go(0)
  const checkRows=(unanswered)=>{
   const view=$('app').innerHTML
   const rows=active(date)
   assert.equal((view.match(/class="value answerLabel"/g)||[]).length,unanswered)
   assert.equal((view.match(/class="checked"/g)||[]).length,rows.length-unanswered)
   for(const {id} of rows)assert.equal(view.split("edit(&#39;"+id+"&#39;)").length,2)
   assert(!view.includes('class="primary"'))
   assert($('hd').innerHTML.includes('toggleLang()'))
   assert(!$('hd').innerHTML.includes('settings()'))
  }
  checkRows(2)
  const initial=JSON.stringify(log),original=lang
  go(2);toggleLang();go(0);assert.notEqual(lang,original);checkRows(2)
  go(3);toggleLang();go(0);assert.equal(lang,original)
  assert.equal(JSON.stringify(log),initial)
  edit('MO01');choose('MO01','2');saveAnswer('MO01','answered',true)
  assert($('sheet').innerHTML.includes(question('MO02')))
  choose('MO02','1');saveAnswer('MO02','answered');checkRows(0)
  edit('MO01');choose('MO01','3');saveAnswer('MO01','answered')
  assert.equal(ans('MO01',today),'3');checkRows(0)
  restart(true);checkRows(3)
  openPlan();assert($('hd').innerHTML.includes('toggleLang()'))
  bootTrial('?check=M12');render();assert($('hd').innerHTML.includes('toggleLang()'))
  leaveIntro();returnToday()
 }
 console.log('PASS W5.8 single prompt controls, language switching, save and next, correction and empty demo')
}
vm.runInNewContext('('+dailyActionTests.toString()+')()',context)

// W5.9. The normal path asks for no reason. Corrections never move to another prompt.
function singleSaveTests(){
 const saveLabel=()=>$('dailySave').textContent
 const sheet=()=>$('sheet').innerHTML
 const assertActions=more=>{
  assert.equal(saveLabel(),more?L('保存して次へ','Save & next'):L('保存','Save'))
  assert.equal(sheet().split('id="dailySave"').length,2)
  assert.equal(sheet().split('class="link skipAction"').length,2)
  assert(!sheet().includes('class="skipReason"'))
  assert(!sheet().includes(L('保存して閉じる','Save & close')))
 }
 for(lang of ['ja','en']){
  reset();go(0);edit('MO01');assertActions(true)
  saveDaily('MO01');assert(!done('MO01',today)&&$('sheet').open)
  saveDaily('MO01','skip')
  assert.equal(last('MO01',today).state,'skip')
  assert.equal(statValue('MO01',today),null)
  assert(sheet().includes(question('MO02')));assertActions(false)
  choose('MO02','1');saveDaily('MO02');assert(!$('sheet').open)
  assert(todayPage().includes(L('記録が終わりました','Check-in complete')))
  assert(!journalRow(findPlan('MO01')).includes('class="checked"'))
  edit('MO01');assert(sheet().includes(states().skip))
  assert(!/skipReason|スキップの理由|Skip reason|分からない|この日は対象外|Not sure|Excluded for this day/.test(sheet()))
  assert(!sheet().includes('class="link skipAction"'))
  const rate=()=>responseStats('MO01',[today])
  assert.equal(rate().skip,1);assert.equal(rate().pct,0)
  reportSet.add('MO01');assert(reportSnapshot().groups.some(g=>g.id==='MO01'&&g.rows.some(row=>row.a.state==='skip')))
  for(const state of ['na','unknown']){
   saveDaily('MO01',state);assert.equal(last('MO01',today).state,'skip')
   assert.equal(rate().total,1);assert.equal(rate().pct,0)
  }
  choose('MO01','2');saveDaily('MO01');assert.equal(rate().pct,100)
  assert(!reportSet.has('MO01'))
  assert.equal(hist('MO01',today).length,2)
  assert(journalRow(findPlan('MO01')).includes('class="checked"'))
  restart(false);edit('SL01');assertActions(false)
  const saved=ans('SL01',today),ask=confirm
  try{
   confirm=()=>false
   saveDaily('SL01','skip');assert.equal(ans('SL01',today),saved);assert($('sheet').open)
   closeSheet();edit('MO01');choose('MO01','2');saveDaily('MO01','skip')
   assert(!done('MO01',today));assert($('sheet').open)
  }finally{confirm=ask}
  saveDaily('MO01');assert(sheet().includes(question('MO02')))
  saveDaily('MO02','skip');assert(!$('sheet').open)
  assert.equal($('toast').textContent,L('スキップしました','Skipped'))
  restart(true);edit('SL01');assertActions(true)
  const val=$('val');val.type='number';val.value='0'
  const enter={key:'Enter',target:val,preventDefault(){}}
  val.onkeydown({...enter,isComposing:true});assert(!done('SL01',today))
  val.onkeydown(enter);assert.equal(ans('SL01',today),0)
  assert(sheet().includes(question('MO01')));closeSheet()
  edit('SL01');val.value='7';saveDaily('SL01');assert(!$('sheet').open)
  assert.equal(ans('SL01',today),7)
  for(const [p,c] of [['SL13','SL14'],['FD06','FD07']]){
   plan=[item(p),item(c)];log={};val.value=''
   edit(p);assertActions(false)
   if(p==='SL13'){choose(p,'no');assertActions(false);choose(p,'yes')}
   else{val.type='number';val.value='0';val.oninput();assertActions(false);val.value='1';val.oninput()}
   assertActions(true);saveDaily(p);assert(sheet().includes(question(c)))
   assertActions(false);saveDaily(c,'skip');assert(!$('sheet').open)
  }
 }
 console.log('PASS W5.9 JA/EN single save, skip without reasons, rates, report rows, correction, Enter and branching')
}
vm.runInNewContext('('+singleSaveTests.toString()+')()',context)

// W5.10. Manage the full plan here, without duplicating Today's answer flow.
function planEditorTests(){
 for(lang of ['ja','en']){
  reset();openPlan()
  const page=()=>$('app').innerHTML
  const results=()=>$('rows').innerHTML
  const snapshot=JSON.stringify(log)
  assert.equal(page().split('data-plan=').length-1,3)
  assert(!page().includes('edit(')&&!page().includes('class="searchBox"'))
  assert(!page().includes('pausedList')&&!page().includes('class="promptEdit sortLine"'))
  assert(page().includes('changeMode(0)')&&page().includes('previewTopic(0)'))
  config('SL01');assert($('sheet').innerHTML.includes('pausePrompt'))
  pausePrompt('SL01');assert(!$('sheet').open);assert(page().includes('pausedList'))
  assert.equal(active(today).length,2)
  toggleQ('SL01');assert(!page().includes('pausedList'));assert.equal(ans('SL01',today),7.5)
  const originalPlan=plan.map(p=>({...p})),keepLog=JSON.stringify(log),savedConfirm=confirm
  try{
   confirm=()=>{throw Error('Cannot remove an active prompt')}
   removePaused('SL01');assert.deepEqual(plan,originalPlan)
   toggleQ('SL01');assert(page().includes('data-remove-paused="SL01"'))
   confirm=()=>false;removePaused('SL01');assert(findPlan('SL01').paused)
   confirm=()=>true;removePaused('SL01')
   assert(!findPlan('SL01')&&!page().includes('pausedList'))
   assert.equal(JSON.stringify(log),keepLog)
   assert(reviewItems().past.includes('SL01')&&reportIds().includes('SL01'))
   assert.equal(ans('SL01',today),7.5)
   addQ('SL01');assert.equal(plan.filter(x=>x.id==='SL01').length,1)
   assert.equal(JSON.stringify(log),keepLog)
  }finally{confirm=savedConfirm;plan=originalPlan;render()}
  changeMode(5);move('MO02',-1);move('MO02',-1)
  assert.deepEqual(active(today).map(x=>x.id),['SL01','MO02','MO01'])
  assert(!page().includes('previewTopic('))
  changeMode(4)
  config('MO02');$('slot').value='3';$('wd').value=String((dow(today)+1)%7)
  applyQ('MO02');assert(page().includes('data-plan="MO02"'))
  assert(!active(today).some(x=>x.id==='MO02'));assert.equal(mode,4)
  changeMode(0)
  assert.equal(results().split('data-info=').length-1,20)
  assert(!/まとめて追加|基本4問|Add a set|Basic set|preset\(|id="sets"/.test(page()))
  assert($('clearFilters').hidden)
  assert(!results().includes('data-add="MO01"'))
  showMoreQuestions();assert.equal(results().split('data-info=').length-1,40)
  search=bank.at(-1).id.toLowerCase();listQs(true)
  assert(results().includes('data-info="'+bank.at(-1).id+'"'))
  assert.equal(shown,20);assert(!$('clearFilters').hidden)
  search='EN01';listQs(true);assert(results().includes('data-add="EN01"'))
  favorite('EN01');browseFilter(2);assert.equal(search,'EN01');assert(results().includes('data-info="EN01"'))
  category='MO';listQs(true);assert(!results().includes('data-info="EN01"'))
  category='EN';listQs(true);toggleQ('EN01')
  assert(!results().includes('data-add="EN01"')&&results().includes('class="inUse"'))
  browseFilter(1);assert(results().includes('data-info="EN01"'))
  changeMode(0);search='SL14';listQs(true);toggleQ('SL14')
  openPlan();assert(page().includes('data-plan="SL14"')&&!page().includes('data-plan="SL13"'))
  assert(active(today).some(x=>x.id==='SL14'))
  addQ('SL13');assert(!active(today).some(x=>x.id==='SL14'))
  config('SL13');pausePrompt('SL13')
  assert(!findPlan('SL14').paused&&findPlan('SL13').paused)
  toggleQ('SL14');toggleQ('SL14');assert(findPlan('SL13').paused)
  previewTopic(0);assert(!$('pickerBody').innerHTML.includes('id="limit"'));requestClose()
  reviseAdvice('enabled',false);openPlan();assert(!page().includes('goalPicker')&&!page().includes('previewTopic('))
  assert.equal(JSON.stringify(log),snapshot)
 }
 console.log('PASS W5.10 JA/EN editing, weekly and conditional prompts, reorder, pause, resume, paging, filters, favorites and suggestions')
}
vm.runInNewContext('('+planEditorTests.toString()+')()',context)

// W5.11. The editor describes the schedule and library, independently of daily progress.
function managementTests(){
 for(lang of ['ja','en']){
  reset();openPlan()
  const daily=todayPage(),entries=JSON.stringify(log)
  const view=()=>$('app').innerHTML
  assert(view().includes('class="catalog"')&&view().includes('264')&&view().includes('23'))
  assert(!view().includes('chapter')&&!view().includes('dayProgress')&&!view().includes('7.5'))
  assert(view().includes('newQ()')&&view().includes('changeMode(2)'))
  assert(view().includes(question('SL01'))&&view().includes(txt(get('MO01').answer)))
  assert.deepEqual([...view().matchAll(/data-slot="(\d)"/g)].map(m=>m[1]),['0','1'])
  changeMode(2);favorite('SL09');openPlan()
  assert(view().includes(L('お気に入り 1','Favorites 1')))
  assert.equal(todayPage(),daily)
  addQ('SL09').slot=2
  const weekly=addQ('EN01');weekly.slot=3;weekly.weekday=(dow(today)+1)%7
  openPlan()
  assert(view().includes(describeSlot(weekly)))
  assert.deepEqual([...view().matchAll(/data-slot="(\d)"/g)].map(m=>m[1]),['0','1','2','3'])
  changeMode(5);assert(!view().includes('class="catalog"'))
  move('MO02',-1);assert(view().indexOf('reorderMO02')<view().indexOf('reorderMO01'))
  changeMode(4)
  plan.forEach(x=>x.paused=true);render()
  assert(!view().includes('data-slot=')&&view().includes('pausedList')&&view().includes('class="catalog"'))
  toggleQ('EN01');assert(view().includes('data-slot="3"'))
  assert.equal(JSON.stringify(log),entries)
 }
 console.log('PASS W5.11 JA/EN library, favorites, time groups, weekly display, empty groups and diary isolation')
}
vm.runInNewContext('('+managementTests.toString()+')()',context)

// W5.12. Adding questions must not rebuild the schedule or interrupt unrestricted selection.
function quickTests(){
 for(lang of ['ja','en']){
  reset();openPlan()
  const original=plan.map(x=>({...x})),data=JSON.stringify(log)
  const sheet=()=>$('sheet').innerHTML+$('pickerBody').innerHTML
  assert.equal(planPage().split('class="topicChoice"').length-1,10)
  for(let i=0;i<goals.length;i++){
   previewTopic(i)
   assert($('quickApply').disabled)
   assert(!sheet().includes('acceptTopic('))
   for(const id of goals[i][2])assert(sheet().includes(question(id)))
   requestClose()
  }
  previewTopic(0);chooseQuick('SL01',true);assert.equal(quickPicks.size,0)
  assert(sheet().includes('class="quickRow alreadyActive" data-candidate="SL01"'))
  assert(!sheet().includes('type="checkbox" id="pickSL01"'))
  chooseQuick('SL11',true);chooseQuick('EN01',true)
  reviseAdvice('goals',1);reviseAdvice('goals',0);assert($('pickEN01').checked)
  assert($('quickOther').innerHTML.includes(question('SL11')))
  chooseQuick('EN01',true);assert.equal(quickPicks.size,2)
  assert(!sheet().includes('pickConditions'))
  requestClose();assert.deepEqual(plan,original)
  previewTopic(0);assert.equal(quickPicks.size,0)
  chooseQuick('SL11',true);reviseAdvice('goals',1);reviseAdvice('goals',0);chooseQuick('EN01',true);applyQuick()
  assert.deepEqual(plan.slice(0,3),original)
  assert.deepEqual(plan.slice(3).map(x=>x.id),['SL11','EN01'])
  assert.equal(mode,4);assert.equal(tab,1)
  previewTopic(5);chooseQuick('CP03',true)
  assert(!$('pickCP02').checked);assert.equal(quickPicks.size,1)
  chooseQuick('CP02',false);assert.deepEqual([...quickPicks],['CP03'])
  chooseQuick('CP03',true);applyQuick()
  assert(!$('sheet').open);assert.equal(plan.length,6);assert(!findPlan('CP02'));assert.equal(JSON.stringify(log),data)
  reset();openPlan()
  const parent=addQ('SL13');parent.slot=3;parent.weekday=(dow(today)+2)%7
  previewTopic(0);chooseQuick('SL14',true);applyQuick()
  assert.equal(findPlan('SL14').weekday,dow(today));assert.equal(findPlan('SL14').slot,0);assert(eligible(get('SL14'),today))
  findPlan('SL13').paused=true;findPlan('SL14').paused=true
  previewTopic(0);assert(!sheet().includes('pickSL14')&&sheet().includes('pickSL11'))
  chooseQuick('SL11',true);chooseQuick('SL14',true);assert.deepEqual([...quickPicks],['SL11'])
  requestClose();prefs.enabled=false;previewTopic(1);assert(!$('sheet').open)
 }
 console.log('PASS W5.12 JA/EN all goals, selection, duplicates, cancellation, direct addition, dependencies, weekly schedules and pauses')
}
vm.runInNewContext('('+quickTests.toString()+')()',context)

// W5.16. Recommendations only add questions. Pausing is a separate explicit action.
function unifiedTests(){
 for(lang of ['ja','en']){
  reset();openPlan()
  const before=JSON.stringify(plan),entries=JSON.stringify(log)
  const body=()=>$('pickerBody').innerHTML
  const old=/おすすめの設定|おすすめの詳細設定|Suggestion settings|changeMode\(3\)/
  assert(!old.test(planPage()))
  previewTopic(0)
  assert(!old.test(body())&&!/pickConditions|pickTime|replacePlan|turnOffSuggestions|reviewAdvice|入れ替え/.test(body()))
  assert(body().includes('pickSL11')&&body().includes('pickGoals'))
  chooseQuick('SL11',true);reviseAdvice('goals',1)
  assert(body().includes('pickMO01')&&body().includes('pickSL11'))
  assert.equal(body().split('id="pickEN01"').length,2)
  chooseQuick('EN01',true)
  assert.equal(quickRows().find(x=>x.id==='EN01').slot,1)
  assert.equal($('quickApply').textContent,L('2問を追加','Add 2 prompts'))
  assert($('pickSL11').checked&&$('pickEN01').checked)
  assert(body().includes('pickSL14'));chooseQuick('SL14',true);chooseQuick('SL13',false);assert(quickPicks.has('SL14'));chooseQuick('SL14',false)
  assert.deepEqual([...quickPicks],['SL11','EN01'])
  requestClose()
  assert(!('cap' in prefs)&&!('time' in prefs));assert.equal(prefs.goals.size,0)
  assert.equal(JSON.stringify(plan),before)
  assert(!/startReplacement|入れ替え|Replace active/.test(planPage()))
  config('MO01');assert(!/pinned|固定|replacement/.test($('sheet').innerHTML))
  pausePrompt('MO01');assert(findPlan('MO01').paused)
  previewTopic(1);chooseQuick('EN01',true);applyQuick()
  config('EN01');$('slot').value='0';$('wd').value='2';applyQ('EN01')
  assert.equal(findPlan('EN01').slot,0);assert.equal(findPlan('MO01').slot,1)
  assert(findPlan('MO01').paused)
  toggleQ('MO01');assert(!findPlan('MO01').paused)
  const edited=JSON.stringify(plan)
  assert(!$('hd').innerHTML.includes('settings()'))
  reviseAdvice('enabled',false);assert(!planPage().includes('goalPicker'))
  reviseAdvice('enabled',true);assert(planPage().includes('previewTopic('));requestClose()
  assert.equal(JSON.stringify(plan),edited)
  previewTopic(0);chooseQuick('EN02',true);chooseQuick('EN02',false);applyQuick()
  assert($('quickApply').disabled&&picker);assert.equal(JSON.stringify(plan),edited)
  requestClose();previewTopic(0);assert(goalQueue().includes('EN02'));requestClose()
  assert.equal(JSON.stringify(log),entries)
 }
 console.log('PASS W5.16 JA/EN add only, manual pause and resume, cancellation, per-question timing, visibility and deselection')
}
vm.runInNewContext('('+unifiedTests.toString()+')()',context)

function expandedTests(){
 for(lang of ['ja','en']){
  reset();openPlan()
  const before=JSON.stringify(log)
  previewTopic(0)
  const body=()=>$('pickerBody').innerHTML
  assert(!/1日の上限|Daily limit|setLimit|pickShort|id="limit"/.test(body()))
  assert.equal((body().match(/data-candidate=/g)||[]).length,23)
  assert.equal(quickPicks.size,0)
  assert(matchesCandidate('SL20','sl20 眠気'))
  assert(matchesCandidate('SL01','sleep'))
  assert(!matchesCandidate('SL01','SL20'))
  chooseQuick('SL20',true);filterCandidates('EN12')
  chooseQuick('EN12',true);filterCandidates('')
  assert(quickPicks.has('SL20')&&quickPicks.has('EN12'))
  for(const id of goalQueue())if(!findPlan(id))chooseQuick(id,true)
  assert.equal(quickPicks.size,22)
  applyQuick()
  assert.equal(plan.length,25);assert(!picker&&!$('sheet').open)
  assert.equal(JSON.stringify(log),before)
  reset();openPlan();previewTopic(6)
  assert.equal(quickPicks.size,0)
  chooseQuick('PS02',true);reviseAdvice('goals',1)
  assert(!quickPicks.has('PS03')&&quickPicks.has('PS02'))
  chooseQuick('PS03',false)
  assert(!quickPicks.has('PS03')&&quickPicks.has('PS02'))
  requestClose()
 }
 console.log('PASS W5.14 JA/EN uncapped 22-prompt addition, search, no bulk enrollment, dependencies and deselection')
}
vm.runInNewContext('('+expandedTests.toString()+')()',context)

function trendTests(){
 for(lang of ['ja','en']){
  reset();openReview()
  const page=()=>$('app').innerHTML
  const original=JSON.stringify(log)
  assert.deepEqual(comparison.ids,starterIds)
  assert(!/trendTabs|data-trend|chooseTrend|pointSlider|endComparison|compareStart|比較を終了|Exit comparison|guessSleep/.test(page()))
  const moodLines=[...page().matchAll(/<g data-line="MO0[12]"[^>]*>(.*?)<\/g>/gs)]
  assert.equal(moodLines.length,2)
  for(const [,line] of moodLines)assert.equal((line.match(/<(circle|rect) /g)||[]).length,6)
  assert.equal((page().match(/class="valueBar"/g)||[]).length,7)
  for(const [i,n] of [7,14,28,90].entries()){
   changeRange(i);assert.equal(range,n);assert(page().includes('max="'+(n-1)+'"'))
   compareStep(0);assert($('comparePrev').disabled);assert.equal($('compareDay').textContent,compareDate(shift(today,1-n)))
   compareStep(n-1);assert($('compareNext').disabled)
   assert.equal($('readingMO01').textContent,L('未回答','Unanswered'))
   assert.equal(date,today)
  }
  changeRange(0)
  trendPicker();assert($('sheet').innerHTML.includes('data-prompt="SL03"'))
  pickComparison('SL03',true);applyComparison()
  assert(page().includes('id="scrubSL03"')&&page().includes('id="readingSL03"'))
  reviewCalendar();assert($('sheet').innerHTML.includes('pickReviewDate'))
  pickReviewDate(shift(today,-9));pickReviewDate(shift(today,-3));applyReviewPeriod()
  assert.equal(tab,2);assert.equal(date,shift(today,-3));assert.equal(range,7)
  assert(comparison.ids.includes('SL03'))
  changeReview(1);assert(page().includes('class="rateRow"'))
  changeReview(2);assert.equal(review,2);assert(page().includes('historyEmpty'))
  changeReview(0);compareStep(3);openCompareDay()
  assert.equal(tab,0);assert.equal(date,shift(today,-6));assert.equal(JSON.stringify(log),original)
  reset();log={};openReview()
  assert(!page().includes('class="comparePlot"')&&page().includes(L('未回答','Unanswered')))
  log[today+'_MO02']=[{state:'answered',v:'3'}]
  render();assert(page().includes('id="scrubMO02"')&&!page().includes('NaN'))
  compareStep(6);assert($('readingMO02').textContent.includes(L('中程度','Moderately')))
  log[shift(today,-2)+'_MO02']=[{state:'answered',v:'5'}]
  const paths=[...reviewPage().matchAll(/<path d="([^"]*)" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/g)]
  assert.equal(paths.length,1);assert.equal(paths[0][1].split('M').length,3)
  assert(!paths[0][1].includes('L'))
  log[today+'_SL01']=[{state:'answered',v:0}]
  render();assert(page().includes(L('0分（手入力）','0 min (manual)')))
 }
 console.log('PASS W5.18 JA/EN mood series, gaps, date range, calendar, day navigation, zero, text entries and review tools')
}
vm.runInNewContext('('+trendTests.toString()+')()',context)

function rateTests(){
 const page=()=>$('app').innerHTML, sheet=()=>$('sheet').innerHTML
 for(lang of ['ja','en']){
  reset();openReview()
  const original=JSON.stringify(log)
  assert(!/MoodMirror|印象と記録|Compare with memory|guessOut/.test(page()))
  assert(page().includes('changeReview(1)')&&page().includes('changeReview(2)'))
  changeReview(1)
  assert.equal((page().match(/data-rate=/g)||[]).length,3)
  assert(page().includes(L('回答 6日 / 7日','Answered 6 of 7 days')))
  assert(page().includes('86%')&&page().includes('100%'))
  assert(!/rateMissing|rateAll|filterRates|data-missing|未入力あり|With missing days|config\(/.test(page()))
  assert(!/rateHelp|rateExample|回答率の計算方法|How rates are calculated|7日中6日回答|未入力 |スキップの理由|skip reason|rateFormula|この日は対象外/i.test(page()))
  assert(!page().includes(L('未回答','Unanswered')))
  assert(!rateRow('SL01',responseStats('SL01',days(today,7))).includes(L('未回答','Unanswered')))
  for(const [i,n] of reviewRanges.entries()){
   changeRange(i);rateDetails('MO01')
   assert.equal((sheet().match(/class="rateDay/g)||[]).length,n)
   assert(sheet().includes('rateStatus missing">'+L('未回答','Unanswered')))
   if(n===7)assert(sheet().includes(L('回答 6日 / 7日','Answered 6 of 7 days')))
   requestClose()
  }
  assert.equal(JSON.stringify(log),original)
  changeRange(0);rateDetails('MO01');openRateDay(shift(today,-1))
  assert.equal(date,shift(today,-1));assert.equal(tab,0)
  assert.equal(JSON.stringify(log),original)
  reset();openReview();changeReview(1)
  const ds=days(today,7)
  log[ds[1]+'_SL01']=[{state:'skip'}]
  delete log[ds[2]+'_SL01']
  const example=responseStats('SL01',ds)
  assert.equal(example.answered,5);assert.equal(example.total,7);assert.equal(example.pct,71)
  const row=rateRow('SL01',example)
  assert(row.includes(L('回答 5日 / 7日','Answered 5 of 7 days')))
  assert(!row.includes(L('未回答','Unanswered')))
  assert(!row.includes(L('スキップ','Skipped')))
  log[ds[1]+'_SL01']=[{state:'na'}]
  assert.equal(responseStats('SL01',ds).pct,83)
  assert(rateRow('SL01',responseStats('SL01',ds)).includes(L('回答 5日 / 6日','Answered 5 of 6 days')))
  for(const [i,state] of ['skip','na','unknown','void','answered'].entries()){
   log[ds[i]+'_SL01']=[{state,v:state==='answered'?0:null}]
  }
  const s=responseStats('SL01',ds)
  assert.equal(s.pct,50);assert.equal(s.missing,1);assert.equal(s.total,6)
  assert.equal(s.answered,3);assert.equal(s.skip,1);assert.equal(s.unknown,1);assert.equal(s.na,1)
  rateDetails('SL01')
  for(const status of ['skip','na','unknown','missing','answered'])assert(sheet().includes('rateStatus '+status))
  closeSheet()
  addQ('SL13');addQ('SL14');render()
  assert.equal(responseStats('SL14',ds).pct,null)
  assert(page().includes(L('対象日なし','No eligible days')))
  rateDetails('SL14');assert(!sheet().includes('openRateDay('));closeSheet()
  plan.forEach(x=>x.paused=true);render()
  assert(!page().includes('data-rate=')&&page().includes('openPlan()'))
 }
 console.log('PASS W5.24 JA/EN concise rates, daily status and unfiltered prompts, eligible dates, skip, unknown, no eligible days, navigation, paused and empty plans')
}
vm.runInNewContext('('+rateTests.toString()+')()',context)

function answerMeaningTests(labels){
 for(lang of ['ja','en']){
  for(const [id,text] of Object.entries(labels)){
   reset();go(0);addQ(id)
   if(id==='CP02'){
    assert.equal(responseStats(id,[today]).total,1)
    log[today+'_CP01']=[{state:'answered',v:'yes'}]
   }
   edit(id)
   if(id==='CP02'){
    assert(!$('sheet').innerHTML.includes('data-opt="none"'))
    assert.equal(display(id,{v:['none'],state:'answered'}),L(...text))
    choose(id,'7');saveAnswer(id,'answered')
    assert.equal(display(id,last(id,today)),L('その他','Other'))
    continue
   }
   assert($('sheet').innerHTML.includes(L(...text)))
   choose(id,get(id).options[0].code);choose(id,'none');saveAnswer(id,'answered')
   assert.equal(display(id,last(id,today)),L(...text))
   assert.equal(responseStats(id,[today]).pct,100)
  }
  reset();go(0);edit('MO01');saveAnswer('MO01','skip');edit('MO01')
  assert(!/skipReason|スキップの理由|Skip reason/.test($('sheet').innerHTML))
  closeSheet()
  // An older record still contributes a skip without offering the retired reason.
  log[shift(today,-1)+'_MO01']=[{state:'unknown'}]
  const page=checkInReview(days(today,7))
  assert(page.includes(L('回答 5日 / 7日','Answered 5 of 7 days')))
  assert(!page.includes(L('未回答','Unanswered')))
  assert(!/該当なし|該当しない|分からない|Not applicable|Not sure/.test(page))
  rateDetails('MO01')
  assert(!/分からない|not sure/i.test($('sheet').innerHTML))
  assert($('sheet').innerHTML.includes('rateStatus unknown">'+states().skip))
  closeSheet()
  $('customName').value='Test';$('customType').value='複数選択';$('customChoices').value='A\nB'
  createQ({preventDefault(){}})
  assert.equal(get('UQ1').options.at(-1)[lang],L('この中にはない','None of these'))
  closeSheet()
 }
 console.log('PASS W5.22 JA/EN explicit negative answers, follow-up, legacy skips, grouped rates, custom prompts')
}
vm.runInNewContext('('+answerMeaningTests.toString()+')('+JSON.stringify(webLabels)+')',context)

function activeReviewTests(){
 const page=()=>$('app').innerHTML,sheet=()=>$('sheet').innerHTML
 const shown=()=>Array.from(page().matchAll(/data-series="([^"]+)"/g),m=>m[1])
 assert.deepEqual(Object.keys(trendNames).sort(),[...bank,...legacyBank].map(q=>q.id).sort())
 for(lang of ['ja','en']){
  reset();openReview()
  assert.deepEqual(shown(),starterIds)
  const before=JSON.stringify(log)
  openPlan();addQ('EN01');addQ('SL11');addQ('RV12').weekday=(dow(today)+2)%7
  move('MO02',-1);openReview()
  const expanded=['SL01','SL11','MO02','MO01','EN01','RV12']
  assert.deepEqual(shown(),expanded)
  changeRange(1);assert.deepEqual(shown(),expanded)
  openPlan();toggleQ('EN01');openReview()
  assert(!shown().includes('EN01'))
  trendPicker();assert(sheet().includes('data-prompt="EN01"'))
  pickComparison('EN01',true);applyComparison();assert(shown().includes('EN01'))
  openPlan();toggleQ('EN01');openReview()
  assert.deepEqual(shown(),expanded)
  openPlan();toggleQ('MO01');toggleQ('SL01');openReview()
  assert.deepEqual(shown(),['SL11','MO02','EN01','RV12'])
  assert.equal(JSON.stringify(log),before)
  plan.forEach(p=>p.paused=true);openReview()
  assert(!shown().length&&page().includes('openPlan()')&&page().includes('trendPicker()'))
  trendPicker();pickComparison('EX01',true);applyComparison();assert.deepEqual(shown(),['EX01'])
  log={};openReview();assert(!shown().length&&!page().includes('trendPicker()'))
  plan=[];addQ('CP02');addQ('CP03');openReview()
  assert(shown().includes('CP03')&&shown().includes('CP02'))
  assert(!eligible(get('CP03'),today))
  assert(page().includes(L('対象外','Not scheduled')))
  reset();openPlan()
  $('customName').value='<Self> & "sample"';$('customType').value='自由記述'
  createQ({preventDefault(){}});closeSheet();openReview()
  assert(shown().includes('UQ1')&&page().includes('&lt;Self&gt;')&&!page().includes('<Self>'))
  log[today+'_UQ1']=[{state:'answered',v:'Example'}];render();compareStep(6)
  assert(page().includes('id="scrubUQ1"')&&!page().includes('<Self>'))
  assert.equal($('readingUQ1').textContent,'Example')
  reset();log={};plan=bank.map(q=>item(q.id));openReview()
  assert.equal(shown().length,264);assert.equal(new Set(shown()).size,264)
  assert(bank.every(q=>trendName(q.id)&&page().includes(trendName(q.id))))
  trendPicker();assert.equal((sheet().match(/data-prompt="/g)||[]).length,264);closeSheet()
 }
 console.log('PASS W5.27 JA/EN automatic full comparison, ordering, add/pause/resume, past entries, conditional, weekly, custom, empty and all 264')
}
vm.runInNewContext('('+activeReviewTests.toString()+')()',context)

function myQuestionOrderTests(){
 for(lang of ['ja','en']){
  reset();log={};reportDays=7;reportEnd=today
  plan=['MO01','SL01','MO02','SL07','EX12','PH14','EN01'].map(item)
  const old=shift(today,-2)
  savedPlans.set(old,structuredClone(plan))
  for(const [id,v] of [['PH14','no'],['MO02','3'],['MO01','2'],['EX12','yes'],['SL07',0],['SL01',7]]){
   log[old+'_'+id]=[{state:'answered',v}]
  }
  const before=JSON.stringify([log,savedPlans.get(old)])
  reportSet=new Set(['PH14','MO02','SL07','EX12','MO01','SL01'])
  openPlan();move('SL07',-1);move('EX12',-1)
  const order=['SL07','SL01','MO01','EX12','MO02','PH14','EN01']
  const app=()=>$('app').innerHTML
  const ids=key=>Array.from(app().matchAll(new RegExp('data-'+key+'="([^"]+)"','g')),m=>m[1])
  assert.deepEqual(ids('plan'),order)
  openReview()
  assert.deepEqual(ids('series'),order)
  assert(!app().includes('overlayGraph'))
  setCompareView('table');assert.deepEqual(comparison.ids,order)
  changeReview(1);assert.deepEqual(ids('rate'),order)
  go(3)
  assert.deepEqual(reportIds(),order.slice(0,-1))
  assert.deepEqual(reportSnapshot().groups.map(g=>g.id),order.slice(0,-1))
  reportSet.delete('MO02')
  openPlan();move('SL01',-1);toggleQ('EX12');go(3)
  assert.deepEqual(reportSnapshot().groups.map(g=>g.id),['SL01','SL07','MO01','PH14','EX12'])
  assert.deepEqual([...reportSet],['PH14','SL07','EX12','MO01','SL01'])
  assert.equal(JSON.stringify([log,savedPlans.get(old)]),before)
  openReview();assert(app().includes('overlayGraph'))
  trendPicker();selectComparison('all');applyComparison()
  assert.deepEqual(ids('series'),['SL01','SL07','MO01','MO02','PH14','EN01','EX12'])
 }
 reset()
 console.log('PASS JA/EN My questions order, mixed slots, overlays, tables, rates, past responses and stable report selection')
}
vm.runInNewContext('('+myQuestionOrderTests.toString()+')()',context)

function comparisonTests(){
 const page=()=>$('app').innerHTML,sheet=()=>$('sheet').innerHTML
 for(lang of ['ja','en']){
  reset();openReview()
  const original=JSON.stringify({plan,log,date})
  reportSet.add('SL01')
  assert(page().includes('trendPicker()'))
  trendPicker()
  assert.deepEqual([...compareDraft],starterIds)
  assert(!sheet().includes('data-prompt="mood"'))
  assert(sheet().includes(L('すべて選択','Select all'))&&sheet().includes(L('使用中のみ','Active only')))
  const choices=[...sheet().matchAll(/data-prompt="([^"]+)"/g)].map(m=>m[1])
  assert(choices.length>starterIds.length&&choices.includes('SL03'))
  selectComparison('all');assert.deepEqual([...compareDraft],choices)
  applyComparison();assert.deepEqual(comparison.ids,choices)
  trendPicker();selectComparison('active')
  assert.deepEqual([...compareDraft],starterIds)
  applyComparison();assert.deepEqual(comparison.ids,starterIds)
  trendPicker();selectComparison('none');assert($('applyCompare').disabled)
  applyComparison();assert.deepEqual(comparison.ids,starterIds)
  selectComparison('active');pickComparison('SL01',false);applyComparison()
  assert.deepEqual(comparison.ids,['MO01','MO02'])
  setCompareView('table');assert.equal(comparison.view,'table')
  openReview();assert.equal(comparison.view,'chart')
  assert.equal(compareDraft.size,0)
  assert.deepEqual(comparison.ids,['SL01','MO01','MO02'])
  assert.equal(comparison.day,shift(today,-1))
  assert.equal((page().match(/class="compareRow"/g)||[]).length,1)
  assert.equal((page().match(/class="overlayGraph"/g)||[]).length,1)
  assert.equal((page().match(/id="scrub/g)||[]).length,2)
  assert(!page().includes('NaN'))
  assert.equal(new Set([...page().matchAll(/class="compareTrack" style="left:([^;]+)/g)].map(m=>m[1])).size,1)
  compareStep(6);assert.equal(comparison.day,today);assert($('compareNext').disabled)
  for(const id of ['SL01','OverlayMO01']){
   assert.equal($('scrub'+id).value,6)
   assert.equal($('cursor'+id).style.left,'100%')
  }
  assert.equal($('readingMO01').textContent,L('未回答','Unanswered'))
  compareShift(-1);assert.equal($('readingSL01').textContent,L('6時間30分（手入力）','6 h 30 min (manual)'))
  compareStep(0);assert($('comparePrev').disabled);compareShift(-1);assert.equal(comparison.day,shift(today,-6))
  const selected=comparison.day
  for(const [i,n] of reviewRanges.entries()){
   changeRange(i);assert.equal(comparison.day,selected)
   setCompareView('table')
   assert.equal((page().match(/scope="row"/g)||[]).length,n)
   assert(page().includes('class="chosenDay"')&&!page().includes('class="comparePlot"'))
   assert(page().includes(L('未回答','Unanswered')))
   setCompareView('chart');assert.equal(comparison.day,selected)
  }
  changeRange(0)
  trendPicker();pickComparison('SL01',false);requestClose()
  assert.equal(comparison.ids.length,3);assert.equal(compareDraft.size,0)
  trendPicker();pickComparison('EX01',true);pickComparison('SL03',true);applyComparison()
  assert.equal(comparison.ids.length,5);assert.equal(comparison.day,selected)
  assert(page().includes('id="scrubSL03"'));assert(page().includes('id="scrubEX01"'))
  assert.equal(new Set([...page().matchAll(/class="compareTrack" style="left:([^;]+)/g)].map(m=>m[1])).size,1)
  compareStep(5);assert.equal($('readingEX01').textContent,L('いいえ','No'))
  assert($('readingSL03').textContent.includes(':'))
  assert.equal(JSON.stringify({plan,log,date}),original)
  assert.deepEqual([...reportSet],['SL01'])
  openCompareDay();assert.equal(tab,0);assert.equal(date,shift(today,-1))
  openReview();assert.deepEqual(comparison.ids,starterIds)
  openPlan();toggleQ('MO01');openReview()
  assert.deepEqual(comparison.ids,['SL01','MO02'])
  reset();log={};openReview()
  assert(!page().includes('class="comparePlot"'));assert.equal(comparison.day,today)
  const ds=days(today,7)
  log[ds[2]+'_SL01']=[{state:'answered',v:0}]
  log[ds[3]+'_SL01']=[{state:'skip'}]
  log[ds[4]+'_SL01']=[{state:'answered',v:1}]
  render()
  assert.equal((page().match(/class="valueBar"/g)||[]).length,1)
  assert.equal((page().match(/<circle cx=/g)||[]).length,1)
  assert(!page().split('data-series="SL01"')[1].split('</section>')[0].includes('stroke-linejoin'))
  compareStep(2);assert.equal($('readingSL01').textContent,L('0分（手入力）','0 min (manual)'))
  compareStep(3);assert.equal($('readingSL01').textContent,states().skip)
  reset();assert(!comparison);plan=[item('SL01')];log={};openReview()
  assert(!page().includes('trendPicker()'));assert.deepEqual(comparison.ids,['SL01'])
  addQ('CP02');addQ('CP03');addQ('MD11');openReview()
  log[today+'_MD11']=[{state:'answered',v:'<b>memo & text</b>'}]
  trendPicker();pickComparison('CP03',true);pickComparison('MD11',true);applyComparison()
  assert(page().includes('id="readingCP03">'+L('対象外','Not scheduled')))
  assert(page().includes('&lt;b&gt;memo &amp; text&lt;/b&gt;'))
  setCompareView('table');assert(page().includes('&lt;b&gt;memo &amp; text&lt;/b&gt;'))
  reset()
 }
 console.log('PASS W5.26 JA/EN multiple prompts, aligned dates, range, table, draft, gaps, text, skip, zero, conditional and past entries, diary and report isolation')
}
vm.runInNewContext('('+comparisonTests.toString()+')()',context)

function allChartTests(){
 for(lang of ['ja','en']){
  reset();log={}
  const ds=days(today,7),record=(i,id,v)=>log[ds[i]+'_'+id]=[{state:'answered',v}]
  plan=['SL04','RY09','EX06','MD11','MO01'].map(id=>item(id))
  record(0,'SL04',shift(ds[0],-1)+'T23:50')
  record(1,'SL04',ds[1]+'T00:00')
  record(3,'SL04',ds[3]+'T00:10')
  record(0,'RY09','1');record(1,'RY09','3')
  record(0,'EX06',['1','3']);record(2,'EX06',['none'])
  log[ds[1]+'_EX06']=[{state:'skip'}]
  record(0,'MD11','<memo> & "test"')
  openReview()
  const page=()=>$('app').innerHTML
  const row=id=>page().split('data-series="'+id+'"')[1].split('</section>')[0]
  const count=id=>(row(id).match(/<circle /g)||[]).length
  assert.deepEqual(comparisonSeries('SL04',ds).a,[1430,1440,null,1450,null,null,null])
  assert.equal(count('SL04'),3);assert(row('SL04').includes('>00:00<'))
  assert.equal(count('RY09'),2);assert.equal(count('EX06'),3)
  assert(row('EX06').includes(L('運動なし','No exercise')))
  assert.equal(count('MD11'),1);assert(row('MD11').includes(L('記入日','Entry')))
  assert(!page().includes('<memo>')&&page().includes('&lt;memo&gt;'))
  assert(row('MO01').includes(L('この期間に回答はありません','No answers in this period')))
  assert.equal(count('MO01'),0)
  for(const id of ['RY09','EX06','MD11'])assert(!row(id).includes('stroke-linejoin'))
  assert.equal(new Set([...page().matchAll(/class="compareTrack" style="left:([^;]+)/g)].map(m=>m[1])).size,1)
  compareStep(1)
  assert.equal($('readingSL04').textContent,ds[1]+' 00:00')
  assert.equal($('readingEX06').textContent,states().skip)
  assert.equal($('readingRY09').textContent,get('RY09').options[2][lang])
  compareStep(2)
  assert.equal($('readingEX06').textContent,get('EX06').options.at(-1)[lang])
  for(const i of [1,2,3]){
   changeRange(i)
   assert.equal(count('EX06'),3);assert.equal(count('MD11'),1)
   assert(!/NaN|Infinity|undefined/.test(page()))
  }
  const constant=clockSeries('SL04',ds,ds.map(d=>d+'T00:00'))
  assert(constant.lo<0&&constant.hi>0)
  assert.equal(clockLabel(constant.lo),'23:30')
  assert.equal(clockLabel(constant.hi),'00:30')
  reset()
 }
 console.log('PASS W5.28 JA/EN all 264 answered prompts, midnight, single and multiple choices, explicit none, text, gaps, empty periods and synchronized dates')
}
vm.runInNewContext('('+allChartTests.toString()+')()',context)

function reviewPeriodTests(){
 const sheet=()=>$('sheet').innerHTML,page=()=>$('app').innerHTML
 for(let n=1;n<=90;n++){
  const ds=days(today,n),{dates,x}=chartSpec([],ds,0,1)
  assert.equal(dates[0].i,0);assert.equal(dates.at(-1).i,n-1)
  assert(dates.every((t,i)=>Number.isFinite(x(t.i))&&(!i||n<=7||t.i-dates[i-1].i>=(n-1)/5)))
 }
 assert.equal(periodDays('2024-02-28','2024-03-01'),3)
 assert.equal(periodDays('2025-12-31','2026-01-02'),3)
 assert.equal(periodDays('2026-03-07','2026-03-09'),3)
 for(lang of ['ja','en']){
  reset();openReview()
  const before=JSON.stringify({plan,log})
  const first=shift(today,-12),lastDay=shift(today,-4)
  reportSet.add('SL01')
  reviewCalendar()
  assert(sheet().includes(L('開始日を選択','Select start date')))
  assert(sheet().includes('class="outline periodStart"')&&sheet().includes('class="outline periodEnd"'))
  assert(sheet().includes(L('開始日','Start date'))&&sheet().includes(L('終了日','End date')))
  moveReviewMonth(-1)
  assert.notEqual(periodDraft.month.slice(0,7),today.slice(0,7))
  moveReviewMonth(1)
  pickReviewDate(first);assert.equal(periodDraft.edge,'end')
  assert.equal(periodDraft.end,null)
  assert(sheet().includes(L('終了日を選択','Select end date')))
  assert(sheet().includes(L('未選択','Not selected'))&&!sheet().includes('class="within'))
  assert(sheet().includes('onclick="applyReviewPeriod()" disabled'))
  pickReviewDate(shift(first,-1));assert.equal(periodDraft.end,null)
  pickReviewDate(shift(today,1));assert.equal(periodDraft.end,null)
  pickReviewDate(lastDay);assert.equal(periodDraft.edge,'end')
  pickReviewDate(shift(lastDay,1))
  assert.equal(periodDraft.start,first);assert.equal(periodDraft.end,shift(lastDay,1))
  assert(sheet().includes(L('10日間を表示','Show 10 days')))
  editPeriodEdge('start');assert.equal(periodDraft.edge,'start')
  pickReviewDate(lastDay);assert.equal(periodDraft.end,null)
  requestClose()
  assert.equal(date,today);assert.equal(range,7);assert(!periodDraft);assert(reportSet.has('SL01'))
  reviewCalendar();pickReviewDate(first);pickReviewDate(lastDay)
  assert(sheet().includes(L('9日間を表示','Show 9 days')))
  applyReviewPeriod()
  assert.equal(date,lastDay);assert.equal(range,9);assert.equal(reportDays,7);assert(reportSet.has('SL01'));assert.equal(reportEnd,today)
  assert(page().includes('max="8"')&&page().includes(fmt(first)+' – '+fmt(lastDay)))
  compareStep(0);assert.equal(comparison.day,first)
  compareStep(8);assert.equal(comparison.day,lastDay)
  setCompareView('table');assert.equal((page().match(/<th scope="row"/g)||[]).length,9)
  changeReview(1);rateDetails('SL01')
  assert.equal((sheet().match(/class="rateDay/g)||[]).length,9)
  assert(sheet().includes(dateLabel(first))&&sheet().includes(dateLabel(lastDay)))
  closeSheet()
  reviewCalendar();pickReviewDate(today)
  assert.equal(periodDraft.end,null);applyReviewPeriod();assert.equal(date,lastDay)
  pickReviewDate(today);applyReviewPeriod();assert.equal(range,1);assert.equal(date,today)
  assert(page().includes(L('回答 1日 / 1日','Answered 1 of 1 day')))
  changeReview(0);setCompareView('chart')
  assert.equal(comparison.day,today);assert(page().includes('class="valueBar"'))
  assert(!/NaN|Infinity|id="scrub/.test(page()))
  changeRange(2);assert.equal(range,28);assert(page().includes('max="27"'))
  reviewCalendar();editPeriodEdge('end');pickReviewDate(shift(today,-5))
  applyReviewPeriod();assert.equal(range,23)
  reviewCalendar();pickReviewDate(shift(today,-178))
  assert.equal(periodDraft.end,null)
  pickReviewDate(today);assert.equal(periodDraft.end,null)
  pickReviewDate(shift(today,-89));applyReviewPeriod()
  assert.equal(range,90);assert.equal(date,shift(today,-89))
  openScaleList();reviewCalendar();assert(!sheet().includes('periodFields'))
  closeSheet();assert.equal(date,shift(today,-89));assert.equal(range,90)
  assert.equal(JSON.stringify({plan,log}),before)
 }
 reset()
 console.log('PASS W5.31 JA/EN start/end steps, repeated end edits, inclusive date ranges, custom dates, cancel, table, rates, single day, month changes, leap day, 90-day boundaries and review fallback')
}
vm.runInNewContext('('+reviewPeriodTests.toString()+')()',context)

function automaticChartTests(){
 const checkControls=()=>{
  assert.deepEqual([...page().matchAll(/id="view-([^"]+)"/g)].map(m=>m[1]),['chart','table'])
  assert(page().includes('id="view-chart" aria-pressed="true"'))
  assert(page().includes('>'+L('グラフ','Chart')+'</button>'))
 }
 const page=()=>$('app').innerHTML
 for(lang of ['ja','en']){
  reset();openReview()
  const original=JSON.stringify({log,plan,date,reportDays})
  const ds=days(today,7)
  checkControls()
  assert.equal(comparison.view,'chart')
  compareStep(2)
  assert.equal(comparison.day,ds[2])
  assert.deepEqual([...page().matchAll(/data-line="([^"]+)"/g)].map(m=>m[1]),['MO01','MO02'])
  assert.equal((page().match(/class="comparePlot"/g)||[]).length,2)
  assert.equal((page().match(/class="valueBar"/g)||[]).length,7)
  assert(!page().includes('relativeNote')&&!page().includes(L('右軸','Right · ')))
  compareStep(6);assert.equal($('cursorOverlayMO01').style.left,'100%')
  assert.equal($('readingMO01').textContent,L('未回答','Unanswered'))
  compareShift(-1);assert.equal($('scrubOverlayMO01').value,5)
  assert.equal($('scrubSL01').value,5)
  highlightLine('MO01');assert.equal(comparison.highlight,'MO01')
  assert(page().indexOf('data-line="MO01"')>page().indexOf('data-line="MO02"'))
  highlightLine('MO01');assert.equal(comparison.highlight,null)
  setCompareView('table');assert(page().includes('chosenDay'))
  setCompareView('chart');assert.equal(comparison.day,ds[5])
  checkControls();assert(page().includes('id="scrubOverlayMO01"'))
  trendPicker();selectComparison('all');applyComparison()
  assert(!page().includes('relativeNote'));assert.equal(comparison.view,'chart')
  for(const id of comparison.ids)assert(page().includes('data-series="'+id+'"'))
  for(const id of ['EN01','SL01','SL03','EX01'])assert(!page().includes('data-line="'+id+'"'))
  const binary=page().split('data-series="EX01"')[1].split('</section>')[0]
  assert.equal((binary.match(/<circle cx=/g)||[]).length,7)
  assert(!binary.includes('stroke-linejoin')&&binary.includes(L('いいえ','No')))
  assert.equal((page().match(/class="comparePlot"/g)||[]).length,5)
  for(const i of [1,2,3]){changeRange(i);assert(!/NaN|Infinity|undefined/.test(page()))}
  assert.equal(JSON.stringify({log,plan,date,reportDays}),original)
  reset();log={};plan=['MO01','MO02','SL04','SL05','EX06','MD11'].map(item)
  const put=(i,id,v)=>log[ds[i]+'_'+id]=[{state:'answered',v}]
  put(0,'MO01','1');put(2,'MO01','3');put(2,'MO02','3')
  put(0,'SL04',ds[0]+'T23:50');put(1,'SL05',ds[1]+'T00:10')
  put(2,'MD11','<memo>');put(2,'EX06',['1','3'])
  openReview();checkControls()
  const axis=sharedAxis(['SL04','SL05'].map(id=>comparisonSeries(id,ds)))
  assert.equal(axis.hi-axis.lo,60)
  assert.equal((page().match(/class="overlayGraph"/g)||[]).length,2)
  compareStep(2)
  for(const key of ['OverlayMO01','OverlaySL04','EX06','MD11'])assert.equal($('scrub'+key).value,2)
  assert.equal(new Set([...page().matchAll(/class="compareTrack" style="left:([^;]+;right:[^;]+)/g)].map(m=>m[1])).size,1)
  assert(page().includes('&lt;memo&gt;')&&page().includes('scrubEX06'))
  const path=page().match(/data-line="MO01"[^>]*>\s*<path d="([^"]+)"/)[1]
  assert.equal(path.split('M').length,3);assert(!path.includes('L'))
  range=1;setDate(ds[0])
  checkControls();assert(!page().includes('class="overlayGraph"'))
  assert.deepEqual(comparison.tracks,[])
  assert.equal((page().match(/data-series="/g)||[]).length,6)
  setDate(ds[2])
  assert(page().includes('data-line="MO01"')&&!/NaN|Infinity|id="scrub/.test(page()))
  trendPicker();selectComparison('none');pickComparison('MO02',true);applyComparison()
  assert.equal(comparison.view,'chart')
  checkControls();assert(!page().includes('class="overlayGraph"'))
  trendPicker();pickComparison('MO01',true);applyComparison()
  checkControls();assert(page().includes('data-line="MO01"'))
  reset();plan=['SL01','MO01','EN01','EX01'].map(item)
  openReview();checkControls()
  assert.equal((page().match(/data-series="/g)||[]).length,4)
  reset()
 }
 console.log('PASS W5.34 JA/EN automatic charts, related overlays, individual bar and dot plots, all 264 prompts, shared and mixed scales, midnight, focus, dates, gaps, text, one day and table')
}
vm.runInNewContext('('+automaticChartTests.toString()+')()',context)

function momentTests(){
 const id='bdsx',f=scales[id],groups=[0,3,1,2,2,3,0,2,1,3,0,1,0,3,1,3,0,2,0,2]
 assert.equal(f.edition,'2016')
 const flat=f.domains.flatMap(g=>g.items).sort((a,b)=>a-b)
 assert.deepEqual(flat,Array.from({length:20},(_,i)=>i+1))
 for(const value of [0,1,2]){
  const s=scaleScore(id,Array(20).fill(value))
  assert.deepEqual(s.domains,[6,4,5,5].map(n=>n*value))
  assert(!('score' in s||'raw' in s))
  for(let i=0;i<20;i++){
   const v=Array(20).fill(0);v[i]=value
   assert.deepEqual(scaleScore(id,v).domains,[0,1,2,3].map(k=>groups[i]===k?value:0))
   v[i]=null;assert.equal(scaleScore(id,v).domains,null)
   for(const invalid of [-1,0.5,3,'skip',undefined,'2']){v[i]=invalid;assert.throws(()=>scaleScore(id,v))}
  }
 }
 for(const l of ['ja','en']){
  reset();lang=l;openScaleList()
  const diary=JSON.stringify([plan,log]),q=f[l]
  setDate(shift(today,-2));openForm(id);assert(!formDrafts.has(id))
  setDate(today);openForm(id)
  const sheet=$('sheet').innerHTML,d=formDrafts.get(id)
  assert.equal(d.end,today);assert.equal(d.start,today)
  assert.match(d.clock,/^\d\d:\d\d:\d\d$/)
  assert.equal((sheet.match(/<fieldset/g)||[]).length,20)
  assert.equal((sheet.match(/pickForm\(/g)||[]).length,60)
  assert(sheet.includes('Table 2')&&sheet.includes('CC BY 4.0'))
  assert(!/DC\/TMD|skipChoice|\/ 40|次回の目安/.test(sheet))
  assert(sheet.includes(L('日本語試訳','2016 · EN')))
  let position=-1
  for(const item of q.items){
   const at=sheet.indexOf(E(item)+'</legend>')
   assert(at>position);position=at
  }
  for(let i=0;i<19;i++)pickForm(id,i,groups[i]===3?2:1)
  assert($('saveFormButton').disabled);saveForm(id);assert(!formHistory.size)
  requestClose();toggleLang();openForm(id);assert(!$('sheet').open);toggleLang();openForm(id)
  assert.equal(formDrafts.get(id).key,d.key)
  pickForm(id,19,0);assert(!$('saveFormButton').disabled)
  pickForm(id,19,0);assert($('saveFormButton').disabled)
  pickForm(id,19,0);saveForm(id)
  const a=recentForms()[0]
  assert.deepEqual(a.domains,[6,4,4,10])
  assert.deepEqual(a.startedAt,d.startedAt)
  assert.equal(a.translationVersion,l==='ja'?'0.1':null)
  assert(!formConflict('phq9',date)&&!formConflict('dmx12',date))
  openForm(id);assert(formDrafts.get(id).values.every(x=>x===null))
  for(let i=0;i<20;i++)pickForm(id,i,0)
  saveForm(id);const b=recentForms()[0]
  assert.notEqual(a.key,b.key);assert.deepEqual(b.domains,[0,0,0,0])
  assert.equal(eligibleForms([today]).length,2)
  assert.equal(eligibleForms([shift(today,-1)]).length,0)
  tab=3;render()
  assert(!reportScaleIds.has(id));bulkReport(false)
  const dailyBefore=reportSnapshot().groups
  assert.equal(reportSnapshot().supplements.length,0)
  setScaleSelection(id,true)
  const r=reportSnapshot(),x=r.supplements.find(item=>item.detail.includes('10 / 10'))
  assert.equal(r.supplements.length,2)
  assert.deepEqual(r.scaleTrends[0].plots[3].values,[10,0])
  assert(x.label.includes('BDSx')&&x.label.includes('2016')&&!x.label.includes('DC/TMD'))
  if(l==='ja')assert(x.label.includes('未検証'))
  assert(x.detail.includes(a.clock)&&x.detail.includes('10 / 10'))
  for(const g of f.domains)assert(x.detail.includes(g[l]))
  window.onbeforeprint();assert($('print').innerHTML.includes('printPaper'));assert(pdfView.doc.description(0).includes('BDSx'))
  const draw=[],create=document.createElement
  const canvas={scale(){},fillRect(){},beginPath(){},arc(){},fill(){},moveTo(){},lineTo(){},stroke(){},measureText(t){return {width:t.length*8}},fillText(t){draw.push(t)}}
  document.createElement=()=>({getContext:()=>canvas,toDataURL:()=>'data:image/jpeg;base64,/9j/2Q=='})
  try {assert.equal(pdfBlob(r,true).type,'application/pdf')} finally {document.createElement=create}
  assert(draw.includes(x.label)&&draw.join('').includes('10 / 10'))
  assert(!draw.join('').includes(q.items[0]))
  assert.deepEqual(reportSnapshot().groups,dailyBefore)
  toggleLang()
  if(l==='ja')assert(reportSnapshot().supplements[0].label.includes('unvalidated'))
  toggleLang();tab=2;openForm(id,a.end,a.key);pickForm(id,0,2);saveForm(id)
  assert.equal(formHistory.size,2);assert.equal(formHistory.get(a.key).length,2)
  const rev=formHistory.get(a.key).at(-1)
  assert.equal(rev.startedAt,a.startedAt);assert.equal(rev.clock,a.clock)
  assert.deepEqual(rev.domains,[7,4,4,10]);assert.deepEqual(a.domains,[6,4,4,10])
  assert(!reportScaleIds.has(id));deleteForm(a.key);assert.equal(recentForms()[0].key,b.key)
  assert.equal(JSON.stringify([plan,log]),diary)
  reset();assert(!formHistory.size&&!formDrafts.size&&!reportScaleIds.size)
 }
 console.log('PASS W5.38 BDSx all 20 domain assignments, JA/EN moment, edits, repeat check-ins, no backdating, report/print/PDF, diary isolation')
}
vm.runInNewContext('('+momentTests.toString()+')()',context)

function checkLayoutTests(){
 for(const locale of ['ja','en']){
  reset();lang=locale;openScaleList()
  const start=periodicPage()
  assert(!start.includes("historyPanel")&&scaleHistoryPage().includes("historyEmpty"))
  const list=start.split('class="card checkList">')[1]
  assert(!/moodChoice|chooseCheckMode|短く|詳しく|>Brief<|>Detailed<|tabset/.test(list))
  let prev=-1
  for(const id of ['bdsx','dmx12','phq4','phq9','gad7','phq15']){
   const pos=list.indexOf('aria-label="'+scales[id].name+' · ')
   assert(pos>prev);prev=pos
  }
  assert(!start.includes('id="checkHistory"'))
  assert(!start.includes('checkResources')&&!start.includes('openScaleSources()'))
  assert.equal(start.split(checkDates(today,14)).length-1,3)
  openForm('phq9');pickForm('phq9',0,1);closeSheet()
  assert(periodicPage().includes('PHQ-9 · '+L('再開する','Resume')))
  assert(!formConflict('gad7',today));assert.equal(formConflict('phq4',today).id,'phq9')
  setDate(shift(today,-1))
  assert(periodicPage().includes(checkDates(today,14))&&periodicPage().includes(checkDates(date,14)))
  assert(!formConflict('phq4',date))
  dropDraft('phq9');setDate(today)
  openForm('phq4');pickForm('phq4',0,1);closeSheet()
  assert(periodicPage().includes('PHQ-4 · '+L('再開する','Resume')))
  openForm('phq4');for(let i=1;i<4;i++)pickForm('phq4',i,0)
  saveForm('phq4')
  const page=periodicPage(),record=formRecord(recentForms()[0])
  assert(page.includes("openScaleHistory()")&&!scaleHistoryPage().includes("historyEmpty"))
  assert.equal(formConflict('phq9',date).id,'phq4')
  assert.equal(formConflict('gad7',date).id,'phq4')
  assert(page.includes('PHQ-9')&&page.includes('GAD-7')&&!page.includes('aria-label="PHQ-9 · '))
  assert(record.includes('1 / 12')&&record.includes('datetime='))
  assert(record.indexOf('recordScore')<record.indexOf('<details>'))
  assert(record.indexOf('deleteForm')>record.indexOf('<details>')&&record.indexOf('deleteForm')<record.indexOf('</details>'))
  assert(record.indexOf('2016-06-10')>record.indexOf('<details>')||locale==='en')
 }
 reset();lang='ja'
 console.log('PASS W5.40 six visible check-ins, overlap and individual periods, drafts, history link, score and edit disclosure in JA/EN')
}
vm.runInNewContext('('+checkLayoutTests.toString()+')()',context)

function demoHistoryTests(){
 for(const l of ['ja','en']){
  lang=l;bootDemo('?check=all&view=history')
  assert.equal(tab,2);assert.equal(review,2)
  const records=recentForms(),[pm,am,mixed]=records
  assert.equal(records.length,25);assert.equal(new Set(records.map(r=>r.id)).size,6)
  assert.equal((scaleHistoryPage().match(/class="sampleBadge"/g)||[]).length,25)
  for(const d of records){
   assert(d.end<today&&d.demo&&d.lang===lang)
   assert(scored(d.id,d));assert(!formConflict(d.id,today))
   const result=scaleScore(d.id,d.values);assert.deepEqual(result.domains??result.score,d.domains??d.score)
  }
  assert.equal(pm.end,am.end);assert.equal(pm.clock,'20:30:00');assert.equal(am.clock,'08:15:00')
  assert.notDeepEqual(pm.domains,am.domains)
  assert.deepEqual(formHistory.get(mixed.key).map(r=>r.score),[7,6])
  assert(!reportScaleIds.size);assert.equal(reportSnapshot().supplements.length,0)
  assert(!scaleHistoryPage().includes(L('次回の目安','Next suggested date')))
  setScaleSelection(pm.id,true);assert(reportSnapshot().supplements[0].label.includes(L('サンプル','Sample')))
  openForm(mixed.id,mixed.end,mixed.key);pickForm(mixed.id,0,0);saveForm(mixed.id)
  const revised=formHistory.get(mixed.key).at(-1)
  assert(revised.demo);assert.equal(revised.score,5)
  deleteForm(mixed.key);assert.equal(formHistory.size,24)
  openForm('phq4');for(let i=0;i<4;i++)pickForm('phq4',i,0)
  saveForm('phq4');assert(!recentForms()[0].demo)
  assert(!formRecord(recentForms()[0]).includes('sampleBadge'))
  restart(true);assert(!formHistory.size&&!reportScaleIds.size);assert(scaleHistoryPage().includes('historyEmpty'))
  restart(false);assert.equal(formHistory.size,25)
  startTrial(true);assert(!formHistory.size);stopTrial()
 }
 lang='ja';reset()
 console.log('PASS W5.41 demo history link, all scales, timestamps, revisions, sample attribution, report opt-in, empty and restore')
}
vm.runInNewContext('('+demoHistoryTests.toString()+')()',context)

function scaleTrendTests(){
 for(const l of ['ja','en']){
  lang=l;bootDemo('?view=history')
  const records=recentForms(),page=scaleHistoryPage()
  assert.equal(historyScale,'bdsx')
  assert.equal((page.match(/class="scaleChoice"/g)||[]).length,6)
  assert.equal((page.match(/class="scoreStrip /g)||[]).length,9)
  assert(!/NaN|Infinity|undefined/.test(checkHistory(records)))
  for(const [id,max] of Object.entries({phq4:12,phq9:27,gad7:21,phq15:30,dmx12:36,bdsx:null})){
   const all=scaleSeries(records.filter(r=>r.id===id))
   assert.equal(all.length,1)
   const [rows]=all,plots=scorePlots(rows)
   assert(rows.length>=2)
   assert(rows.every((r,i)=>!i||r.startedAt>rows[i-1].startedAt))
   assert.deepEqual(plots.map(p=>p.max),max?[max]:[12,8,10,10])
   plots.forEach((p,i)=>assert.deepEqual(p.values,rows.map(r=>max?r.score:r.domains[i])))
   const chart=historyPlot(rows,id+'-0')
   assert.equal((chart.match(/<circle /g)||[]).length,rows.length*plots.length)
   if(!max){
    assert(chart.includes('20:30:00'))
    pickHistoryPoint('bdsx-0',rows.length-2)
    assert($('bdsx-0').innerHTML.includes('08:15:00</time>'))
   }
   if(id==='dmx12')assert.deepEqual(plots[0].values,[11,8,14,9,6])
  }
  showHistoryScale('dmx12')
  assert($('history-bdsx').hidden&&!$('history-dmx12').hidden)
  const mixed=records.find(r=>r.id==='dmx12')
  deleteForm(mixed.key)
  assert.equal(historyScale,'dmx12')
  assert.deepEqual(scorePlots(scaleSeries(recentForms().filter(r=>r.id==='dmx12'))[0])[0].values,[11,8,14,9])
  openForm('phq4');for(let i=0;i<4;i++)pickForm('phq4',i,0)
  saveForm('phq4')
  assert.equal(historyScale,'phq4')
  const split=scaleSeries(recentForms().filter(r=>r.id==='phq4'))
  assert.equal(split.length,2)
  assert(split[1].every(r=>r.demo))
  assert.deepEqual(scorePlots(split[0])[0].values,[0])
  const single=historyPlot(split[0],'phq4-0')
  assert(single.includes('<circle ')&&!single.includes('<polyline')&&!single.includes('NaN'))
  const d=newForm('phq15',today);d.values=[2,...Array(13).fill(0),'skip']
  const estimated={...d,...scaleScore(d.id,d.values)}
  assert(historyPlot([estimated],'phq15-0').includes('2.1*'))
  assert.equal(scaleSeries([estimated,{...estimated,lang:l==='ja'?'en':'ja'},{...estimated,rule:'2'}]).length,3)
  restart(true);assert(!scaleHistoryPage().includes('class="scoreStrip '))
 }
 lang='ja';reset()
 console.log('PASS W5.42 JA/EN scale groups, chronological points, BDSx time selection, latest revision, deletion, single zero, prorating, sample and version separation')
}
vm.runInNewContext('('+scaleTrendTests.toString()+')()',context)

function scaleNameTests(){
 const labels={
  ja:['今の気分と心身の状態','焦り・いらだち・衝動性','抑うつと不安','抑うつ症状','不安症状','身体症状'],
  en:['Current mood and physical state','Agitation, irritability and impulsivity','Depression and anxiety','Depressive symptoms','Anxiety symptoms','Physical symptoms']
 }
 for(const l of ['ja','en']){
  lang=l;bootDemo('?view=scales')
  assert.equal(tab,1);assert(viewingScales())
  const heading=L('評価尺度','Assessment scales')
  assert(reviewHeader().includes(heading))
  assert(questionsPage().includes(heading))
  assert(appendixOptions().includes(L('評価尺度','Assessment scales')))
  const page=periodicPage(),list=page.split('class="card checkList">')[1]
  const rows=list.split('<section class="checkRow ').slice(1)
  assert.equal(rows.length,6)
  assert(!/定期評価|今の気分と症状|からだの状態|NaN|undefined/.test(page))
  assert(page.includes(L('抑うつ性混合状態','depressive mixed state')))
  const ids=['bdsx','dmx12','phq4','phq9','gad7','phq15']
  for(const [i,id] of ids.entries()){
   const display=labels[l][i],name=scales[id].name
   assert.equal(rows[i].split('<h2>').length,2)
   assert(rows[i].includes('<h2>'+display+'</h2>')&&rows[i].includes('<strong>'+name+'</strong>'))
   assert(rows[i].includes(id==='bdsx'?L('今この瞬間','Right now'):checkDates(today,scales[id].days)))
   assert(scaleHistoryPage().includes('<h3>'+name+' <span>'+display+'</span></h3>'))
   assert(formRecord(recentForms().find(r=>r.id===id)).includes('<span>'+display+'</span>'))
   openForm(id)
   assert($('sheet').innerHTML.includes('id="sheetTitle"><span class="scaleCode">'+name+'</span> '+display+'</h2>'))
   closeSheet();dropDraft(id)
  }
 }
 lang='ja';reset()
 console.log('PASS W5.43 six independent scale rows, names across navigation, forms, history and appendix in JA/EN')
}
vm.runInNewContext('('+scaleNameTests.toString()+')()',context)

function scaleScheduleTests(){
 let raw='old'
 const scalePlanKey='bql.scalePlans.v1'
 window.localStorage={getItem(k){assert.equal(k,scalePlanKey);return raw},setItem(k,v){assert.equal(k,scalePlanKey);raw=v},removeItem(k){assert.equal(k,scalePlanKey);raw=null}}
 function set(id,n,day=today,time='',keep=false){
  editScalePlan(id)
  $('planRepeat').value=[1,7,14,28].includes(n)?String(n):'custom'
  $('planDays').value=String(n);$('planDate').value=day
  $('planTime').value=time;$('planNotify').checked=!!time;$('planKeep').checked=keep
  updateScaleFields();saveScalePlan(id)
 }
 function answer(id){
  openForm(id)
  for(let i=0;i<scales[id].ja.items.length;i++)pickForm(id,i,1)
  saveForm(id)
 }
 for(const l of ['ja','en']){
  lang=l;bootDemo('?check=all&view=scales')
  const baseline=todayPage(),savedLog=JSON.stringify(log),first=today
  assert.equal(scalePlans.size,0);assert.equal(todayScales(),'')
  for(const [id,n] of Object.entries({bdsx:1,dmx12:7,phq4:14,phq9:14,gad7:14,phq15:28})){
   editScalePlan(id)
   const markup=$('sheet').innerHTML
   assert(markup.includes(`value="${n}" selected`))
   assert(markup.includes(`min="${first}" value="${first}"`))
   assert(!markup.includes('planKeep'))
   closeSheet()
   set(id,n)
   assert.deepEqual(dueScales(),[id])
   assert(todayPage().includes('class="scaleDue"'))
   assert(todayPage().includes('aria-valuenow="1"'))
   assert(todayScales().includes(scaleTitle(id)))
   setDate(shift(first,-1));assert(!todayScales());setDate(first)
   disableScalePlan(id);assert.equal(todayPage(),baseline)
  }
  set('phq4',0);assert($('sheet').open&&!scalePlans.size);closeSheet()
  set('phq4',366);assert($('sheet').open&&!scalePlans.size);closeSheet()
  set('phq4',7,shift(first,-1));assert($('sheet').open&&!scalePlans.size);closeSheet()
  set('dmx12',10,shift(first,2))
  assert.equal(todayScales(),'')
  set('phq9',14,today,'19:55',true);set('gad7',7,today,'19:55')
  assert.deepEqual(dueScales(),['phq9','gad7'])
  assert.equal(raw,null)
  checkReminders('12:00');assert(!scalePlans.get('phq9').notified)
  checkReminders('19:55');assert.equal(scalePlans.get('gad7').notified,today)
  $('toast').textContent='';checkReminders('19:55');assert.equal($('toast').textContent,'')
  editScalePlan('phq4');assert($('sheet').innerHTML.includes('PHQ-9 / GAD-7'));closeSheet()
  set('phq4',14);assert.deepEqual(dueScales(),['phq4']);assert.equal(raw,null)
  returnToday();openForm('phq4');pickForm('phq4',0,1);closeSheet()
  assert(todayScales().includes(L('再開する','Resume')))
  dropDraft('phq4');answer('phq4')
  assert.equal(scalePlans.get('phq4').next,shift(first,14))
  assert.equal(todayScales(),'');assert.equal(JSON.stringify(log),savedLog)
  assert.equal(reportScaleIds.size,0)
  set('phq9',14);assert($('sheet').open);closeSheet()
  set('phq9',14,shift(first,1));assert(!scalePlans.has('phq4'))
  skipScaleOnce('phq9');assert.equal(scalePlans.get('phq9').next,shift(first,1))
  setClock(shift(first,2));syncDay();assert.deepEqual(dueScales(),['dmx12','phq9'])
  setClock(shift(first,40));syncDay();assert.equal((todayScales().match(/class="scaleDue"/g)||[]).length,2)
  skipScaleOnce('phq9');assert.equal(scalePlans.get('phq9').next,shift(today,14))
  answer('dmx12');assert.equal(scalePlans.get('dmx12').next,shift(today,10));assert(!todayScales())
  const next=scalePlans.get('dmx12').next
  openForm('dmx12');pickForm('dmx12',1,0);saveForm('dmx12')
  assert.equal(scalePlans.get('dmx12').next,next)
  restart(true);assert(!scalePlans.size)
  set('phq15',28,shift(today,12),'',true)
  answer('phq15');assert.equal(scalePlans.get('phq15').next,shift(today,28))
  assert.equal(raw,null)
  set('bdsx',1);answer('bdsx');answer('bdsx')
  assert.equal(scalePlans.get('bdsx').next,shift(today,1))
  assert.equal(recentForms().filter(r=>r.id==='bdsx').length,2)
  bootDemo('')
  assert.equal(scalePlans.size,0)
  assert(!recentForms().some(r=>!r.demo))
  raw=JSON.stringify({phq15:{interval:28,next:today,time:''}})
  bootDemo('?demo=empty')
  assert.equal(raw,null);assert.equal(scalePlans.size,0)
  set('dmx12',7,today,'09:30',true);restart(false)
  assert.equal(raw,null);assert(!scalePlans.size)
 }
 delete window.localStorage
 lang='ja';reset()
 console.log('PASS W5.44 scale schedules JA/EN: 6 defaults, dates, custom intervals, session-only, skip, reminders, rollover, drafts, overlap, manual answers, edits, reset and isolation')
}
vm.runInNewContext(source+'\n;('+scaleScheduleTests.toString()+')()',{
 ...context,window:{addEventListener(){}},Date:Clock,setClock(day){stamp=new Date(day+'T15:00:00').valueOf()}
})

function scaleGuideTests(){
 const maxima={dmx12:36,phq4:12,phq9:27,gad7:21,phq15:30}
 for(const l of ['ja','en']){
  lang=l;bootDemo('?view=scales')
  const page=periodicPage()
  assert.equal((page.match(/class="scaleGuide guide-list"/g)||[]).length,6)
  assert.equal((scaleHistoryPage().match(/class="scaleGuide guide-history"/g)||[]).length,6)
  for(const id of Object.keys(scaleDisplay)){
   const guide=scaleGuides[id], [intro,scope,score,limit]=guide[l]
   const list=checkRow(id), history=scaleHistory(recentForms().filter(r=>r.id===id))
   openForm(id)
   const form=$('sheet').innerHTML
   assert(list.includes(E(intro))&&list.indexOf(E(intro))<list.indexOf('class="scaleOption'))
   assert(form.includes(E(scope))&&form.indexOf(E(scope))<form.indexOf('<fieldset'))
   assert(history.includes(E(score))&&history.indexOf(E(score))<history.indexOf('class="plotHeading"'))
   for(const html of [list,form,history]){
    assert(html.includes(E(limit))&&html.includes(guide.ref))
    assert(html.includes(guide.pmid?'pubmed.ncbi.nlm.nih.gov/'+guide.pmid:scales[id].article))
    assert.equal(html.includes(L('補足質問は得点に含めません','extra question about daily functioning')),!!scales[id][l].extra)
   }
   if(id==='bdsx')assert(limit.includes(L('未検証','not been tested')))
   else {
    const f=scales[id][l], max=scaleScore(id,f.items.map(()=>f.choices.length-1)).score
    assert.equal(max,maxima[id]);assert(score.includes(L('0〜','0–')+max))
   }
   closeSheet();dropDraft(id)
  }
 }
 lang='ja';reset()
 console.log('PASS W5.45 JA/EN 6 guides, summary, form, history, references, score ranges and optional items')
}
vm.runInNewContext('('+scaleGuideTests.toString()+')()',context)

function appointmentReportTests(){
 for(const l of ['ja','en']){
  lang=l;bootDemo('?check=all&view=report')
  assert.equal(tab,3)
  assert.deepEqual(selectedReport(),reportIds().filter(id=>reviewIds().includes(id)))
  assert.equal(reportScaleIds.size,0)
  bulkReport(false)
  assert(!reportSet.size&&!reportScaleIds.size&&!includeNote)
  assert.equal(reportCounts(reportSnapshot()),'')
  assert($('exportButtons').hidden&&$('reportJump').hidden)
  assert(!/scaleRangeHint|日以上に広げると|Extend the range to/.test(appendixOptions()))
  assert.equal((appendixOptions().match(/type="checkbox"/g)||[]).length,1)
  const selected=recentForms()[0]
  setScaleSelection(selected.id,true)
  assert.equal(reportCounts(reportSnapshot()),L('評価尺度 6件','6 scale results'))
  assert(!$('pdf').disabled&&!$('printButton').disabled&&!$('reportJump').hidden)
  reportedNote='<draft>';reportPreview()
  assert(!$('preview').innerHTML.includes('draft>'))
  includeNote=true;setScaleSelection(selected.id,false)
  assert.equal(reportCounts(reportSnapshot()),L('相談メモ','Discussion note'))
  toggleReport({checked:true},'SL01');setScaleSelection(selected.id,true)
  assert(!$('pdf').disabled&&!$('printButton').disabled)
  assert(!JSON.stringify(reportSnapshot().groups).includes('draft'))
  const before=JSON.stringify(reportSnapshot()),ask=confirm
  try{
   confirm=()=>false;changeReport(3)
   assert.equal(JSON.stringify(reportSnapshot()),before)
  }finally{confirm=ask}
  review=2;range=14
  reviewCalendar(true)
  assert(!periodDraft.single)
  pickReviewDate(shift(today,-39));pickReviewDate(today)
  applyReviewPeriod()
  assert.equal(range,14);assert.equal(reportDays,40)
  assert.equal(reportSnapshot().ds.length,40)
  assert(appendixOptions().includes('id="allScales"')&&appendixOptions().includes('id="clearScales"'))
  assert.equal((appendixOptions().match(/type="checkbox"/g)||[]).length,6)
  assert(!appendixOptions().includes('disabled'))
  assert(!includeNote&&reportScaleIds.size===0&&reportSet.size===reportIds().filter(id=>reviewIds().includes(id)).length&&!$('pdf').disabled)
  assert.equal(reportedNote,'<draft>')
  reviewCalendar(true);pickReviewDate(shift(today,-1));closeSheet()
  assert.equal(reportDays,40);assert.equal(date,today)
  reviewCalendar(true);pickReviewDate(shift(today,-1));pickReviewDate(shift(today,-1));applyReviewPeriod()
  assert.equal(reportDays,1);assert.equal(reportEnd,shift(today,-1));assert.equal(date,today)
  assert(eligibleForms(reportSnapshot().ds).every(x=>x.key.includes('bdsx')))
  changeReport(3);assert.equal(reportDays,90)
  assert.equal(eligibleForms(reportSnapshot().ds).length,25)
  setReportPeriod(today,91);assert.equal(reportDays,90);assert.equal(reportEnd,shift(today,-1));assert.equal(date,today)
 }
 lang='ja';reset()
 console.log('PASS W5.46 JA/EN report ranges, cancellation, selection reset, eligible scales, memo-only, score-only and demo link')
}
vm.runInNewContext('('+appointmentReportTests.toString()+')()',context)
function reportDefaultsTests(){
 for(lang of ['ja','en']){
  reset();log={};plan=['MO01','MO02'].map(item)
  for(const id of ['MO01','MO02','EN01'])log[today+'_'+id]=[{state:'answered',v:'3'}]
  go(3)
  assert.deepEqual(selectedReport(),['MO01','MO02'])
  go(1);toggleQ('MO02');go(3)
  assert.deepEqual(selectedReport(),['MO01'])
  toggleReport({checked:true},'MO02');go(0);go(3)
  assert.deepEqual(selectedReport(),['MO01','MO02'])
  changeReport(1);assert.deepEqual(selectedReport(),['MO01'])
  bulkReport(true);assert.deepEqual(selectedReport(),reportIds())
  bulkReport(false);go(1);go(3);assert(!selectedReport().length)
  plan=[];changeReport(2)
  assert(!selectedReport().length&&$('exportButtons').hidden)
  assert($('app').innerHTML.includes('class="pastPicks"'))
  toggleReport({checked:true},'EN01');assert.deepEqual(selectedReport(),['EN01'])
  assert(reportSnapshot().groups[0].stats.n===1)
 }
 reset()
 console.log('PASS JA/EN active-only defaults, pause, manual picks, range reset, bulk controls and history only')
}
vm.runInNewContext('('+reportDefaultsTests.toString()+')()',context)
function signedReportTests(){
 for(const l of ['ja','en']){
  lang=l;reset();log={};plan=['MO15','PH14'].map(item);reportedNote='DRAFT'
  date=shift(today,-3)
  for(const id of ['MO15','MO01','SL02','SL07','RV01'])assert(diaryContext(get(id)).includes(fmt(date)),id)
  assert(!diaryContext(get('MD09')).includes(fmt(date)))
  date=today
  const ds=days(today,7)
  ds.forEach((d,i)=>log[d+'_MO15']=[{state:'answered',v:String(i-3),at:d+' 20:00'}])
  log[today+'_PH14']=[{state:'answered',v:'no',at:today+' 20:00'}]
  reportDays=7;go(3)
  assert.deepEqual(selectedReport(),['MO15','PH14'])
  assert.equal(reportSnapshot().note,'')
  assert.deepEqual(series('MO15',ds).a,[-3,-2,-1,0,1,2,3])
  assert.equal(reportSnapshot().groups[0].stats.value,L('−3 〜 +3','−3 to +3'))
  const ask=confirm
  try{
   confirm=()=>{throw Error('PH14 should never need approval')}
   assert(readyPdf()&&prepareReportPrint())
   for(const [id,v] of [['IM08','yes'],['IM09','3'],['FI02',0],['FD08','yes'],['MD11','FICTITIOUS']]){
    log[today+'_'+id]=[{state:'answered',v,standalone:true,...(id==='FD08'?{detail:'EXAMPLE'}:{})}]
   }
   bulkReport(true)
   for(const detailed of [false,true]){
    $('pdfMode').value=detailed?'detail':'summary';reportPreview()
    let calls=0
    confirm=message=>{
     calls++
     for(const id of ['IM08','IM09','FI02'])assert(message.includes(get(id).question[lang]))
     for(const id of ['MD11','FD08'])assert.equal(message.includes(get(id).question[lang]),detailed)
     assert(!message.includes(get('PH14').question[lang])&&!message.includes('FICTITIOUS')&&!message.includes('EXAMPLE'))
     return calls>1
    }
    assert(!readyPdf());assert.equal(calls,1)
    assert(readyPdf());assert.equal(calls,2)
   }
   for(const id of ['IM08','IM09','FI02','MD11','FD08'])delete log[today+'_'+id]
  }finally{confirm=ask}
  bulkReport(false);go(0);go(3)
  assert(!reportSet.size&&!reportScaleIds.size&&!readyPdf())
  bulkReport(true)
  assert(!includeNote&&reportSet.size===2)
  reset()
 }
 console.log('PASS JA/EN signed endpoints, neutral, default all, clear across tabs, memo exclusion and export consent')
}
vm.runInNewContext('('+signedReportTests.toString()+')()',context)

function reportTrendTests(){
 for(const l of ['ja','en']){
  lang=l;bootDemo('?check=all&view=report');changeReport(3)
  bulkReport(false)
  const empty=reportSnapshot()
  assert.deepEqual(empty.scaleTrends,[])
  for(const id of Object.keys(scaleDisplay))setScaleSelection(id,true)
  const snap=reportSnapshot()
  assert.equal(snap.scaleTrends.length,6)
  assert.equal(snap.supplements.length,25)
  assert.deepEqual(snap.groups,empty.groups)
  const charts=appendixHtml(snap)
  assert.equal((charts.match(/<svg viewBox/g)||[]).length,9)
  assert.equal((charts.match(/<polyline /g)||[]).length,9)
  assert.equal((charts.match(/<circle /g)||[]).length,43)
  assert(!/pickHistoryPoint|onclick|undefined|NaN|Infinity/.test(charts))
  assert(charts.includes('08:15')&&charts.includes('20:30'))
  for(const t of snap.scaleTrends){
   assert.deepEqual(t.plots.map(p=>p.max),({bdsx:[12,8,10,10],dmx12:[36],phq4:[12],phq9:[27],gad7:[21],phq15:[30]})[t.id])
   assert(t.dates.every((d,i)=>!i||d.end>=t.dates[i-1].end))
   assert(!/startedAt|completedAt|respondent|"extra"|revision|zone/.test(JSON.stringify(t)))
   assert(t.details.every(line=>charts.includes(E(line))))
  }
  assert.deepEqual(snap.scaleTrends[1].plots[0].values,[11,8,14,9,6])
  window.onbeforeprint()
  assert.equal(($('print').innerHTML.match(/printPaper/g)||[]).length,pdfView.doc.count)
  const draw=[],points=[],segments=[],create=document.createElement
  const canvas={scale(){},fillRect(){},measureText(t){return {width:t.length*8}},
   fillText(t,x,y){draw.push(t);assert(y>=0&&y<1123)},beginPath(){},fill(){},stroke(){},moveTo(){},
   lineTo(x,y){segments.push([x,y])},arc(x,y){assert(x>=335&&x<=732&&y>=96&&y<=1089);points.push([x,y])}}
  document.createElement=()=>({getContext:()=>canvas,toDataURL:()=>'data:image/jpeg;base64,/9j/2Q=='})
  try{
   assert.equal(pdfBlob(snap,true).type,'application/pdf')
   assert.equal(points.length,43);assert.equal(segments.length,34)
   assert(snap.scaleTrends.every(t=>draw.includes(t.title)))
   const omit=recentForms().find(d=>d.id==='dmx12'&&d.score===14)
   setScaleSelection('dmx12',false)
   assert(!reportSnapshot().scaleTrends.some(t=>t.id==='dmx12'))
   points.length=draw.length=0;pdfBlob(reportSnapshot(),true)
   assert.equal(points.length,38);assert(!draw.join('').includes('DMX-12'))
   deleteForm(omit.key);setScaleSelection('dmx12',true)
   const partial=reportSnapshot()
   assert.deepEqual(partial.scaleTrends[1].plots[0].values,[11,8,9,6])
   assert(!$('preview').innerHTML.includes(formPeriod(omit)))
   assert.equal($('print').innerHTML,'')
   points.length=draw.length=0;pdfBlob(partial,true)
   assert.equal(points.length,42);assert(!draw.join(' ').includes(formPeriod(omit)))
  }finally{document.createElement=create}
  clearScope();setScaleSelection('bdsx',true)
  assert.equal(reportSnapshot().supplements.length,6)
  setScaleSelection('bdsx',false);assert.equal(reportSnapshot().scaleTrends.length,0)
  const same=recentForms().filter(d=>d.id==='bdsx').slice(0,2)
  setReportPeriod(same[0].end,1);setScaleSelection('bdsx',true)
  assert.deepEqual(reportSnapshot().scaleTrends[0].dates.map(d=>d.clock),['08:15:00','20:30:00'])
  deleteForm(same[1].key)
  assert(!reportScaleIds.has('bdsx'))
  setScaleSelection('bdsx',true)
  const one=appendixHtml(reportSnapshot())
  assert(!one.includes('<polyline')&&one.includes('20:30')&&!one.includes('08:15'))
  setReportPeriod(today,90);bulkReport(false);setScaleSelection('phq15',true)
  const draft=newForm('phq15',today);draft.values=[2,...Array(13).fill(0),'skip']
  recordRevision(draft,scaleScore('phq15',draft.values),new Date().toISOString())
  assert(!reportScaleIds.has(draft.id))
  setScaleSelection(draft.id,true)
  const split=reportSnapshot()
  assert.equal(split.scaleTrends.length,2)
  assert(appendixHtml(split).includes('2.1*'))
  assert.equal((appendixHtml(split).match(/<polyline /g)||[]).length,1)
  changeReport(0);bulkReport(false);setScaleSelection('phq15',true)
  assert.equal(reportSnapshot().scaleTrends.length,0)
 }
 lang='ja';reset()
 console.log('PASS W5.47 JA/EN report charts: six scales, 43 points, PDF, print, omissions, single score, chronology, prorating, source separation')
}
vm.runInNewContext('('+reportTrendTests.toString()+')()',context)

function reportScaleChoiceTests(){
 for(const l of ['ja','en']){
  lang=l;bootDemo('?check=all&view=report')
  const boxes=()=>[...appendixOptions().matchAll(/<input type="checkbox" id="report-scale-([^"]+)"[^>]*>/g)]
  assert.deepEqual(boxes().map(x=>x[1]),['bdsx'])
  assert(!appendixOptions().includes('disabled'))
  assert(boxes().every(x=>!x[0].includes(' checked')));bulkReport(false)
  assert(!boxes().some(x=>x[0].includes(' checked')))
  assert(!/setAppendix|<details|<summary|pickAllScale|20:30:00|12問合計/.test(appendixOptions()))
  setScaleSelection('phq9',true);assert(!reportScaleIds.size)
  changeReport(3);bulkReport(false)
  for(const [id,count] of Object.entries({bdsx:6,dmx12:5,phq4:4,phq9:4,gad7:4,phq15:2})){
   setScaleSelection(id,true);setScaleSelection(id,true)
   const snap=reportSnapshot()
   assert.equal(snap.supplements.length,count)
   assert.deepEqual(snap.scaleTrends.map(t=>t.id),[id])
   assert.deepEqual(boxes().filter(x=>x[0].includes(' checked')).map(x=>x[1]),[id])
   setScaleSelection(id,false);assert(!reportSnapshot().supplements.length)
  }
  toggleReport({checked:true},'SL01')
  setScaleSelection('phq9',true);setScaleSelection('dmx12',true)
  assert.equal(reportSnapshot().supplements.length,9)
  const last=recentForms().find(d=>d.id==='phq9')
  deleteForm(last.key)
  assert.deepEqual([...reportScaleIds],['dmx12'])
  assert(reportSet.has('SL01'));assert.equal(reportSnapshot().supplements.length,5)
  setScaleSelection('phq9',true)
  assert.equal(reportSnapshot().supplements.length,8)
  clearScope();assert(!reportSet.size&&!reportScaleIds.size)
  resetPeriodic();assert.equal(boxes().length,0)
 }
 lang='ja';reset()
 console.log('PASS W5.48 JA/EN six scale checkboxes, entire series, counts, hidden empty scales, selection isolation and clearing')
}
vm.runInNewContext('('+reportScaleChoiceTests.toString()+')()',context)

function reportVisibilityTests(){
 for(const locale of ['ja','en']){
  lang=locale;bootDemo('?check=all&view=report')
  const ids=()=>[...reportPage().matchAll(/id="report-scale-([^"]+)"/g)].map(match=>match[1])
  assert.deepEqual(ids(),['bdsx'])
  assert(!reportPage().includes('manyPicks'))
  changeReport(1);assert.deepEqual(ids(),['bdsx','dmx12'])
  changeReport(2);assert.deepEqual(ids(),['bdsx','dmx12','phq4','phq9','gad7'])
  changeReport(3);assert.deepEqual(ids(),Object.keys(scaleDisplay))
  assert(reportPage().includes('manyPicks'))
  setReportPeriod(today,1)
  assert(!appendixOptions()&&!reportPage().includes('id="reportScales"'))
  assert(reportPage().includes('id="memo"')&&reportPage().includes('SL01'))
  setReportPeriod(shift(today,-1),1)
  assert.deepEqual(ids(),['bdsx'])
  const rows=recentForms().filter(d=>d.end===reportEnd&&d.id==='bdsx')
  setScaleSelection('bdsx',true)
  assert.equal(reportSnapshot().supplements.length,2)
  deleteForm(rows[0].key);assert.equal(reportScaleCounts().get('bdsx'),1)
  deleteForm(rows[1].key);assert.equal(appendixOptions(),'')
  changeReport(3);assert.deepEqual(ids(),Object.keys(scaleDisplay))
  assert.equal(reportScaleIds.size,0)
  bulkScales(true);assert.equal(reportScaleIds.size,6)
  resetPeriodic();assert.equal(appendixOptions(),'')
 }
 lang='ja';reset()
 console.log('PASS W5.49 JA/EN only eligible scale rows, zero results, range changes, last deletion and section visibility')
}
vm.runInNewContext('('+reportVisibilityTests.toString()+')()',context)

function reportSectionPageTests(){
 for(const l of ['ja','en']){
  lang=l;bootDemo('?check=all&view=report');changeReport(3)
  bulkReport(false);assert($('pdfFormat').hidden)
  const pages=[],points=[],segments=[],create=document.createElement
  let output=[]
  const check=(x,y)=>assert(x>=0&&x<=794&&y>=0&&y<=1123)
  const canvas={save(){},restore(){},translate(){},scale(){},beginPath(){},fill(){},stroke(){},fillRect(){},
   arc(x,y){check(x,y);points.push([x,y])},moveTo:check,lineTo(x,y){check(x,y);segments.push([x,y])},
   measureText(t){const sz=parseFloat(this.font.replace('bold ',''));return {width:Array.from(t).reduce((a,k)=>a+sz*(k.charCodeAt(0)>255?1:.54),0)}},
   fillText(t,x,y){check(x,y);output.push(t)}}
  document.createElement=tag=>tag!=='canvas'?create(tag):{getContext:()=>canvas,toDataURL:()=>{
   pages.push(output);output=[];return 'data:image/jpeg;base64,/9j/2Q=='
  }}
  function checkHeadings(snap){
   for(const page of pages){
    assert(page.includes(L('診察用レポート','Appointment report'))&&page.includes(snap.period))
    assert(!page.includes('Bipolar Q-Log'))
    assert(!page.some(v=>v.startsWith(L('日々の記録','Daily entries'))||/^(要約|Summary) *\//.test(v)))
   }
  }
  function generate(snap){
   pages.length=points.length=segments.length=0
   assert.equal(pdfBlob(snap).type,'application/pdf')
   assert.equal(pages.length,summaryPageCount(snap))
   checkHeadings(snap)
   const text=pages.flat().join(' ')
   assert(!/NaN|undefined|Infinity/.test(text))
   return text
  }
  try{
   for(const id of Object.keys(scaleDisplay))setScaleSelection(id,true)
   assert(!$('pdfFormat').hidden)
   assert.equal($('pdfMode').value,'summary')
   const scalesOnly=reportSnapshot()
   let shown=generate(scalesOnly)
   assert.equal(pages.length,1)
   const demoLabel=L('体験版  ·  架空の記録','Demo  ·  Fictional entries')
   assert(pages[0].includes(demoLabel))
   assert(!pages[0].includes('1 / 1')&&!pdfViewer().includes('1 / 1'))
   assert(!shown.includes(L('自己記録の要約です。','Self-reported data.')))
   assert.equal(points.length,43);assert.equal(segments.length,34)
   assert(!shown.includes(L('日々の記録','Daily entries')))
   for(const t of scalesOnly.scaleTrends){
    assert(shown.includes(scales[t.id].name))
    for(const p of t.plots)assert(shown.includes(p.values.at(-1)+' / '+p.max))
   }
   for(const id of reportIds())reportSet.add(id)
   reportedNote='DEMO NOTE';includeNote=true;reportPreview()
   assert.equal(pdfView.doc.count,2)
   const full=reportSnapshot()
   assert.equal(full.groups.length,6);assert.equal(full.supplements.length,25)
   shown=generate(full)
   const diary=L('日々の記録','Daily entries'),scores=L('評価尺度','Rating scales')
   assert.equal(pages.length,2)
   for(let i=0;i<2;i++)assert(pages[i].includes(demoLabel+'   ·   '+(i+1)+' / 2'))
   assert(pages[0].includes('DEMO NOTE')&&!pages[0].includes(diary)&&!pages[0].includes(scores))
   assert(!pages[1].includes('DEMO NOTE')&&!pages[1].includes(diary)&&pages[1].includes(scores))
   assert(!pages[0].includes(L('直近の回答','Latest'))&&!shown.includes('07:45')&&shown.includes('20:30'))
   assert(!pdfView.doc.description(0).includes(L('直近の回答','Latest response')))
   assert(!shown.includes(scales.phq9[l].items[8]))
   assert(shown.includes(L('回答 56日 / 90日','Answered 56 of 90 days')))
   assert.equal(pdfView.doc.count,2);assert.equal(pdfView.urls.size,1)
   pages.length=0;savePdf();assert.equal(pages.length,1) // first JPEG already belongs to preview
   generate({...full,scaleTrends:[],supplements:[]})
   assert.equal(pages.length,1);assert(pages[0].includes(L(...trendNames.SL01)))
   assert(pages[0].includes(L('灰色の帯はグラフに示す値がない日','Grey bands show days without plotted values')))
   generate({...full,groups:full.groups.concat(full.groups,full.groups,full.groups)})
   assert(pages.length>2&&pages.at(-1).includes(scores))
   assert(pages.slice(0,-1).every(p=>!p.includes(scores)))
   pages.length=0;pdfBlob(full,true)
   checkHeadings(full)
   const firstScale=pages.findIndex(p=>p.includes(full.scaleTrends[0].title))
   assert(firstScale>0&&pages[0].includes(full.groups[0].label))
   assert(!pages.flat().includes(L('直近の回答','Latest response')))
   assert(!pages.slice(firstScale).flat().includes(L('記録','Entry')))
   includeNote=false;setScaleSelection('phq9',false);reportSet.delete('SL01')
   shown=generate(reportSnapshot())
   assert(!shown.includes('DEMO NOTE')&&!shown.includes('PHQ-9')&&!shown.includes(L(...trendNames.SL01)))
   reportedNote='line\n'.repeat(90)+'end memo';includeNote=true;reportPreview()
   shown=generate(reportSnapshot());assert(pages.length>1&&shown.includes('end memo'))
   assert.equal(pdfView.doc.count,pages.length)
   assert(pages.every((page,i)=>page.includes(demoLabel+'   ·   '+(i+1)+' / '+pages.length)))
   clearScope();reportPreview();assert($('pdfFormat').hidden)
   reportedNote='memo only';includeNote=true
   shown=generate(reportSnapshot());assert(shown.includes('memo only')&&!shown.includes('PHQ-'))
   includeNote=false;setScaleSelection('dmx12',true)
   $('pdfMode').value='detail';pages.length=0;reportPreview();savePdf()
   assert(pages.flat().includes(reportSnapshot().scaleTrends[0].details[0]))
   const g=full.groups[0]
   // Odd row counts, long answers, page breaks and both table widths.
   const rows=Array.from({length:7},(_,i)=>({d:g.stats.ds[i],text:'ROW_'+i}))
   const detailedRows=rows=>{
    pages.length=0
    pdfBlob({...full,note:'',scaleTrends:[],supplements:[],groups:[{...g,rows}]},true)
    return pages.flat()
   }
   const two=detailedRows(rows)
   assert.equal(two.filter(v=>v===L('日付','Date')).length,2)
   assert(!two.some(v=>v.includes('1 / 1')))
   assert.deepEqual(two.filter(v=>v.startsWith('ROW_')),rows.map(r=>r.text))
   const wide=detailedRows([...rows,{d:g.stats.ds[7],text:'BEGIN_LINE\n'+'content\n'.repeat(75)+'END_LINE'}])
   assert(pages.length>1&&wide.includes('BEGIN_LINE')&&wide.includes('END_LINE'))
   assert.equal(wide.filter(v=>v==='content').length,75)
   assert.equal(wide.filter(v=>v===L('日付','Date')).length,pages.length)
   const trend={a:g.stats.ds.map((_,i)=>i===89?'private text':null),lanes:[]}
   shown=generate({...full,groups:[{...g,kind:'text',trend,rows:[{d:g.stats.ds.at(-1),text:'private text'}]}]})
   assert(!shown.includes('private text'))
  }finally{document.createElement=create}
 }
 lang='ja';reset()
 console.log('PASS W5.52 JA/EN separate diary and scale sheets, no latest-answer column, summary page count, 90 days, score plots, privacy, pagination, PDF mode routing and notes')
}
vm.runInNewContext('('+reportSectionPageTests.toString()+')()',context)

function pdfChartTests(){
 for(const locale of ['ja','en']){
  lang=locale;bootDemo('?check=all&view=report');changeReport(3)
  for(const id of reportIds())reportSet.add(id)
  const all=reportSnapshot().groups
  let dots=[],lines=[],boxes=[],labels=[]
  const c={beginPath(){},fill(){},stroke(){},moveTo(){},arc(x,y){dots.push([x,y])},lineTo(x,y){lines.push([x,y])}}
  const tools={c,text:(v,x,y)=>{assert(Number.isFinite(x+y));labels.push(String(v))},rect:(...a)=>boxes.push(a),wrap:v=>[String(v)]}
  function draw(g){
   dots=[];boxes=[];labels=[];lines=[]
   pdfDiaryPlot(g,tools,330,726,10,90)
   assert.equal(lines.length,0)
  }
  const byId=id=>all.find(g=>g.id===id)
  draw(byId('SL01'))
  assert.equal(boxes.filter(b=>b[4]===pdfColors.green).length,56)
  assert.equal(boxes.filter(b=>b[4]==='#e6ebec').length,34)
  draw(byId('SL03'));assert.equal(dots.length,56);assert(labels.includes('07:00'))
  draw(byId('EX01'));assert(labels.includes(L('いいえ','No')))
  assert.equal(boxes.filter(b=>b[4]==='#516478').length,19)
  draw(byId('EN01'));assert.equal(dots.length,49);assert(labels.includes(L('ふつう  3','Moderate  3')))
  const one={max:27,values:[0]},dates=[{end:'2026-12-01'}]
  boxes=[];labels=[];dots=[]
  pdfScorePlot(one,dates,tools,445,725,20,80,'blue')
  assert.equal(dots.length,0);assert.equal(boxes[1][2],0)
  assert(labels.some(v=>v.includes('12/01')&&v.includes('0')))
  const many=Array.from({length:90},(_,i)=>({end:shift(date,i-89),estimated:i===89}))
  labels=[];dots=[];lines=[]
  pdfScorePlot({max:30,values:many.map((_,i)=>i%31)},many,tools,445,725,20,80,'blue')
  assert.equal(dots.length,90);assert.equal(lines.length,89)
  assert(labels.includes('27.0*'));assert(labels.includes(scoreAxisDate(many[0]))&&labels.includes(scoreAxisDate(many.at(-1))))
 }
 lang='ja';reset()
 console.log('PASS W5.53 JA/EN daily bars, missing days, clock, binary marks, ordinal labels, single zero and dense prorated scores')
}
vm.runInNewContext('('+pdfChartTests.toString()+')()',context)

function verifyViewer(){
 const oldCreate=document.createElement,oldUrl=URL.createObjectURL,oldRevoke=URL.revokeObjectURL
 const blobs=new Map()
 let counter=0,download
 const canvas={scale(){},fillRect(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},arc(){},fill(){},stroke(){},measureText:t=>({width:t.length*8})}
 document.createElement=tag=>tag==='canvas'?{getContext:()=>canvas,toDataURL:()=>`data:image/jpeg;base64,${['/9gB/9k=', '/9gC/9k=', '/9gD/9k=', '/9gE/9k='][counter++%4]}`} :oldCreate(tag)
 URL.createObjectURL=blob=>{
  const url='blob:unit-'+counter
  if(blob.type==='application/pdf')download=blob
  else blobs.set(url,blob)
  return url
 }
 URL.revokeObjectURL=url=>blobs.delete(url)
 return (async()=>{
  try{
   for(const l of ['ja','en']){
    lang=l;bootDemo('?check=all&view=report');changeReport(3)
    reportSet.add('SL01');reportScaleIds.add('phq9')
    for(const mode of ['summary','detail']){
     $('pdfMode').value=mode
     reportPreview()
     const view=pdfView
     assert.equal(blobs.size,1)
     assert(mode==='summary'?view.doc.count===2:view.doc.count>2)
     const expected=[]
     for(let i=0;i<view.doc.count;i++){
      assert.equal(view.index,i)
      const url=view.urls.get(i)
      assert($('preview').innerHTML.includes('src="'+url+'"'))
      const jpeg=new Uint8Array(await blobs.get(url).arrayBuffer())
      assert.deepEqual(jpeg,view.doc.pageBytes(i))
      expected.push(jpeg[2])
      changePdfPage(1)
     }
     assert.equal(view.index,view.doc.count-1)
     const before=counter
     savePdf();assert.equal(counter,before)
     const bytes=new Uint8Array(await download.arrayBuffer())
     assert.deepEqual(Array.from(bytes).filter(b=>b>=1&&b<=4),expected)
     prepareReportPrint()
     for(const url of view.urls.values())assert($('print').innerHTML.includes('src="'+url+'"'))
     window.onafterprint()
    }
    const last=pdfView
    reportScaleIds.clear();reportPreview()
    assert.notEqual(last,pdfView);assert.equal(blobs.size,1)
    assert(!$('preview').innerHTML.includes('PHQ-9'))
    clearScope();reportPreview()
    assert.equal(blobs.size,0);assert.equal(pdfView,null)
   }
  }finally{
   document.createElement=oldCreate;URL.createObjectURL=oldUrl;URL.revokeObjectURL=oldRevoke
   lang='ja';reset()
  }
  console.log('PASS W5.54 JA/EN viewer, page limits, exact cached images for print and PDF, format switch and cleanup')
 })()
}
await vm.runInNewContext('('+verifyViewer.toString()+')()',context)

function noSettingsTests(){
 for(const locale of ['ja','en']){
  lang=locale;bootDemo('')
  const original=JSON.stringify(log)
  for(const i of [0,1,2,3]){
   go(i)
   const header=$('hd').innerHTML
   assert(!/settings\(|設定とデータ|Settings and data|openChecks\(|restart\(|showGoals|setReminder\(/.test(header+$('app').innerHTML))
   assert(header.includes('toggleLang()'))
  }
  assert.equal(JSON.stringify(log),original)
  assert(planPage().includes('previewTopic('))
  bootDemo('?check=all')
  assert(trialBar().includes('openChecks()'))
  openChecks()
  assert($('sheet').innerHTML.includes('restart(true)')&&$('sheet').innerHTML.includes('restart(false)'))
  closeSheet();bootDemo('?view=report')
  assert(!trialBar()&&tab===3)
 }
 lang='ja';reset()
 console.log('PASS W5.55 no settings menu on all four screens, language access, recommendations and isolated device checks')
}
vm.runInNewContext('('+noSettingsTests.toString()+')()',context)

function sleepChecks(){
 const id='SL01'
 for(const language of ['ja','en']){
  lang=language
  bootDemo('?view=sleep')
  assert.equal(tab,0);assert($('sleepAuto').checked);closeSheet();log={};assert.equal(findPlan(id).slot,0)
  const before=JSON.stringify(['SL21','SL03','SL04'].map(k=>hist(k,today)))
  go(0);edit(id);setSleepMode(true)
  const pair=(bed,wake)=>{$('sleepBed').value=bed;$('sleepWake').value=wake;updateSleep()}
  const save=()=>saveAnswer(id,'answered')
  for(const [bed,wake] of [['','07:00'],['00:00',''],['08:00','08:00'],['24:00','07:00'],['23:60','07:00']]){
   pair(bed,wake);save();assert($('err').textContent);assert(!done(id,today));assert.equal($('sleepResult').textContent,'—')
  }
  pair('23:30','07:00')
  assert.equal($('sleepResult').textContent,L('7時間30分','7 h 30 min'))
  assert(!done(id,today));save()
  assert.deepEqual(last(id,today).interval,{bed:shift(today,-1)+'T23:30',wake:today+'T07:00',minutes:450})
  assert.equal(statValue(id,today),7.5)
  assert(journalRow(findPlan(id)).includes(sleepDuration(450)))
  const ds=days(today,7)
  assert(comparisonSeries(id,ds).bars);assert.equal(comparisonSeries(id,ds).a.at(-1),7.5)
  assert.equal(responseStats(id,ds).answered,1)
  reportSet.add('MO01')
  assert(!reportSnapshot().groups.some(g=>g.id===id))
  reportSet.add(id)
  const r=reportSnapshot(),g=r.groups.find(x=>x.id===id)
  assert.equal(pdfDiaryInfo(g).value,sleepDuration(450))
  assert(g.rows[0].text.includes('23:30 → 07:00'))
  assert.deepEqual(g.rows[0].a.interval,last(id,today).interval)
  assert.equal(g.sleepClock.spans.at(-1).start,-30)
  assert.equal(g.sleepClock.spans.at(-1).end,420)
  assert.equal(g.sleepClock.spans.filter(Boolean).length,1)
  assert.equal(sleepClockData([shift(today,-1)]),null)
  edit(id)
  assert($('sheet').innerHTML.includes('value="23:30"')&&$('sheet').innerHTML.includes('value="07:00"'))
  pair('23:30','07:00');save();assert.equal(hist(id,today).length,1);assert(reportSet.has(id))
  edit(id);pair('23:31','07:01');save();assert.equal(hist(id,today).length,2);assert(!reportSet.has(id))
  edit(id);pair('00:15','07:01');save()
  assert.equal(last(id,today).interval.bed,today+'T00:15');assert.equal(last(id,today).interval.minutes,406)
  assert.equal(series(id,ds).value,L('6時間46分','6 h 46 min'))
  edit(id);saveAnswer(id,'skip')
  assert.equal(statValue(id,today),null)
  assert.equal(JSON.stringify(['SL21','SL03','SL04'].map(k=>hist(k,today))),before)
 }
 assert.equal(sleepInterval('2028-03-01','23:59','00:00').bed,'2028-02-29T23:59')
 assert.equal(sleepInterval('2027-01-01','23:59','00:00').minutes,1)
 assert.equal(sleepInterval('2027-01-01','23:59','00:00').bed,'2026-12-31T23:59')
 assert.equal(sleepInterval('2027-01-01','07:01','07:00').minutes,1439)
 assert.equal(sleepInterval('2027-01-01','00:00','08:00').minutes,480)
 console.log('PASS W5.56 JA/EN paired sleep times, live duration, corrections, midnight, leap day, skip, scope, charts and export')
}
vm.runInNewContext('('+sleepChecks.toString()+')()',context)

function diaryAudit(){
 for(const [id,slot,kind,codes] of [['SL07',0,'number'],['SL22',0,'ordinal','12345'],['EX12',1,'binary','noyes'],['PH14',1,'binary','noyes']]){
  const q=get(id),spec=inputSpec(q)
  assert(!starterIds.includes(id)&&!q.condition,id)
  assert.equal(baseTime(q),slot,id)
  assert.equal(spec.kind,kind,id)
  if(codes)assert.equal(spec.codes.join(''),codes,id)
  else assert.equal(spec.min,0)
 }
 assert(!get('PH14').confirm_export)

 for(lang of ['ja','en']){
  bootDemo('?view=questions');assert.equal(tab,1);assert.equal(mode,0)
  assert.equal(new Set(goals.flatMap(g=>g[2]).map(i=>get(i).primary_category)).size,23)
  for(const [query,id] of [['中途覚醒の回数','SL07'],['中途覚醒 回数','SL07'],['睡眠の質','SL22'],['運動の有無','EX12'],['排便の有無','PH14'],['お通じ','PH14'],['sleep quality','SL22'],['bowel movement','PH14'],['とんぷく','MD03'],['スマホ','DG01'],['ＤＧ０１','DG01'],['いらいら','MO03'],['就寝 起床','SL01'],['残業','WK03'],['朝日','RY07'],['ランニング','EX06']]){
   assert(matchesCandidate(id,query),id)
   search=query;listQs(true);assert($('rows').innerHTML.includes('data-info="'+id+'"'),query)
  }
  const bound=bank.filter(q=>inputSpec(q).sameDay)
  assert.equal(bound.length,8)
  const ordinal=bank.filter(q=>inputSpec(q).kind==='ordinal')
  assert.equal(ordinal.length,81)
  for(const q of ordinal){
   const html=field(q,null)
   for(const o of q.options)assert(html.includes('<span>'+txt(o)+'</span>'),q.id)
  }
  for(const q of bank.filter(q=>q.question.ja.includes('この7日間'))){
   assert(diaryContext(q).includes(fmt(shift(date,-6))+' – '+fmt(date)))
  }
  assert(!diaryContext(get('MD09')).includes(' – '))
  reset();log={};tab=0
  for(const q of bound){
   assert(field(q,null).includes('type="time"'))
   $('val').type='time';$('val').value='00:00';saveAnswer(q.id,'answered')
   assert.equal(last(q.id,today).v,today+'T00:00')
  }
  for(const id of ['SL04','SL05'])assert(field(get(id),null).includes('min="'+shift(date,-1)+'T00:00"'))
  log={};const pair=sleepInterval(date,'23:10','06:00')
  log[date+'_SL21']=[{v:pair,state:'answered'}]
  assert.equal(statValue('SL21',date),pair.minutes/60)
  assert.equal(display('SL21',last('SL21',date)),sleepDisplay(pair))
  assert(!done('SL01',date))
  assert(!availableQuestions().some(q=>q.merged_into))
  assert.equal(availableQuestions().length,264)
  assert(legacyBank.every(q=>matchesCandidate(q.merged_into,q.id)))
  assert(!goalPool(new Set(goals.keys())).some(id=>get(id).merged_into))
  log[date+'_CP01']=[{v:'yes',state:'answered'}]
  log[date+'_CP02']=[{v:['none'],state:'answered'}]
  assert(comparisonSeries('CP02',[date]).lanes.length===1)
  assert.equal(display('CP02',last('CP02',date)),txt(get('CP02').legacy_options[0]))
  assert(!inputSpec(get('CP02')).codes.includes('none'))
 }
 console.log('PASS W5.57 full diary review, labels, calendar windows, search, time reuse, historical codes and domain coverage')
}
vm.runInNewContext('('+diaryAudit.toString()+')()',context)
const reviewDocument=fs.readFileSync('.dev/questions.html','utf8')
assert.equal((reviewDocument.match(/<article id=/g)||[]).length,264)
assert.equal((reviewDocument.match(/<section id=/g)||[]).length,23)
for(const q of spec.prompts)assert(reviewDocument.includes('<article id="'+q.id+'"'))
new Function(reviewDocument.split('<script>')[1].split('</script>')[0])

function mergedAnswers(){
 for(lang of ['ja','en']){
  reset();tab=0;log={};plan=[]
  for(const id of ['MD03','FD08']){
   addQ(id);edit(id)
   const detail=get(id).detail==='time'?'09:30':'Example <fiction> 200 mL'
   choose(id,'yes');assert(!$('extraField').hidden)
   $('extraValue').value=detail;saveAnswer(id,'answered')
   assert.equal(last(id,date).detail,detail)
   assert(!reportSnapshot().groups.some(g=>g.id===id))
   reportSet.add(id);assert(reportSnapshot().groups.find(g=>g.id===id).rows[0].text.includes(detail))
   edit(id);assert($('sheet').innerHTML.includes(E(detail)))
   choose(id,'no');assert($('extraField').hidden)
   saveAnswer(id,'answered');assert(!reportSet.has(id));assert(!last(id,date).detail)
   reportSet.add(id);assert(!reportSnapshot().groups.find(g=>g.id===id).rows[0].text.includes(detail))
   edit(id);choose(id,'yes');$('extraValue').value='';saveAnswer(id,'answered')
   assert.equal(ans(id,date),'yes');assert(!last(id,date).detail)
   assert.equal(hist(id,date).length,3)
  }
  reset();tab=0;log={};plan=[]
  for(const id of ['AX07','FI03']){
   addQ(id);edit(id);$('val').type='number';useZero(id);saveAnswer(id,'answered')
   assert.equal(statValue(id,date),0)
   assert.equal(responseStats(id,[date]).answered,1)
  }
  addQ('FI02');assert(!eligible(get('FI02'),date))
  edit('FI03');$('val').value='1';saveAnswer('FI03','answered')
  assert(eligible(get('FI02'),date))
  addQ('CP02');addQ('CP03');edit('CP02');choose('CP02','4');choose('CP02','quiet')
  assert.equal(selection.length,2);choose('CP02','no_action')
  assert.deepEqual(selection,['no_action']);saveAnswer('CP02','answered')
  assert(!eligible(get('CP03'),date));edit('CP02');choose('CP02','steps')
  assert.deepEqual(selection,['steps']);saveAnswer('CP02','answered')
  assert(eligible(get('CP03'),date))
  addQ('PS03');addQ('PS02');edit('PS03');choose('PS03','unsure');saveAnswer('PS03','answered')
  assert(eligible(get('PS02'),date));edit('PS03');choose('PS03','no');saveAnswer('PS03','answered')
  assert(!eligible(get('PS02'),date))
  reset();tab=0;log={};edit('SL01');setSleepMode(true)
  $('sleepBed').value='22:15';$('sleepWake').value='05:45';saveAnswer('SL01','answered')
  const ds=days(date,2);log[ds[0]+'_SL01']=[{v:6,state:'answered'}]
  const summary=series('SL01',ds)
  assert(summary.value.includes(sleepDuration(360))&&summary.value.includes(sleepDuration(450)))
  reportSet.add('SL01');edit('SL01');setSleepMode(false);$('val').type='number';$('val').value='7.5'
  saveAnswer('SL01','answered');assert.equal(hist('SL01',date).length,2)
  assert(!reportSet.has('SL01')&&!last('SL01',date).interval)
  reportSet.add('SL01');assert(!reportSnapshot().groups[0].rows.some(row=>row.text.includes('22:15')))
  assert.equal(responseStats('SL01',[date]).answered,1)
  for(const q of legacyBank){
   assert(!bank.some(x=>x.id===q.id))
   assert.equal(addQ(q.id).id,q.merged_into)
  }
  assert.equal(plan.filter(x=>x.id==='SL01').length,1)
  assert.equal(plan.length,9);assert.deepEqual(new Set(plan.map(x=>x.id)),new Set([...starterIds,...legacyBank.map(q=>q.merged_into)]))
 }
 console.log('PASS W5.58 JA/EN seven merged prompts, detail privacy, sleep method changes, none/zero, dependent questions and legacy aliases')
}
vm.runInNewContext('('+mergedAnswers.toString()+')()',context)

function categoryAudit(){
 const visible=()=>[...$('rows').innerHTML.matchAll(/data-info="([^"]+)"/g)].map(m=>m[1])
 for(lang of ['ja','en']){
  bootDemo('?view=questions')
  assert.deepEqual([0,1,2].map(n=>bank.filter(q=>q.related_categories.length===n).length),[66,148,50])
  for(const q of bank){
   const codes=[q.primary_category,...q.related_categories]
   assert.equal(new Set(codes).size,codes.length)
   for(const code of codes)assert(diaryMatch(q,categoryLabels[code][lang]),q.id+' '+code)
  }
  for(category of Object.keys(categoryLabels)){
   listQs(true)
   const direct=bank.filter(q=>q.primary_category===category)
   const extra=bank.filter(q=>q.related_categories.includes(category))
   assert.deepEqual(visible(),[...direct,...extra].map(q=>q.id),category)
   assert.equal(new Set(visible()).size,direct.length+extra.length)
   assert.equal(($('rows').innerHTML.match(/class="relatedMark"/g)||[]).length,extra.length)
  }
  for(const [id,...codes] of [['DG09','DG','SL','RY'],['FD06','FD','SL','RY'],['FI03','FI','IM'],['SP02','SP','CO','PS'],['RV04','SL','RV']]){
   const q=get(id)
   assert.deepEqual([q.primary_category,...q.related_categories],codes)
   config(id)
   for(const code of codes)assert($('sheet').innerHTML.includes(txt(categoryLabels[code])))
   closeSheet()
  }
  bootDemo('?view=questions&category=SL&id=DG09')
  assert.deepEqual(visible(),['DG09'])
  favorite('DG09');browseFilter(2);toggleQ('DG09')
  for(category of ['DG','SL','RY']){
   for(const view of [0,1,2]){
    browseFilter(view);assert.deepEqual(visible(),['DG09'])
    assert(!$('rows').innerHTML.includes('data-add="DG09"'))
    addQ('DG09')
   }
  }
  assert.equal(active(today).filter(x=>x.id==='DG09').length,1)
  log[today+'_DG09']=[{state:'answered',v:'yes',at:'08:00'}]
  assert.equal(responseStats('DG09',[today]).total,1)
  openReview();assert.equal(($('app').innerHTML.match(/data-series="DG09"/g)||[]).length,1)
  reportSet=new Set(['DG09']);assert.equal(reportSnapshot().groups.filter(g=>g.id==='DG09').length,1)
  bootDemo('?view=questions&category=RY');search='SL21';listQs(true);assert.deepEqual(visible(),['SL01'])
  search='';category='IM';addQ('FI02');addQ('FI03');addQ('FI02')
  assert.equal(plan.filter(p=>['FI02','FI03'].includes(p.id)).length,2)
  custom.UQ1={...get('EX01'),id:'UQ1',primary_category:undefined,related_categories:undefined,category:{ja:'自作',en:'Custom'}}
  category='UQ';listQs(true);assert.deepEqual(visible(),['UQ1'])
 }
 console.log('PASS W5.59 JA/EN 264 classifications, 23 filters, search, favorites, plans, merged IDs, custom, review and report')
}
vm.runInNewContext('('+categoryAudit.toString()+')()',context)

function topicAudit(){
 const view=()=>$('pickerBody').innerHTML
 for(lang of ['ja','en']){
  for(const t of topicData){
   bootDemo('?check=all&view=goals&topic='+t.key)
   assert(tab===1&&mode===4&&picker&&prefs.goals.size===1)
   assert(prefs.goals.has(topicData.indexOf(t)))
   assert.equal(quickPicks.size,0)
   const ids=goalQueue()
   assert.equal(view().split('class="candidateGroup"').length-1,t.groups.length)
   assert.deepEqual(ids,t.groups.flatMap(g=>g[2].split(' ')))
   for(const g of t.groups)assert(view().includes('<h3>'+E(L(g[0],g[1]))+'</h3>'))
   const old=view()
   log={};log[today+'_MO02']=[{state:'answered',v:'5'}]
   updatePicker();assert.equal(view(),old)
   requestClose()
  }
  bootDemo('?check=all&view=goals&topic=spending')
  chooseQuick('FI02',true);assert.deepEqual([...quickPicks],['FI02'])
  reviseAdvice('goals',6);assert.equal(view().split('data-candidate="FI03"').length-1,1)
  chooseQuick('FI03',false);assert.deepEqual([...quickPicks],['FI02'])
  requestClose()
  bootDemo('?check=all&view=goals&topic=sleep')
  assert(goalQueue().includes('DG09')&&goalQueue().includes('FD07'))
  chooseQuick('FD07',true);reviseAdvice('goals',2)
  assert.deepEqual([...quickPicks],['FD07'])
  assert.equal(view().split('data-candidate="FD06"').length-1,1)
  assert.equal(view().split('data-candidate="FD07"').length-1,1)
  applyQuick();assert.deepEqual(plan.map(x=>x.id),[...starterIds,'FD07'])
  assert.equal(reportSet.size,0)
  bootDemo('?check=all&view=goals&topic=medication')
  assert(!goalQueue().includes('RV12'))
  reviseAdvice('goals',7);assert(goalQueue().includes('RV12'))
  chooseQuick('MD06',true);applyQuick()
  assert(!reportSet.size)
  bootDemo('?check=all&view=goals&topic=unknown');assert(!picker&&mode===4)
 }
 console.log('PASS W5.60 bilingual goal links, group order, shared prerequisites, answer independence and report consent')
}
vm.runInNewContext('('+topicAudit.toString()+')()',context)
assert.equal((reviewDocument.match(/data-rec="1"/g)||[]).length,161)
assert.equal((reviewDocument.match(/view=goals&amp;topic=/g)||[]).length,10)

function independentChecks(){
 const links={SL14:'SL13',FI02:'FI03',FD07:'FD06',CP03:'CP02',PS02:'PS03'}
 const topics={SL14:0,SL15:0,SL16:0,FI02:8,FD07:0,CP03:5,PS02:6}
 const visible=id=>active(today).some(p=>p.id===id)
 const entries=()=>plan.filter(p=>!p.paused).map(p=>p.id)
 const sheet=()=>$('sheet').innerHTML
 assert.equal(bank.filter(q=>q.condition).length,5)
 for(lang of ['ja','en']){
  for(const q of bank){
   reset();plan=[];log={};addQ(q.id)
   assert.deepEqual(entries(),[q.id]);assert(eligible(q,today),q.id)
  }
  for(const [id,topic] of Object.entries(topics)){
   const parent=links[id]||'SL13',q=get(id)
   reset();plan=[];log={};openPlan();previewTopic(topic)
   chooseQuick(id,true);assert.deepEqual([...quickPicks],[id])
   assert.equal($('quickApply').textContent,L('1問を追加','Add 1 prompt'))
   chooseQuick(parent,true);chooseQuick(parent,false)
   assert.deepEqual([...quickPicks],[id])
   applyQuick();assert.deepEqual(entries(),[id]);assert(visible(id))
   assert.equal(responseStats(id,[today]).missing,1)
   config(id);assert(sheet().includes('id="slot"'))
   $('slot').value='2';$('wd').value='1';applyQ(id);assert(!findPlan(parent))
   toggleQ(parent);assert.equal(findPlan(id).slot,2)
   if(links[id])assert(!visible(id));else assert(visible(id))
   config(parent);$('slot').value='3';$('wd').value=String((dow(today)+1)%7);applyQ(parent)
   assert.equal(findPlan(id).slot,2);assert(visible(id))
   toggleQ(parent);assert.deepEqual(entries(),[id]);assert(visible(id))
   const yesterday=shift(today,-1)
   savedPlans.set(yesterday,[item(parent),item(id)])
   assert.equal(eligible(q,yesterday),!links[id])
   assert(eligible(q,today))
   toggleQ(id);toggleQ(id);assert(findPlan(parent).paused)
   previewTopic(topic);assert(goalQueue().includes(id)&&!goalQueue().includes(parent));requestClose()
   findPlan(parent).slot=1;toggleQ(parent);edit(parent);saveAnswer(parent,'skip')
   assert(visible(id));assert.equal(findPlan(id).slot,2)
   if(!links[id])continue
   edit(id)
   if(id==='FI02'){
    $('val').type='number';useZero(id);saveAnswer(id,'answered')
    assert.equal(statValue(id,today),0);assert.equal(responseStats(id,[today]).answered,1)
    continue
   }
   assert(sheet().includes('id="absenceChoice"'))
   setAbsence(id,true);saveAnswer(id,'answered')
   const label=q.absence[lang]
   assert.equal(display(id,last(id,today)),label)
   assert.equal(responseStats(id,[today]).pct,100)
   assert.equal(statValue(id,today),null)
   assert.equal(compareReading(id,today,new Set([id])),label)
   reportSet.add(id)
   const report=reportSnapshot(),group=report.groups[0]
   assert.equal(group.id,id);assert.equal(group.stats.n,1);assert.equal(group.stats.absent.length,1)
   assert.equal(pdfDiaryInfo(group).value,label)
   assert(group.rows.some(row=>row.text.includes(label)))
   assert(group.trend.a.every(x=>x===null))
   openReview();assert($('app').innerHTML.includes(label))
   edit(id);assert(absenceSelected)
   if(q.options.length)choose(id,q.options.at(-1).code)
   else{
    setAbsence(id,false);assert(!$('val').disabled)
    $('val').type=id==='FD07'?'time':'textarea';$('val').value=id==='FD07'?'00:00':'demo'
   }
   saveAnswer(id,'answered');assert(!last(id,today).absence);assert(ans(id,today)!=null)
   if(id==='FD07')assert.equal(ans(id,today),today+'T00:00')
   assert.equal(hist(id,today).length,2);assert(!reportSet.has(id))
  }
  reset();plan=[];log={}
  addQ('SL14');edit('SL14');setAbsence('SL14',true);saveAnswer('SL14','answered')
  const prior=shift(today,-1)
  log[prior+'_SL14']=[{state:'answered',v:'yes'}]
  reportSet.add('SL14')
  const mixed=reportSnapshot().groups[0]
  assert.equal(mixed.stats.n,2);assert.equal(mixed.stats.absent.length,1)
  assert.equal(pdfDiaryInfo(mixed).value,L('はい 1日　いいえ 0日','Yes 1   No 0'))
  reset();plan=[];log={}
  addQ('FD07');edit('FD07');$('val').type='time';$('val').value='14:30';saveAnswer('FD07','answered')
  addQ('FD06');assert.equal(ans('FD07',today),today+'T14:30')
  edit('FD06');$('val').type='number';$('val').value='0';saveAnswer('FD06','answered')
  assert.equal(ans('FD07',today),today+'T14:30')
  reset();plan=[];log={}
  for(const id of ['SL13','SL14','SL15','SL16'])addQ(id)
  edit('SL13');choose('SL13','no');saveAnswer('SL13','answered')
  assert(!visible('SL14')&&visible('SL15')&&visible('SL16'))
  edit('SL13');choose('SL13','yes');saveAnswer('SL13','answered')
  assert(visible('SL14'));edit('SL14');assert(!sheet().includes('id="absenceChoice"'));closeSheet()
 }
 console.log('PASS W5.61 JA/EN all 264 standalone, seven selection paths, isolated timing, skips, explicit answers, edits, counts and PDF summaries')
}
vm.runInNewContext('('+independentChecks.toString()+')()',context)

function scaleNavigationTests(){
 const page=()=>$('app').innerHTML
 for(const l of ['ja','en']){
  reset();lang=l;openPlan()
  const diary=JSON.stringify({plan,log})
  assert(page().includes('openScaleList()')&&!page().includes('checkList'))
  openScaleList()
  assert(viewingScales()&&page().includes('openPlan()'))
  assert.equal((page().match(/class="checkRow /g)||[]).length,6)
  assert.equal((page().match(/editScalePlan\(/g)||[]).length,6)
  assert(page().includes('reviewPeriod')&&!page().includes('historyPanel'))
  openForm('phq4');pickForm('phq4',0,1);closeSheet()
  openPlan();openScaleList()
  assert(page().includes('PHQ-4 · '+L('再開する','Resume')))
  openForm('phq4')
  for(let i=1;i<4;i++)pickForm('phq4',i,1)
  saveForm('phq4')
  assert(viewingScales()&&formHistory.size===1)
  openScaleHistory()
  assert.equal(tab,2);assert.equal(review,2)
  assert(page().includes('4 / 12')&&page().includes('scoreStrip'))
  assert(!/checkList|editScalePlan|reviewPeriod/.test(page()))
  openReview();changeReview(2)
  assert(page().includes('historyPanel')&&page().includes('4 / 12'))
  assert.equal(JSON.stringify({plan,log}),diary)
  openScaleList();reviewCalendar();assert(periodDraft.single);closeSheet()
  openReview();reviewCalendar();assert(!periodDraft.single);closeSheet()
 }
 reset();lang='ja'
 console.log('PASS W5.62 JA/EN Questions, six scale schedules, draft, save, Review history and chart, calendar scope and diary isolation')
}
vm.runInNewContext('('+scaleNavigationTests.toString()+')()',context)

function reviewNavigationTests(){
 const page=()=>$('app').innerHTML
 for(const locale of ['ja','en']){
  lang=locale;bootDemo('?view=review')
  assert.equal(tab,2);assert.equal(review,0)
  const daily=L('日々の記録','Daily records'),scalesLabel=L('評価尺度','Assessment scales')
  function checkSwitch(isHistory){
   const html=page()
   assert(html.includes('questionSwitch')&&html.includes(daily)&&html.includes(scalesLabel))
   for(const i of [0,2]){
    const action='onclick="changeReview('+i+')"'
    assert.equal(html.split(action).length,2)
    assert(html.includes(action+' aria-pressed="'+((i===2)===isHistory)+'"'))
   }
   assert.equal(html.includes('historyPanel'),isHistory)
   assert.equal(html.includes('reviewGraph'),!isHistory)
   assert.equal(html.includes('reviewPeriod'),!isHistory)
   assert.equal(html.includes('changeReview(1)'),!isHistory)
   assert(!/editScalePlan|reviewLinks|checkList/.test(html))
  }
  checkSwitch(false)
  changeRange(1);setDate(shift(today,-2))
  trendPicker();pickComparison('SL03',true);applyComparison();setCompareView('table')
  const snapshot=()=>JSON.stringify({date,range,comparison,log,records:recentForms()})
  const before=snapshot()
  changeReview(2);checkSwitch(true)
  showHistoryScale('dmx12')
  changeReview(0);checkSwitch(false)
  assert.equal(snapshot(),before)
  changeReview(1);assert(page().includes('rateRow'))
  changeReview(0);checkSwitch(false)
  changeReview(2);checkSwitch(true)
  assert.equal(historyScale,'dmx12')
  bootDemo('?view=history');checkSwitch(true)
  changeReview(0);checkSwitch(false)
  reset();openScaleHistory();checkSwitch(true);assert(page().includes('historyEmpty'))
  changeReview(0);checkSwitch(false)
 }
 reset();lang='ja'
 console.log('PASS W5.63 JA/EN Review switch, daily period, selection, table, rates, history choice, direct links and empty state')
}
vm.runInNewContext('('+reviewNavigationTests.toString()+')()',context)

function scaleResourcesTests(){
 const page=()=>$('app').innerHTML,sheet=()=>$('sheet').innerHTML
 for(const l of ['ja','en']){
  lang=l;bootDemo('?view=scales')
  const checkTools=target=>{
   const html=page()
   assert.equal(html.split('class="checkResources"').length,2)
   for(const action of ['openScaleSupport()','openScaleSources()']){
    assert.equal(html.split(action).length,2)
    assert(html.indexOf(action)<html.indexOf(target))
   }
   assert(html.includes(sourcesTitle())&&!html.includes('class="supportText"'))
   const state=()=>JSON.stringify([historyScale,formHistory.size,formDrafts.size,date,range,review,tab,mode,plan,log])
   const initial=state()
   openScaleSupport();assert(sheet().includes(supportText()));closeSheet()
   openScaleSources()
   assert.equal((sheet().match(/class="scaleGuide sourceGroup"/g)||[]).length,6)
   assert(sheet().includes(instruments.sources.manual))
   for(const id of Object.keys(scaleDisplay)){
    assert(sheet().includes(scaleSource(id)))
    assert(sheet().includes(scaleScoringText(id)))
   }
   const content=sheet()
   closeSheet();assert.equal(state(),initial)
   return content
  }
  assert(page().includes('openScaleHistory()')&&!page().includes('checkResources'))
  assert(!page().includes(sourcesTitle())&&!page().includes(L('相談先を見る','Get support')))
  openPlan();assert(!page().includes('checkResources'))
  openReview();assert(!page().includes('checkResources'))
  changeReview(2);showHistoryScale('dmx12')
  const source=checkTools('id="checkHistory"')
  assert.equal(source.split('sourceGroup" open').length,2)
  assert(source.indexOf('DMX-12')<source.indexOf('BDSx'))
  reset();openScaleHistory()
  assert(!checkTools('id="checkHistory"').includes('sourceGroup" open'))
  openScaleList();openForm('phq9')
  assert(!sheet().includes(supportText())&&sheet().includes('id="scaleHelp"'))
  assert(!sheet().includes(L('相談先を見る','Get support')))
  assert(sheet().includes(scaleSource('phq9')))
  closeSheet()
 }
 reset();lang='ja'
 console.log('PASS W5.64 JA/EN support and scoring tools, ordering, six references, history context, empty state, PHQ-9 and data isolation')
}
vm.runInNewContext('('+scaleResourcesTests.toString()+')()',context)

function peerSupportTests(){
 for(const l of ['ja','en']){
  lang=l;bootDemo('?view=scales')
  const noTools=html=>assert(!/openScaleSupport|openScaleSources|ノーチラス会/.test(html))
  noTools(questionsPage());noTools(todayPage())
  openScaleHistory()
  const html=reviewPage()
  assert(html.includes('openScaleSupport()')&&html.includes('openScaleSources()'))
  openScaleSupport()
  const dialog=$('sheet').innerHTML,peer=peerSupport()
  assert(dialog.includes(peer)&&dialog.indexOf(supportText())<dialog.indexOf(peer))
  assert(peer.includes('ノーチラス会')&&peer.includes(L('非会員','non-members')))
  assert(peer.includes(L('通話料','call charges'))&&!peer.includes('tel:'))
  for(const suffix of ['','branch'])assert(peer.includes('href="https://bipolar-disorder.or.jp/'+suffix+'" target="_blank" rel="noopener noreferrer"'))
  closeSheet()
  openScaleList();openForm('phq9')
  noTools($('sheet').innerHTML)
  pickForm('phq9',8,1)
  assert.equal($('scaleHelp').innerHTML,supportText())
  noTools($('scaleHelp').innerHTML)
  closeSheet()
 }
 reset();lang='ja'
 console.log('PASS W5.65 JA/EN Review-only resources, peer support, official links and separate PHQ-9 safety notice')
}
vm.runInNewContext('('+peerSupportTests.toString()+')()',context)

function historyChoiceTests(){
 for(const l of ['ja','en']){
  lang=l;bootDemo('?view=history')
  const records=recentForms()
  for(const id of Object.keys(scaleDisplay)){
   const rows=records.filter(r=>r.id===id)
   for(const subset of [records,rows.slice(0,1)]){
    const n=subset.filter(r=>r.id===id).length
    const html=scaleHistory(subset)
    const button=html.split('id="choose-'+id+'"')[1].split('</button>')[0]
    assert(button.includes('aria-label="'+scaleTitle(id)+' · '+n+L('件',n===1?' response':' responses')+'"'))
    assert(button.includes('<span class="scaleLabel">'+scaleTitle(id)+'</span><span class="scaleCount">'+n+'</span>'))
    assert(!button.includes(scales[id].name))
    assert(button.includes('aria-controls="history-'+id+'"'))
    assert(html.includes('<h3>'+scales[id].name+' <span>'+scaleTitle(id)+'</span></h3>'))
   }
  }
 }
 reset();lang='ja'
 console.log('PASS W5.66 six localized history labels, accessible counts, matching graph panels and single response')
}
vm.runInNewContext('('+historyChoiceTests.toString()+')()',context)

function reportChoiceLabelTests(){
 for(const locale of ['ja','en']){
  lang=locale;bootDemo('?view=report');changeReport(3);bulkReport(false)
  const counts=reportScaleCounts()
  assert.equal(counts.size,6)
  for(const [id,n] of counts){
   const title=E(scaleTitle(id)),code=scales[id].name
   const row=appendixOptions().split('id="report-scale-'+id+'"')[1].split('</label>')[0]
   assert(row.includes('<span>'+title+'</span>')&&!row.includes(code))
   assert(row.includes('<small>'+n+L('件',n===1?' result':' results')+'</small>'))
   assert(scaleHistoryPage().includes('<span class="scaleLabel">'+title+'</span>'))
   setScaleSelection(id,true)
   assert.deepEqual(reportSnapshot().scaleTrends.map(t=>t.title),[code+'　'+scaleTitle(id)])
   setScaleSelection(id,false)
  }
 }
 reset();lang='ja'
 console.log('PASS W5.67 JA/EN report choices match Review, keep counts and preserve scale codes in output')
}
vm.runInNewContext('('+reportChoiceLabelTests.toString()+')()',context)

function walkthroughTests(){
 for(const locale of ['ja','en']){
  lang=locale;bootDemo('')
  assert(walkthrough&&tab===0&&!checkMode&&!invited)
  assert.equal(active(today).length,6)
  assert(active(today).every(({id})=>answeredOn(id,today)&&last(id,today).demo))
  assert(todayPage().includes('demoGuide')&&todayPage().includes(L('入力例・6問','6 sample answers')))
  assert.equal(new Set(Object.keys(log).map(k=>k.slice(0,10))).size,56)
  for(const d of days(today,56)){
   const r=last('SL01',d)
   assert.deepEqual(r.interval,sleepInterval(d,r.interval.bed.slice(-5),r.interval.wake.slice(-5)))
   assert.equal(r.interval.minutes,r.v*60)
   for(const id of ['MO01','MO02','EX01','EN01']){
    if(answeredOn(id,d))assert(get(id).options.some(o=>o.code===ans(id,d)))
   }
  }
  assert.equal(favs.size,3);assert.equal(scalePlans.size,0)
  assert.equal(recentForms().length,25);assert(recentForms().every(r=>r.demo))
  openReview();assert.equal(range,14);assert.deepEqual(comparison.ids,examplePrompts)
  openScaleHistory();assert.equal((reviewPage().match(/class="scaleChoice"/g)||[]).length,6)
  go(3)
  const first=reportSnapshot()
  assert.equal(first.rows,333);assert.equal(first.ds.length,56)
  assert.equal(first.supplements.length,0);assert.equal(first.scaleTrends.length,0)
  assert.equal(name('MO15'),L('気分','Mood'))
  assert.equal(L(...trendNames.MO15),name('MO15'))
  includeNote=true;reportMode='detail'
  bulkScales(true)
  assert.deepEqual(reportSnapshot().groups,first.groups)
  assert.equal(reportSnapshot().supplements.length,21)
  bulkReport(false)
  assert(!reportSet.size&&reportScaleIds.size===6&&includeNote&&reportMode==='detail')
  assert.equal(reportSnapshot().scaleTrends.length,6)
  bulkScales(false)
  assert(!reportSet.size&&!reportScaleIds.size&&reportSnapshot().note===sampleMemo())
  setScaleSelection('bdsx',true);bulkReport(true)
  assert.equal(reportScaleIds.size,1);assert(reportScaleIds.has('bdsx'))
  assert.deepEqual(reportSnapshot().groups,first.groups)
  bulkScales(false);assert.deepEqual(reportSnapshot().groups,first.groups)
  assert(includeNote&&reportMode==='summary') // Both sections were emptied, leaving only the note.
  includeNote=false;reportMode='summary';render()
  assert.equal(first.note,'');assert(first.groups.every(g=>!get(g.id).confirm_export))
  assert(!$('pdf').disabled&&!$('reportJump').hidden)
  assert.equal(reportScaleCounts().size,6)
  toggleLang();assert.equal(reportedNote,sampleMemo())
  editReportMemo('edited');assert.equal(reportSnapshot().note,'')
  toggleLang();assert.equal(reportedNote,'edited')
  returnToday();edit('MO01');choose('MO01','4');saveAnswer('MO01','answered')
  assert.equal(ans('MO01',today),'4');assert(!reportSet.has('MO01'))
  assert.equal(reportSet.size,5)
  openScaleList();openForm('gad7')
  for(let i=0;i<7;i++)pickForm('gad7',i,0)
  saveForm('gad7');assert(!reportScaleIds.has('gad7'))
  go(3);clearScope();render()
  assert(!reportSet.size&&!reportScaleIds.size&&!includeNote)
  bootDemo('?view=report');assert.equal(tab,3)
  assert.deepEqual(reportSnapshot(),first)
  bootDemo('?demo=empty')
  assert(!walkthrough&&!Object.keys(log).length&&!formHistory.size&&!reportSet.size&&!includeNote&&!reportedNote)
  assert.equal(active(today).length,3)
  bootDemo('?check=all');assert(checkMode&&!walkthrough&&!reportSet.size&&!reportScaleIds.size)
 }
 bootDemo('?lang=en');assert.equal(lang,'en')
 lang='ja';reset()
 console.log('PASS W5.68 walkthrough, 56-day samples, intervals, guide, review, memo, report scope, edits, reload, empty mode and device checks')
}
stamp=new Date(2026,11,27,21,0).valueOf()
vm.runInNewContext(source+'\n;('+walkthroughTests.toString()+')()', {...context,Date:Clock,window:{addEventListener(){}}})

// The deployed bundle is intentionally smaller. Exercise it independently of development hooks.
const published=fs.readFileSync('docs/index.html','utf8')
const releaseCode=published.split('<script>')[1].split('</script>')[0]
assert(!/openChecks|checkCases|trialBar|M12 ·|downloadContract|questionContract|[?]check=|deviceChecks|checkMode|bootTrial|trialSaved|planKeep|localStorage[.]setItem/.test(published))
assert.deepEqual(fs.readdirSync('docs').sort(),['.nojekyll','icons','index.html','site.webmanifest'])
const manifest=JSON.parse(fs.readFileSync('docs/site.webmanifest','utf8'))
const iconFiles=['apple-touch-icon.png','icon-192.png','icon-512.png','maskable-512.png']
assert.deepEqual(fs.readdirSync('docs/icons').sort(),iconFiles)
assert.deepEqual([manifest.name,manifest.scope,manifest.start_url],['Bipolar Q-Log','./','./'])
assert.deepEqual(manifest.icons.map(x=>[x.src,x.sizes,x.purpose]),[
 ['icons/icon-192.png','192x192','any'],['icons/icon-512.png','512x512','any'],['icons/maskable-512.png','512x512','maskable']
])
function assertIcon(png,size){
 assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
 assert.equal(png.readUInt32BE(16),size)
 assert.equal(png.readUInt32BE(20),size)
}
for(const [i,file] of iconFiles.entries()){
 const png=fs.readFileSync('docs/icons/'+file)
 assertIcon(png,[180,192,512,512][i])
 assert.deepEqual(png,fs.readFileSync('src/icons/'+file))
}
assert(published.includes('rel="apple-touch-icon" sizes="180x180" href="./icons/apple-touch-icon.png"'))
assert(published.includes('rel="manifest" href="./site.webmanifest"'))
const [,iconLight,iconDark]=published.match(/id="tabIcon"[^>]*href="([^"]+)" data-dark="([^"]+)"/)
assert.notEqual(iconLight,iconDark)
for(const url of [iconLight,iconDark]){
 assert(url.startsWith('data:image/png;base64,'))
 assertIcon(Buffer.from(url.split(',')[1],'base64'),64)
}
const favicon={dataset:{dark:iconDark},getAttribute:()=>iconLight}
vm.runInNewContext(releaseCode+'\n;assert.equal(tabIcon.href,light);toggleTheme();assert.equal(tabIcon.href,dark);toggleTheme();assert.equal(tabIcon.href,light)',{
 ...context,light:iconLight,dark:iconDark,document:{...document,documentElement:{},querySelector:s=>s==='#tabIcon'?favicon:null},window:{addEventListener(){}}
})
console.log('PASS Taigan tab theme cycle, Apple touch icon and maskable home screen assets')
// Exercise the two entry points in the actual release without launching a dialer.
function supportLinkTests(){
 function check(html){
  const links=Array.from(html.matchAll(/<a href="(tel:[^"]+)">([^<]+)<\/a>/g))
  assert.equal(links.length,1)
  const [,href,display]=links[0]
  assert.equal(display,'0570-064-556')
  assert.match(href,/^tel:\+81[1-9][0-9]+$/)
  assert.equal('0'+href.slice('tel:+81'.length),display.replaceAll('-',''))
  assert(html.includes('href="https://www.mhlw.go.jp/mamorouyokokoro/'))
 }
 for(const locale of ['ja','en']){
  lang=locale
  bootDemo('?demo=empty')
  openScaleHistory()
  openScaleSupport()
  check($('sheet').innerHTML)
  closeSheet()
  openScaleList()
  openForm('phq9')
  for(const value of [1,2,3]){
   pickForm('phq9',8,value)
   check($('scaleHelp').innerHTML)
   pickForm('phq9',8,0)
   assert.equal($('scaleHelp').innerHTML,'')
  }
  closeSheet()
 }
 console.log('PASS W5.70 production JA/EN support and PHQ-9 dial target, number equivalence and safety notice reset')
}
assert.equal((published.match(/tel:/g)||[]).length,1)
vm.runInNewContext(releaseCode+'\n;('+supportLinkTests.toString()+')()',{
 ...context,window:{addEventListener(){}},Date:Clock
})
function releaseTests(){
 const drawn=[]
 const canvas={scale(){},fillRect(){},beginPath(){},arc(){},fill(){},moveTo(){},lineTo(){},stroke(){},measureText:t=>({width:t.length*8}),fillText(t){drawn.push(t)}}
 document.createElement=()=>({getContext:()=>canvas,toDataURL:()=>'data:image/jpeg;base64,/9j/2Q=='})
 const legacy=new Map([['bql.scalePlans.v1','old'],['other','keep']])
 window.localStorage={removeItem:key=>legacy.delete(key)}
 for(const locale of ['ja','en']){
  lang=locale
  for(const [time,count] of [['00:00',0],['07:29',0],['07:30',1],['12:00',1],['20:14',1],['20:15',6],['23:59',6]]){
   at(time);bootDemo('?check=M12')
   assert(walkthrough&&tab===0)
   assert.equal(active(today).filter(x=>done(x.id,today)).length,count)
   go(3);assert.equal(reportSnapshot().rows,327+count)
   assert(examplePrompts.every(id=>!last(id,today)||last(id,today).at<=time))
   assert.equal(recentForms().length,25)
   assert.equal(reportSnapshot().supplements.length,0)
   bulkScales(true);assert.equal(reportSnapshot().supplements.length,21)
   assert.equal(pdfDocument(reportSnapshot()).count,2)
  }
  assert(!legacy.has('bql.scalePlans.v1')&&legacy.get('other')==='keep')
  at('10:01');bootDemo('?demo=empty')
  assert.equal(responseStats('MO01',days(today,14)).total,1)
  assert.equal(responseStats('MO01',days(shift(today,-1),14)).total,0)
  addQ('RV01');edit('RV01');$('val').value='4';$('val').type='number';saveAnswer('RV01','answered')
  reportDays=14;reportSet.add('RV01')
  const weekly=reportSnapshot(),label=rateSummary(responseStats('RV01',weekly.ds))
  assert.equal(label,L('回答 1日 / 1日','Answered 1 of 1 day'))
  for(const detail of [false,true])assert(pdfDocument(weekly,detail).description(0).includes(label))
  assert.equal(rateSummary(responseStats('SL01',weekly.ds)),L('回答 0日 / 1日','Answered 0 of 1 day'))
  assert($('notice').innerHTML.includes(L('実際の健康情報や個人情報は入力しないでください。','Use fictional information only.')))
  for(const id of ['MO01','SL01']){
   edit(id)
   const dialog=$('sheet').innerHTML
   assert(dialog.includes('dailySave'))
   assert(!/実際の健康情報は入力しないでください。|Do not enter personal health information[.]/.test(dialog))
   closeSheet()
  }
  edit('SL01');saveAnswer('SL01','skip')
  reportSet.clear();reportSet.add('SL01')
  const skipped=reportSnapshot()
  for(const detail of [false,true])assert(pdfDocument(skipped,detail).description(0).includes(L('回答 0日 / 1日','Answered 0 of 1 day')))
  openScaleList();editScalePlan('dmx12')
  assert(!$('sheet').innerHTML.includes('planKeep'))
  $('planRepeat').value='7';$('planDate').value=today;$('planNotify').checked=false
  saveScalePlan('dmx12');assert.deepEqual(dueScales(),['dmx12'])
  bootDemo('?check=all');assert(!scalePlans.size&&walkthrough)
  assert($('notice').innerHTML.includes(L('診断','diagnosis')))
  const title=document.title;toggleLang();assert.notEqual(document.title,title);toggleLang()
  assert.equal(document.title,title)
  edit('SL01');setSleepMode(false);$('val').value='0';$('val').type='number';saveAnswer('SL01','answered')
  openReview();const page=$('app').innerHTML
  assert(page.includes('scrubSL01Manual')&&page.includes('scrubSL01Auto'))
  compareStep(3)
  go(3)
  const snapshot=reportSnapshot()
  const g=snapshot.groups.find(g=>g.id==='SL01')
  const [auto,manual]=g.trend.sleepBands
  assert.equal(auto.a.at(-1),null);assert.equal(manual.a.at(-1),0)
  assert.equal(auto.a.filter(v=>v!=null).length,55)
  assert.equal(manual.a.filter(v=>v!=null).length,1)
  const clockTitle=L('就寝・起床時刻','Bedtime and wake time')
  assert.equal(g.sleepClock.spans.filter(Boolean).length,55)
  assert.equal(g.sleepClock.spans.at(-1),null)
  const circles=[],boxes=[]
  const c={beginPath(){},arc(x,y){circles.push([x,y])},fill(){}}
  pdfSleepPlot(g,{c,text(){},rect:(...args)=>boxes.push(args)},50,330,726,40,142)
  const wakes=boxes.filter(b=>b[4]==='#a95813').slice(1) // omit legend
  assert.equal(wakes.length,55);assert.equal(circles.length,56)
  assert.equal(boxes.filter(b=>b[4]==='#e6ebec').length,1)
  wakes.forEach(([x,y,w,h],i)=>{
   const [cx,cy]=circles[i+1]
   assert(Math.abs(x+w/2-cx)<.001&&cy<y+h/2)
  })
  const withoutSleep={...snapshot,groups:snapshot.groups.filter(row=>row.id!=='SL01')}
  assert(!pdfDocument(withoutSleep).reading(0).includes(clockTitle))
  for(const detail of [false,true]){
   const doc=pdfDocument(snapshot,detail)
   const desc=Array.from({length:doc.count},(_,k)=>doc.description(k)).join(' ')
   assert(desc.includes(auto.label)&&desc.includes(manual.label))
   drawn.length=0;doc.blob()
   assert(drawn.includes(auto.label)&&drawn.includes(manual.label))
   assert.equal(drawn.filter(v=>v===clockTitle).length,1)
   assert(drawn.includes(L('就寝','Bedtime'))&&drawn.includes(L('起床','Wake time')))
   assert(desc.includes(clockTitle)&&desc.includes(sleepDisplay(g.sleepClock.spans[0].v)))
   assert(desc.includes(today+'  —'))
   assert(!/NaN|undefined|Infinity/.test(desc))
  }
  assert.equal(snapshot.rows,328)
  for(const view of ['review','scales','report','history','questions','sleep']){
   bootDemo('?view='+view);assert($('app').innerHTML.length>0)
   closeSheet()
  }
 }
 console.log('PASS W5.69 production build JA/EN, empty baseline, time gates, schedule reset, medical notice, titles, both PDFs, split sleep plots')
}
vm.runInNewContext(releaseCode+'\n;('+releaseTests.toString()+')()',{
 ...context,window:{addEventListener(){}},Date:Clock,at(time){stamp=new Date('2026-12-27T'+time+':00').valueOf()}
})

// W5.71: no spreadsheet exporter in either bundle. Exercise the two remaining actions.
for(const bundle of [html,published])assert(!/\bcsvs?\b|csvReport|csvContent/i.test(bundle))
function pdfOnlyTests(){
 const canvas={scale(){},fillRect(){},beginPath(){},arc(){},fill(){},moveTo(){},lineTo(){},stroke(){},measureText:t=>({width:t.length*8}),fillText(){}}
 const downloads=[]
 document.createElement=tag=>tag==='canvas'?{getContext:()=>canvas,toDataURL:()=>'data:image/jpeg;base64,/9j/2Q=='}:
  {click(){downloads.push([this.download,this.href])}}
 for(const locale of ['ja','en']){
  lang=locale
  bootDemo('?demo=empty&view=report')
  assert($('exportButtons').hidden)
  savePdf();assert.equal(downloads.length,0)
  log[today+'_MD11']=[{state:'answered',v:'FictionalNote'}]
  toggleReport({checked:true},'MD11')
  const buttons=reportPage().split('id="exportButtons">')[1].split('</div>')[0]
  assert.equal((buttons.match(/<button /g)||[]).length,2)
  assert(buttons.includes('savePdf()')&&buttons.includes('printReport()'))
  assert(!$('exportButtons').hidden&&!$('pdf').disabled&&!$('printButton').disabled)
  for(const mode of ['summary','detail']){
   $('pdfMode').value=mode
   reportPreview()
   assert.equal(pdfView.doc.description(0).includes('FictionalNote'),mode==='detail')
   savePdf()
   assert.equal(downloads.length,1)
   const [name,mime]=downloads.pop()
   assert(name.endsWith('.pdf'));assert.equal(mime,'application/pdf')
   prepareReportPrint()
   assert($('print').innerHTML.includes('printPaper'))
   window.onafterprint()
   assert.equal($('print').innerHTML,'')
  }
 }
 console.log('PASS W5.71 JA/EN PDF and print only, download type, empty state, free text visibility')
}
vm.runInNewContext(releaseCode+'\n;('+pdfOnlyTests.toString()+')()',{
 ...context,document:{...document},Date:Clock,window:{addEventListener(){}},URL:{createObjectURL:b=>b.type}
})

// W5.72 · test public code, including failures after a valid preview.
async function reportSafetyTests(){
 const canvas={scale(){},fillRect(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},arc(){},fill(){},stroke(){},measureText:t=>({width:t.length*8})}
 let downloads=0,printCalls=0
 const create=tag=>tag==='canvas'?{getContext:()=>canvas,toDataURL:()=>'data:image/jpeg;base64,/9j/2Q=='}:{click(){downloads++}}
 window.print=()=>printCalls++
 const blocked=()=>{
  assert(!pdfView&&$('pdf').disabled&&$('printButton').disabled)
  assert($('preview').innerHTML.includes('role="alert"'))
  window.onbeforeprint();savePdf()
  assert(!$('print').innerHTML&&!downloads&&!printCalls)
 }
 for(const locale of ['ja','en']){
  lang=locale
  document.createElement=create
  $('pdfMode').value='summary'
  bootDemo('?view=report')
  const previous=reportSnapshot()
  go(0);setDate(shift(today,-7));returnToday();openReview();setDate(shift(today,-3));go(3)
  assert.deepEqual(reportSnapshot(),previous)
  assert($('preview').innerHTML.includes('paperText'))
  editReportMemo('first');includeNote=true;reportPreview()
  editReportMemo('second')
  assert(!includeNote&&!reportSnapshot().note&&!$('includeMemo').checked)
  assert.equal(reportedNote,'second')
  setReportPeriod(shift(today,-2),7)
  assert.deepEqual(selectedReport(),reportIds().filter(id=>reviewIds().includes(id)));assert.equal(reportScaleIds.size,0)
  returnToday();go(3)
  assert.equal(reportEnd,shift(today,-2))
  assert.equal(reportedNote,'second')
  reportScaleIds.add('bdsx')
  invalidateReportScale({id:'bdsx',start:today,end:today})
  assert(reportScaleIds.has('bdsx'))
  invalidateReportScale({id:'bdsx',start:reportEnd,end:reportEnd})
  assert(!reportScaleIds.has('bdsx'))
  bootDemo('?demo=empty&view=report')
  const prompts=bank.filter(q=>q.detail||q.answer.ja==='自由記述')
  assert.equal(prompts.length,26)
  for(const q of prompts){
   const id=q.id,value=q.detail==='time'?'04:56':'CHECK742'
   plan=[item(id)];log={[today+'_'+id]:[{state:'answered',standalone:true,v:q.detail?'yes':value,...(q.detail?{detail:value}:{})}]}
   reportSet=new Set([id])
   for(const mode of ['summary','detail']){
    $('pdfMode').value=mode
    reportPreview()
    assert.equal($('preview').innerHTML.includes(value),mode==='detail')
    prepareReportPrint()
    assert($('print').innerHTML)
   }
   $('pdfMode').value='summary'
   document.createElement=()=>({})
   reportPreview();blocked()
   assert(!$('preview').innerHTML.includes(value))
   document.createElement=create
  }
  bootDemo('?demo=empty&view=report')
  reportSet.add('MD11');log[today+'_MD11']=[{state:'answered',v:'CHECK742'}]
  for(const bad of [()=>({getContext:()=>null}),()=>({getContext(){throw Error()}}),
    ()=>({getContext:()=>canvas,toDataURL:()=>'data:image/jpeg;base64,AQ=='})]){
   releasePdf();document.createElement=bad;reportPreview();blocked()
   document.createElement=create;reportPreview()
   assert(pdfView&&!$('pdf').disabled&&!$('printButton').disabled)
  }
  $('print').children=[{decode:async()=>{throw Error()}}]
  await printReport();blocked()
  reportPreview()
  $('print').children=[{complete:true,naturalWidth:0}]
  await printReport();blocked()
  reportPreview()
  $('print').children=[{decode:async()=>{clearScope()}}]
  await printReport()
  assert(!printCalls&&!$('print').innerHTML)
  reportSet.add('MD11');reportPreview()
  $('pdfMode').value='detail'
  savePdf();blocked()
  reportDays=14
  for(const d of days(today,14))log[d+'_MD11']=[{state:'answered',v:('a\n').repeat(499)+'Z'}]
  reportPreview();blocked()
  assert($('preview').innerHTML.includes('120'))
  $('pdfMode').value='summary';reportPreview()
  assert(pdfView&&!$('pdf').disabled)
 }
 console.log('PASS W5.72 JA/EN independent dates, draft consent, all 26 text fields, print and canvas failures, stale selections, 120-page guard, retry')
}
await vm.runInNewContext(releaseCode+'\n;('+reportSafetyTests.toString()+')()',{
 ...context,document:{...document},Date:Clock,window:{addEventListener(){}},URL:{createObjectURL:b=>b.type}
})

// W5.73 · one common support entry, separate from scale-specific references.
function reviewSupportTests(){
 const page=()=>$('app').innerHTML
 for(const langCode of ['ja','en']){
  lang=langCode
  for(const prefix of ['?','?demo=empty&']){
   bootDemo(prefix+'view=review')
   for(const section of [0,1,0,2]){
    changeReview(section)
    const html=page()
    assert.equal(html.split('openScaleSupport()').length,2)
    const button=html.split('<button ').find(e=>e.includes('openScaleSupport()')).split('</button>')[0]
    assert(button.includes('aria-haspopup="dialog"')&&button.includes(L('相談先を見る','Get support')))
    const controls=section===1?'class="reviewTitle"':'class="sectionControls"'
    assert(html.indexOf('openScaleSupport()')<html.indexOf(controls))
    assert.equal(html.includes('openScaleSources()'),section===2)
    assert.equal(html.includes('changeReview(1)'),section===0)
    const state=()=>JSON.stringify([tab,review,range,date,comparison,historyScale,log,recentForms()])
    const previous=state()
    openScaleSupport()
    assert($('sheet').innerHTML.includes(peerSupport()))
    closeSheet()
    assert.equal(state(),previous)
   }
   for(const view of ['questions','scales','report','sleep']){
    bootDemo(prefix+'view='+view)
    assert(!page().includes('openScaleSupport()'))
   }
  }
 }
 console.log('PASS W5.73 JA/EN Review header support, rates, history, sample and empty states, dialog isolation and other pages')
}
vm.runInNewContext(releaseCode+'\n;('+reviewSupportTests.toString()+')()',{
 ...context,document:{...document},Date:Clock,window:{addEventListener(){}},URL:{createObjectURL:b=>b.type}
})

// Credits and license texts travel with the standalone HTML.
const licenseText=fs.readFileSync('LICENSE','utf8').trim()
assert(licenseText.startsWith('MIT License\n\nCopyright (c) 2026 Haruki Niwa'))
for(const phrase of ['Permission is hereby granted','copies or substantial portions','THE SOFTWARE IS PROVIDED "AS IS"','Excluded materials','logo and icon artwork','Assessment instruments','THIRD_PARTY_NOTICES.md'])assert(licenseText.includes(phrase))
for(const page of [html,published]){
 assert(!page.includes('Bipolar Q-Log Web Demo License'))
 assert(page.includes('<meta name="author" content="Haruki Niwa">'))
 assert(!page.includes('<footer id="credits"')&&!page.includes('renderCredits('))
 assert(page.includes('const projectLicense='+JSON.stringify(licenseText)+';'))
}
function creditTests(){
 for(const locale of ['ja','en']){
  lang=locale
  for(const view of ['sleep','questions','review','history','report']){
   bootDemo('?view='+view)
   const head=$('hd').innerHTML
   assert(head.includes('class="aboutButton" onclick="openLicenses()"')&&head.includes('aria-haspopup="dialog"'))
   assert(head.includes(L('Bipolar Q-Log のクレジットとライセンス','Bipolar Q-Log credits and licenses')))
   assert(![head,$('app').innerHTML].some(s=>s.includes('© 2026')||s.includes('creditOpen')))
   const state=()=>JSON.stringify([tab,review,mode,log,recentForms(),reportSnapshot()])
   const previous=state()
   openLicenses()
   const content=$('sheet').innerHTML
   assert(content.includes('© 2026 ')&&content.includes('href="https://nha6ki.github.io/" target="_blank" rel="noopener noreferrer">Haruki Niwa'))
   assert(content.replace(/\s+/g,' ').includes(E(projectLicense).replace(/\s+/g,' ')))
   assert(content.includes(L('独自の記録用質問','original code, diary questions')))
   assert(content.includes(L('埋め込み画像も含めてMITの対象外','embedded images, are excluded from MIT')))
   assert(content.includes(L('BDSxの日本語試訳','draft Japanese BDSx translation')))
   assert(content.includes('https://github.com/nha6ki/bipolar-qlog')&&content.includes(webVersion))
   assert.equal((content.match(/class="scaleGuide sourceGroup"/g)||[]).length,6)
   for(const id of Object.keys(scales)){
    assert(content.includes(scaleSource(id)))
    assert(content.includes(E(scaleTitle(id)))&&content.includes(E(scales[id].name)))
   }
   closeSheet()
   assert.equal(state(),previous)
  }
 }
 console.log('PASS JA/EN credits via logo only, creator link, offline license, six separate scale notices and unchanged report contents')
}
vm.runInNewContext(releaseCode+'\n;('+creditTests.toString()+')()',{
 ...context,document:{...document},Date:Clock,window:{addEventListener(){}},URL:{createObjectURL:b=>b.type}
})

function overnightTests(){
 const values=new Map(),empty='?demo=empty'
 const storage={getItem:k=>values.get(k)??null,removeItem:k=>values.delete(k),setItem:(k,v)=>values.set(k,v)}
 window.localStorage=storage
 function bed(day,time){
  openSleepStep(false)
  $('bedDay').value=day;$('stepTime').value=time
  assert(!/bedKeep|keepBed|架空の時刻|fictional times|Keep bedtime after|タブを閉じても/.test($('sheet').innerHTML))
  saveBedtime()
 }
 for(lang of ['ja','en']){
  const eve='2026-12-31',morning='2027-01-01'
  at(eve+'T23:45');bootDemo(empty)
  assert(todayPage().includes('bedStart'))
  bed(eve,'23:59');assert(!pendingBed&&$('err').textContent);closeSheet()
  bed(eve,'23:30');assert.equal(values.get(bedKey()),eve+'T23:30');assert(!done('SL01',eve))
  assert(!sleepClockPlot([eve],0,53));assert(todayPage().includes('bedEdit'))
  bootDemo(empty);assert.equal(pendingBed.stamp,eve+'T23:30')
  values.set(bedKey(),eve+'T23:10')
  bed(eve,'23:05');assert.equal(values.get(bedKey()),eve+'T23:10');assert($('err').textContent);closeSheet()
  bootDemo(empty)
  bed(eve,'23:00');bed(eve,'23:30')
  assert.equal(values.size,1);assert.equal(values.get(bedKey()),eve+'T23:30')
  at(morning+'T07:15');syncDay()
  assert.equal(date,morning);assert(awaitingWake())
  bootDemo('');assert(!pendingBed)
  bootDemo(empty+'&view=sleep');assert(awaitingWake()&&pendingBed.keep);assert($('sheet').innerHTML.includes('wakeResult'));closeSheet()
  assert(!last('SL01',morning)&&!last('SL01',eve))
  edit('SL01');assert($('sheet').innerHTML.includes('wakeResult'))
  $('stepTime').value='08:00';saveWakeTime();assert(pendingBed&&$('err').textContent)
  $('stepTime').value='07:00'
  assert.equal(wakePreview().minutes,450)
  reportSet.add('SL01');saveWakeTime()
  assert(!pendingBed&&!values.size&&!reportSet.has('SL01'))
  assert.equal(last('SL01',morning).interval.bed,eve+'T23:30')
  assert.equal(ans('SL01',morning),7.5);assert.equal(hist('SL01',morning).length,1)
  assert.equal(hist('SL01',eve).length,0)
  openReview();assert($('app').innerHTML.includes('scrubSL01Clock'))
  compareStep(range-1);assert.equal($('scrubSL01Clock').value,range-1)
  assert($('readingSL01').textContent.includes('23:30 → 07:00'))
  const chart=sleepClockPlot([eve,morning],1,53)
  assert(chart.includes('00:00')&&chart.includes('23:30')&&!/NaN|Infinity|undefined/.test(chart))
  assert.equal((chart.match(/class="sleepSpan"/g)||[]).length,1)
  bootDemo(empty);bed(morning,'00:30')
  openSleepStep(true)
  for(const t of ['00:30','00:10','']){
   $('stepTime').value=t;saveWakeTime();assert(pendingBed&&!done('SL01',today))
  }
  $('stepTime').value='06:00';saveWakeTime()
  assert.equal(ans('SL01',today),5.5)
  edit('SL01');setSleepMode(false);$('val').value='6';$('val').type='number';saveAnswer('SL01','answered')
  assert(!sleepClockPlot([today],0,53));assert.equal(ans('SL01',today),6)
  reportSet.add('SL01')
  const manualOnly=reportSnapshot().groups.find(g=>g.id==='SL01')
  assert.equal(manualOnly.sleepClock,null)
  assert.equal(pdfSleepHeight(manualOnly),0)
  bed(morning,'01:15');openSleepStep(false);cancelBedtime()
  assert(!pendingBed&&!values.size);assert.equal(ans('SL01',today),6)
  bed(morning,'01:15');at('2027-01-02T01:14');bootDemo(empty);assert(pendingBed.keep)
  at('2027-01-02T01:15');syncDay();assert(!pendingBed&&!values.size)
  values.set(bedKey(),'bad');bootDemo(empty);assert(!pendingBed&&!values.size)
  window.localStorage={...storage,setItem(){throw Error('blocked')}}
  bed(today,'00:35');assert(pendingBed&&!pendingBed.keep);assert(!values.size)
  openSleepStep(false);cancelBedtime();assert(!pendingBed)
  window.localStorage=storage
  at(eve+'T23:45');bootDemo('');bed(today,'23:15')
  at(morning+'T09:00');bootDemo('')
  assert(awaitingWake()&&!last('SL01',morning))
  openSleepStep(true);$('stepTime').value='07:00';saveWakeTime()
  assert.equal(ans('SL01',morning),7.75);assert(!values.size)
  const long=sleepClockPlot(days(today,90),89,53)
  assert.equal((long.match(/class="sleepSpan"/g)||[]).length,56)
 }
 console.log('PASS W5.75 JA/EN split sleep, rollover, automatic retention, corrections, expiry, blocked storage, manual gaps and synced clock plot')
}
vm.runInNewContext(releaseCode+'\n;('+overnightTests.toString()+')()',{
 ...context,document:{...document},Date:Clock,window:{addEventListener(){}},at(time){stamp=new Date(time).valueOf()}
})

function themeTests(){
 const memory=new Map([['unrelated','keep']])
 const savedLog=log,savedPlan=plan
 let theme
 document.documentElement.setAttribute=(key,val)=>{if(key==='data-theme')theme=val}
 window.localStorage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)}
 assert.equal(initialTheme(),null)
 assert.equal(currentTheme(),'light')
 for(const locale of ['ja','en']){
  lang=locale
  assert(themeButton().includes(L('ダークモードに切り替え','Switch to dark mode')))
  toggleTheme()
  assert.equal(theme,'dark')
  assert.equal(initialTheme(),'dark')
  assert(themeButton().includes(L('ライトモードに切り替え','Switch to light mode')))
  toggleTheme()
  assert.equal(theme,'light')
  assert.equal(initialTheme(),'light')
 }
 assert.equal(memory.size,2)
 assert.equal(memory.get('unrelated'),'keep')
 memory.set(themeKey,'unknown')
 assert.equal(initialTheme(),null)
 Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}})
 assert.equal(initialTheme(),null)
 toggleTheme()
 assert.equal(theme,'dark')
 assert.equal(log,savedLog)
 assert.equal(plan,savedPlan)
 console.log('PASS JA/EN light and dark, theme preference isolation, blocked storage and preserved diary')
}
vm.runInNewContext(releaseCode+'\n;('+themeTests.toString()+')()',{
 ...context,document:{...document,documentElement:{}},Date:Clock,window:{addEventListener(){}}
})

function journalIconTests(){
 assert.deepEqual(Object.keys(categoryMarks).sort(),Object.keys(categoryLabels).sort())
 assert.equal(new Set(Object.values(categoryMarks).map(([key])=>key)).size,23)
 const icons=bank.map(q=>promptIcon(q.id))
 assert(icons.every(svg=>svg.includes('aria-hidden="true"')&&!svg.includes('undefined')))
 assert.equal(new Set(examplePrompts.map(promptIcon)).size,6)
 assert(promptIcon('custom_example').includes(paths.pencil))
 assert.equal(new Set(Object.keys(pageMarks).map(k=>pageIcon(k))).size,4)
 for(const locale of ['ja','en']){
  lang=locale
  assert.deepEqual(bank.map(q=>promptIcon(q.id)),icons)
  for(let i=0;i<4;i++){
   go(i)
   const menu=$('hd').innerHTML
   assert.equal((menu.match(/class="pageIcon"/g)||[]).length,4)
   assert.equal((menu.match(/aria-current="page"/g)||[]).length,1)
   assert(!menu.includes('undefined'))
  }
 }
 console.log('PASS Journal icons for all 264 prompts, 23 categories, custom fallback and four JA/EN destinations')
}
vm.runInNewContext(releaseCode+'\n;('+journalIconTests.toString()+')()',{
 ...context,document:{...document,documentElement:{}},Date:Clock,window:{addEventListener(){}}
})
