// Standard questionnaires are fixed, optional and independent of the daily bank.
const webVersion='W5.74'
const instruments=@SCALES@
const scales=instruments.forms
const moodForms=['phq4','phq9','gad7']
const formDrafts=new Map(),formHistory=new Map(),reportScaleIds=new Set()
let momentSerial=0,historyScale=null
function resetPeriodic(){scalePlans.clear();formDrafts.clear();formHistory.clear();reportScaleIds.clear();momentSerial=0;historyScale=null}
// Display names are separate from the original questionnaires and their scoring keys.
const scaleDisplay={
 bdsx: {icon:'sun',ja:'今の気分と心身の状態',en:'Current mood and physical state'},
 dmx12:{icon:'trend',ja:'焦り・いらだち・衝動性',en:'Agitation, irritability and impulsivity'},
 phq4: {icon:'heart',ja:'抑うつと不安',en:'Depression and anxiety'},
 phq9: {icon:'cloud',ja:'抑うつ症状',en:'Depressive symptoms'},
 gad7: {icon:'waves',ja:'不安症状',en:'Anxiety symptoms'},
 phq15:{icon:'walk',ja:'身体症状',en:'Physical symptoms'}
}
function scaleTitle(id){return scaleDisplay[id][lang]}
function scaleScore(id,values){
 const f=scales[id].ja,n=f.items.length,max=f.choices.length-1
 if(values.length!==n)throw Error('Invalid length')
 let count=0,raw=0,skipped=0
 for(const v of values){
  if(v===null)continue
  if(id==='phq15'&&v==='skip'){skipped++;continue}
  if(!Number.isInteger(v)||v<0||v>max)throw Error('Invalid response')
  if(id!=='bdsx')raw+=v
  count++
 }
 // Table 2 groups are independent. Never expose a combined total, even internally.
 if(id==='bdsx'){
  const scores=count===n?Object.freeze(scales[id].domains.map(group=>
   group.items.reduce((sum,num)=>sum+values[num-1],0))):null
  return {count,skipped,domains:scores}
 }
 // Never turn an unanswered item into a zero. Prorate only on explicit omission.
 const estimated=id==='phq15'&&count+skipped===n&&skipped>0&&skipped<=5
 return {count,raw,skipped,estimated,score:count===n?raw:estimated?raw*n/count:null}
}
function formKey(id,end){return [id,end,lang].join('_')}
function momentDraft(key){
 const prev=key?formHistory.get(key)?.at(-1):null
 if(key&&(!prev||prev.id!=='bdsx'||prev.lang!==lang))return null
 if(prev)return {...prev,values:[...prev.values]}
 const instant=new Date()
 return date===dayKey(instant)?newMoment(instant):null
}
function newMoment(instant){
 const end=dayKey(instant),f=scales.bdsx
 return {id:'bdsx',key:'bdsx_'+(++momentSerial),sequence:momentSerial,start:end,end,lang,
  sourceVersion:f.edition,translationVersion:lang==='ja'?f.translation:null,rule:'1',
  respondent:'self',startedAt:instant.toISOString(),clock:instant.toTimeString().slice(0,8),
  zone:Intl.DateTimeFormat().resolvedOptions().timeZone,
  values:Array(f[lang].items.length).fill(null),extra:null}
}
function newForm(id,end){
 const f=scales[id],key=formKey(id,end),prev=formHistory.get(key)?.at(-1)
 return {key,id,end,start:shift(end,1-f.days),lang,demo:prev?.demo??false,sourceVersion:f.edition??instruments.original,
  translationVersion:!f.edition&&lang==='ja'?instruments.translation:null,rule:'1',
  respondent:'self',startedAt:new Date().toISOString(),zone:Intl.DateTimeFormat().resolvedOptions().timeZone,
  values:prev?[...prev.values]:Array(f[lang].items.length).fill(null),extra:prev?.extra??null}
}
// Seed only the demo's initial state. All records use the ordinary scoring and revision paths.
function seedCheckHistory(){
 function sample(id,ago,clock,values,correction){
  const end=shift(today,-ago),instant=new Date(end+'T'+clock+':00')
  const d=id==='bdsx'?newMoment(instant):newForm(id,end)
  d.startedAt=instant.toISOString();d.demo=true
  d.values=values
  recordRevision(d,scaleScore(id,values),new Date(+instant+120000).toISOString())
  if(correction){
   d.values=correction
   recordRevision(d,scaleScore(id,correction),new Date(+instant+420000).toISOString())
  }
 }
 sample('phq4',52,'18:10',[2,2,2,1])
 sample('phq4',38,'18:10',[1,0,2,1])
 sample('phq4',24,'18:10',[2,1,1,2])
 sample('phq4',10,'18:10',[1,0,1,1])
 sample('phq15',40,'19:30',[1,0,2,0,1,1,0,1,1,2,0,1,0,2,1])
 sample('phq9',48,'18:30',[1,2,2,2,1,1,2,0,0])
 sample('phq9',34,'18:30',[1,1,1,1,1,0,1,1,0])
 sample('phq9',20,'18:30',[2,1,2,1,1,0,1,1,0])
 sample('gad7',48,'18:45',[1,1,1,1,1,0,1])
 sample('gad7',34,'18:45',[2,2,2,1,0,1,1])
 sample('gad7',20,'18:45',[1,1,1,1,0,1,0])
 sample('dmx12',30,'19:10',[2,1,1,0,1,0,1,2,1,2,0,0])
 sample('dmx12',23,'19:10',[1,1,0,0,1,1,0,1,1,2,0,0])
 sample('dmx12',16,'19:10',[2,2,1,2,1,1,1,1,1,0,1,1])
 sample('dmx12',9,'19:10',[1,0,1,1,1,1,1,2,1,0,0,0])
 sample('bdsx',5,'08:00',[1,1,2,0,0,0,1,0,1,0,1,1,1,0,1,0,1,1,1,0])
 sample('bdsx',5,'20:15',[1,2,1,1,1,1,0,0,1,0,1,0,1,0,0,1,0,1,0,0])
 sample('bdsx',3,'08:05',[1,0,1,0,0,0,1,0,2,0,1,1,1,0,0,0,1,0,0,0])
 sample('bdsx',3,'20:45',[0,1,0,1,1,1,0,1,0,0,1,1,0,0,0,0,0,1,0,0])
 sample('phq15',12,'19:30',[0,1,0,0,1,0,0,0,0,1,0,0,0,2,1])
 sample('phq9',6,'18:30',[1,1,2,1,0,0,1,0,0])
 sample('gad7',6,'18:45',[1,0,1,1,0,1,0])
 sample('dmx12',2,'19:10',[1,0,1,1,0,0,1,2,0,0,0,1],[1,0,1,1,0,0,1,1,0,0,0,1])
 sample('bdsx',1,'08:15',[0,0,1,0,0,0,0,0,2,0,1,1,1,0,0,0,0,0,0,0])
 sample('bdsx',1,'20:30',[0,1,1,0,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,0])
}
function formPeriod(d){return d.id==='bdsx'?d.start+' '+d.clock:d.start+' – '+d.end}
function scored(id,s){return id==='bdsx'?s.domains!==null:s.score!==null}
function domainPairs(scores){
 return scales.bdsx.domains.map((g,i)=>[g[lang],scores[i]+' / '+(2*g.items.length)])
}
function domainGrid(scores){
 return '<dl class="domainGrid">'+domainPairs(scores).map(([label,value])=>
  '<div><dt>'+E(label)+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>'
}
function scoreLine(d){
 if(d.id==='bdsx')return domainPairs(d.domains).map(pair=>pair.join(' ')).join(' · ')
 const n=d.values.length,max=n*(scales[d.id][d.lang].choices.length-1)
 const line=d.estimated?L('按分値 ','Prorated ')+d.score.toFixed(1):String(d.score)
 return (d.id==='dmx12'?L('12問合計 ','12-item total '):'')+line+' / '+max+L(' 点',' pts')+(d.estimated?' · '+d.count+'/'+n+L('問回答',' answered'):'')
}
function scaleEdition(d){
 if(d.id==='bdsx')return d.lang==='ja'?L('2016 · 日本語試訳 v','2016 · JA draft v')+d.translationVersion+L('（未検証）',' (unvalidated)'):'2016 · EN'
 return d.lang.toUpperCase()+' · '+(d.translationVersion||d.sourceVersion)}
function recentForms(){return [...formHistory.values()].map(a=>a.at(-1)).sort((a,b)=>b.end.localeCompare(a.end)||b.startedAt.localeCompare(a.startedAt)||(b.sequence??0)-(a.sequence??0))}
function openScaleHistory(){review=2;go(2)}
// PHQ-4 overlaps with both PHQ-9 and GAD-7. The latter two can coexist.
function formConflict(id,end){
 if(id==='bdsx')return
 return [...recentForms(),...formDrafts.values()].find(r=>r.end===end&&(
  r.id===id?r.lang!==lang:
  overlapsScale(id,r.id)))
}
function sourceLink(url,label){return '<a href="'+E(url)+'" target="_blank" rel="noopener noreferrer">'+E(label)+'</a>'}
function scaleSource(id){
 const f=scales[id]
 if(id==='bdsx'){
  const note=L('Bipolar Q-Log による日本語試訳 v'+f.translation+'（未検証）。教示を整え、表を回答画面に変更しました。原著者の承認を受けた訳ではありません。','Adapted by Bipolar Q-Log with reworded instructions and screen layout. The Japanese translation is unvalidated and has no author endorsement.')
  return `<div class="scaleSource">${sourceLink(f.table,'BDSx · 2016 · Table 2')} · ${sourceLink(f.license,'CC BY 4.0')}<br>
  ${E(f.credit)} ${sourceLink(f.article,'doi:10.1186/s40345-016-0048-2')}<br>${note}</div>`
 }
 if(id==='dmx12'){
  const adapted=L('2019年版を著者らが改訂。画面用に整形し、項目名・脚注を省略。','Revised by the authors from 2019. Reformatted for the screen without symptom labels or footnotes.')
  return `<div class="scaleSource">${sourceLink(f.pdf,'DMX-12 · 2020 · Fig. '+f[lang].figure)} · ${sourceLink(f.license,'CC BY 4.0')}<br>
  ${E(f.credit)} ${sourceLink(f.article,'doi:10.3390/brainsci10100678')}<br>${adapted} ${E(f.prior)}</div>`
 }
 const page=f[lang].page
 return '<div class="scaleSource">'+sourceLink(instruments.sources[lang]+'#page='+page,f.name+' · DC/TMD p.'+page)+
  ' · '+L('日本語版 '+instruments.translation+' ／ 原版 ','')+'Consortium '+instruments.original+'<br>'+E(instruments.rights[lang])+'</div>'
}
function revisionTime(r){
 const local=new Date(r.completedAt).toLocaleString(L('ja-JP','en-US'),{
  timeZone:r.zone,year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',timeZoneName:'short'
 })
 return `<time datetime="${E(r.completedAt)}">${E(local)}</time>`
}
function formRecord(r){
 const past=formHistory.get(r.key),f=scales[r.id],busy=formDrafts.has(r.id)
 return `<article class="pastForm stack">
 <div class="recordName"><b>${f.name}</b><span>${scaleTitle(r.id)}</span>${r.demo?'<small class="sampleBadge">'+L('サンプル','Sample')+'</small>':''}</div>
 <small>${r.id==='bdsx'?L('回答開始','Started'):L('対象期間','Period')}　${formPeriod(r)}</small>
 ${r.id==='bdsx'?'<small>'+scaleEdition(r)+'</small>':''}
 ${r.id==='bdsx'?domainGrid(r.domains):`<strong class="recordScore">${scoreLine(r)}</strong>`}
 <details><summary>${L('回答の詳細・編集','Details and edits')}${past.length>1?' · '+L('訂正'+(past.length-1)+'回','Revisions: '+(past.length-1)):''}</summary>
 ${r.id==='bdsx'?'':'<small>'+L('質問票の版','Edition')+'　'+scaleEdition(r)+'</small>'}
 ${[...past].reverse().map(v=>`<div class="formRev"><b>#${v.revision}　${scoreLine(v)}</b><br>${L('項目順','In order')}　${v.values.map(a=>a==='skip'?'—':a).join(' · ')}
 ${v.estimated?'<br>'+v.raw+' × 15 / '+v.count:''}
 ${v.extra===null?'':'<br>'+L('補足（集計外）','Extra (excluded)')+'　'+E(f[v.lang].impact[v.extra])}
 <br><small>${L('保存日時','Saved')}　${revisionTime(v)}</small></div>`).join('')}
 <div class="between">${!busy&&r.lang===lang?btn(L('訂正','Edit'),`openForm('${r.id}','${r.end}','${r.key}')`,'outline mini'):'<small>'+L('元の言語で下書きがない時に訂正できます','Edit in the original language with no draft.')+'</small>'}
 ${btn(L('削除','Delete'),`deleteForm('${r.key}')`,'link danger')}</div></details></article>`
}
function checkDates(end,days){
 const short={month:'numeric',day:'numeric'}
 return fmt(shift(end,1-days),short)+' – '+fmt(end,short)
}
function formCard(id){
 const f=scales[id],draft=formDrafts.get(id),end=draft?.end||date,conflict=formConflict(id,end)
 const latest=!scalePlans.has(id)&&recentForms().find(r=>r.id===id&&!r.demo),editing=formHistory.has(formKey(id,end))
 let action
 if(draft&&draft.lang!==lang)action='<small>'+L('英語表示に戻すと再開できます。','Switch to Japanese to resume.')+'</small>'
 else if(conflict){
  const name=E(scales[conflict.id].name)
  const reason=id===conflict.id?L('別の言語で回答済みです。','Already answered in another language.'):
   L(name+'と同じ日には回答できません。','Unavailable on the same date as '+name+'.')
  action='<small>'+reason+'</small>'
 }
 else {
  const label=draft?L('再開する','Resume'):editing?L('回答を訂正','Edit answers'):L('回答する','Start')
  action=btn(label,`openForm('${id}')`,draft?'primary':'outline',`aria-label="${f.name} · ${label}"`)
 }
 return `<div class="scaleOption">
 <div><strong>${f.name}</strong><span class="itemCount">${f[lang].items.length}${L('問',' items')}${f[lang].extra?L(' ＋ 補足',' + optional item'):''}</span>
 <small>${checkDates(end,f.days)}</small>
 ${latest?'<small>'+L('次回の目安 ','Next suggested date ')+fmt(shift(latest.end,f.days),{year:'numeric',month:'short',day:'numeric'})+'</small>':''}</div>
 ${action}
 ${draft?`<div class="between"><small>${L('下書き','Draft')} · ${end} · ${scaleScore(id,draft.values).count}/${draft.values.length}</small>${btn(L('破棄','Discard'),`dropDraft('${id}')`,'link danger')}</div>`:''}</div>`
}
function momentCard(){
 const d=formDrafts.get('bdsx'),editing=d&&formHistory.has(d.key)
 const label=d?L('再開する','Resume'):L('回答する','Start')
 const message=d&&d.lang!==lang?L('英語表示で再開できます。','Switch to Japanese to resume.'):
  !d&&date!==dayKey(new Date())?L('今日の日付で回答できます。','Select today to start.'):''
 return `<div class="scaleOption"><div><strong>BDSx</strong><span class="itemCount">${L('20項目','20 items')}</span>
 <small>${lang==='ja'?'日本語試訳 v'+scales.bdsx.translation+'<wbr>（未検証）':'2016 · English'}</small></div>
 ${message?'<small>'+message+'</small>':btn(label,"openForm('bdsx')",d?'primary':'outline',`aria-label="BDSx · ${label}"`)}
 ${d?`<div class="between"><small>${editing?L('訂正中','Editing'):L('下書き','Draft')} · ${formPeriod(d)} · ${d.values.filter(v=>v!==null).length}/20</small>${btn(L('破棄','Discard'),"dropDraft('bdsx')",'link danger')}</div>`:''}</div>`
}
function supportText(){
 return `<div class="supportText">
 <b>${L('今の安全を優先してください','Your safety comes first')}</b>
 <p>${L('今すぐ自分を傷つけそうなときは、回答を中断し、安全な場所に移って、近くの人にそばにいてもらい、地域の救急に連絡してください。','If you may hurt yourself now, pause here, go somewhere safe, ask someone to stay with you and contact local emergency services.')}</p>
 <p>${L('つらい気持ちは、主治医や信頼できる人に早めに相談してください。このアプリから医療機関への通知はありません。','Please talk with a clinician or someone you trust soon. This app does not alert anyone.')}</p>
 ${L('こころの健康相談統一ダイヤル（日本）','Mental health consultation line (Japan)')}<br>
 <a href="tel:+81570064556">0570-064-556</a>　${sourceLink('https://www.mhlw.go.jp/mamorouyokokoro/?oai_link_source=model_response_hotline',L('厚生労働省の相談先','Support in Japan'))}</div>`
}
function checkRow(id){
 const {icon}=scaleDisplay[id],weeks=id==='bdsx'?0:scales[id].days/7
 const period=id==='bdsx'?L('今この瞬間','Right now'):L('過去'+weeks+'週間',weeks===1?'Past week':'Past '+weeks+' weeks')
 return `<section class="checkRow check-${icon}">
 <span class="checkIcon">${I(icon,22)}</span>
 <div class="checkBody"><div class="checkHead"><h2>${scaleTitle(id)}</h2><span>${period}</span>${scalePlanButton(id)}</div>
 ${scaleGuide(id,'list')}
 ${id==='bdsx'?momentCard():formCard(id)}${scalePlanSummary(id)}</div></section>`
}
function checkHistory(records){
 const empty=`<div class="historyEmpty">
 <svg viewBox="0 0 160 104" width="150" height="98" aria-hidden="true" fill="none">
 <path d="M20 74Q1 39 48 22Q87-2 129 29Q157 53 128 82Q101 98 45 90Q25 87 20 74" fill="#e9f3eb"/>
 <circle cx="114" cy="24" r="11" fill="#f9d590"/>
 <g transform="rotate(-9 76 50)" stroke-linejoin="round" stroke-linecap="round">
 <rect x="49" y="13" width="53" height="72" rx="6" fill="#91bdb1" stroke="#397c70" stroke-width="2"/>
 <rect x="45" y="10" width="53" height="71" rx="6" fill="#fffef9" stroke="#397c70" stroke-width="2"/>
 <path d="M55 11V80" stroke="#bdd8ce" stroke-width="1.5"/>
 <path d="M41 25h8m-8 13h8m-8 13h8m-8 13h8M65 26h17" stroke="#397c70" stroke-width="3"/>
 <path d="M65 38h23M65 47h23M65 56h13" stroke="#a9cabf" stroke-width="2.5"/></g>
 <circle cx="109" cy="71" r="20" fill="#fff" stroke="#276d63" stroke-width="3"/>
 <path d="M109 60v12l7 4" stroke="#276d63" stroke-width="3" stroke-linecap="round"/>
 <path d="M23 46v10m-5-5h10M137 39v7m-3.5-3.5h7" stroke="#8ab6a5" stroke-width="2" stroke-linecap="round"/></svg>
 <p>${L('まだ回答はありません','No check-ins yet')}</p>
 <small>${L('「質問」から評価尺度に回答すると、ここに表示されます。','Complete a scale under Questions to see your results here.')}</small></div>`
 return `<section class="card historyPanel" id="checkHistory" tabindex="-1" aria-labelledby="historyTitle">
 <h2 id="historyTitle">${I('clock',20)}${L('回答履歴','History')}${records.length?`<span>${records.length}</span>`:''}</h2>
 ${records.length?scaleHistory(records):empty}</section>`
}
function periodicPage(){
 const action=btn(I('clock',17)+L('回答履歴を見る','View history'),'openScaleHistory()','link')
 return `<div class="stack scaleEntry">
 ${questionHeader(L('質問の管理','Manage questions'),action)}
 <div class="checkIntro"><p class="sub">${L('得点だけで病名や躁・軽躁エピソードの有無は判断できません。','Scores alone cannot establish a diagnosis or identify a manic or hypomanic episode.')}</p>${reviewDates()}</div>
 <div class="card checkList">${Object.keys(scaleDisplay).map(checkRow).join('')}</div>
 </div>`
}
function scaleHistoryPage(){
 return checkHistory(recentForms())
}
function sourcesTitle(){
 return L('質問票の出典と集計方法','Sources and scoring')
}
function checkResources(){
 const attrs='aria-haspopup="dialog"'
 return `<div class="checkResources">
 ${btn(I('doc',16)+sourcesTitle(),'openScaleSources()','link',attrs)}
 </div>`
}
// Non-urgent peer support is separate from the in-form safety message.
function peerSupport(){
 const site='https://bipolar-disorder.or.jp/'
 return `<section class="peerSupport" aria-labelledby="peerTitle">
 <h3 id="peerTitle">${L('NPO法人ノーチラス会','Nautilus (ノーチラス会)')}</h3>
 <p>${L('双極症の当事者やご家族が、経験を話し合える集いや家族会を開いています。','This Japanese nonprofit organizes peer gatherings and family meetings for people affected by bipolar disorder and their families.')}</p>
 <p>${L('電話相談は、会員限定の日時と非会員も利用できる日時があります。相談は無料で、通話料は自己負担です。','Some phone sessions are members only. Others are open to non-members. The service is free, but call charges apply.')}</p>
 <div class="peerLinks">
 ${sourceLink(site,L('電話相談の予定を見る','Phone schedule on the official site (Japanese)'))}
 ${sourceLink(site+'branch',L('各地の集いを探す','Find a local gathering (Japanese)'))}
 </div></section>`
}
function openScaleSupport(){
 modal(L('相談先','Get support'),supportText()+peerSupport())
}
function openScaleSources(){
 // Start with the scale currently visible in Review, even after switching in place.
 const ids=Object.keys(scaleDisplay)
 const current=tab===2&&review===2&&recentForms().some(r=>r.id===historyScale)?historyScale:null
 const ordered=current?[current,...ids.filter(id=>id!==current)]:ids
 const sections=ordered.map(id=>`<details class="scaleGuide sourceGroup"${current===id?' open':''}>
 <summary><span><b>${E(scales[id].name)}</b>${E(scaleTitle(id))}</span>${I('down',17)}</summary>
 <p>${scaleScoringText(id)}</p>
 ${scaleSource(id)}</details>`).join('')
 const manual=sourceLink(instruments.sources.manual,L('PHQ・GADの採点マニュアル（英語）','PHQ and GAD scoring manual'))
 modal(sourcesTitle(),`<div class="sourceList">${sections}<div class="sourceManual">${manual}</div></div>`)
}
function deleteForm(key){
 if(!formHistory.has(key)||!confirm(L('この結果と訂正履歴、対応する下書きを削除しますか？','Delete this result, revisions and associated draft?')))return
 const entry=formHistory.get(key).at(-1),id=entry.id
 if(formDrafts.get(id)?.key===key)formDrafts.delete(id)
 formHistory.delete(key);invalidateReportScale(entry);$('print').innerHTML='';render()
}
function discardUntouchedForms(){
 for(const [id,d] of formDrafts){
  const last=formHistory.get(d.key)?.at(-1)
  if(d.extra===(last?.extra??null)&&d.values.every((v,i)=>v===(last?.values[i]??null)))formDrafts.delete(id)
 }
}
function dropDraft(id){
 if(confirm(L('下書きだけを破棄しますか？','Discard only the draft?'))){formDrafts.delete(id);render()}
}
function formChoices(d,i,label,choices){
 const current=i<0?d.extra:d.values[i]
 const options=choices.map((v,j)=>btn(E(v),`pickForm('${d.id}',${i},${j})`,'outline',`aria-pressed="${current===j}"`))
 if(d.id==='phq15')options.push(btn(L('除外する','Omit'),`pickForm('phq15',${i},'skip')`,'outline skipChoice',`aria-pressed="${current==='skip'}"`))
 return `<fieldset class="formQuestion"><legend>${i<0?L('補足（任意・集計外）','Optional · unscored')+'<br>':i+1+'. '}${E(label)}</legend><div id="choices${i}">${options.join('')}</div></fieldset>`
}
function openForm(id,end=date,editKey=null){
 if(!Object.hasOwn(scales,id))return
 const moment=id==='bdsx',f=scales[id],draft=formDrafts.get(id),q=f[lang]
 if(moment&&draft&&editKey&&draft.key!==editKey)return
 const d=draft||(moment?momentDraft(editKey):newForm(id,end))
 if(!d||d.lang!==lang||formConflict(id,d.end))return
 formDrafts.set(id,d)
 modal('<span class="scaleCode">'+E(f.name)+'</span> '+E(scaleTitle(id)),`<div id="periodicForm" class="stack${moment?' momentForm':''}">
 ${moment?`<b class="momentEdition">${scaleEdition(d)}</b>`:''}
 <small>${formPeriod(d)} · ${d.demo?L('サンプルを訂正中','Editing a sample'):L('架空の回答専用','Fictional responses only')}</small>
 ${scaleGuide(id,'form')}
 <div class="scaleLead"><b>${moment&&formHistory.has(d.key)?L('記録した時点の回答を訂正します。','Correct your answers for the recorded time.'):E(q.prompt)}</b>
 ${moment&&draft&&!formHistory.has(d.key)?'<small>'+L('開始時の状態で回答してください。今の状態が変わっていたら下書きを破棄し、新しく回答してください。','Keep the original moment in mind. If your state has changed, discard this draft and start again.')+'</small>':''}
 <small>${L('選択肢をもう一度押すと解除できます。','Tap a choice again to clear it.')}
 ${id==='phq15'?L('該当しない項目は除外できます。5問まで除外した場合は按分値を表示します。','Omit items that do not apply. With up to five omissions the score is prorated.'):''}</small></div>
 ${q.items.map((label,i)=>formChoices(d,i,label,q.choices)).join('')}
 ${id==='phq9'?'<div id="scaleHelp" role="status" aria-live="polite"></div>':''}
 ${q.extra?formChoices(d,-1,q.extra,q.impact):''}
 <div id="formProgress" class="info" role="status"></div>
 ${btn(L('結果を保存','Save result'),`saveForm('${id}')`,'primary','id="saveFormButton" disabled')}
 ${btn(L('中断して閉じる','Pause and close'),'closeSheet()','outline')}
 <small>${L('回答は送信されません。下書きと結果は再読み込みで消えます。','Nothing is sent. Reloading clears drafts and results.')}</small>
 ${scaleSource(id)}</div>`)
 refreshForm(d)
}
function pickForm(id,i,v){
 const d=formDrafts.get(id)
 if(!d||d.lang!==lang||!Number.isInteger(i)||i< -1||i>=d.values.length)return
 const q=scales[id][lang],options=i<0?q.impact:q.choices
 if(!options||!(Number.isInteger(v)&&v>=0&&v<options.length||id==='phq15'&&v==='skip'))return
 const next=(i<0?d.extra:d.values[i])===v?null:v
 if(i<0)d.extra=next
 else d.values[i]=next
 document.querySelectorAll('#choices'+i+' button').forEach((b,j)=>b.setAttribute('aria-pressed',String((j===options.length?'skip':j)===next)))
 refreshForm(d)
}
function refreshForm(d){
 const s=scaleScore(d.id,d.values),n=d.values.length
 if(d.id==='phq9'){
  const help=$('scaleHelp')
  if(d.values[8]>0){if(!help.innerHTML)help.innerHTML=supportText()}
  else help.innerHTML=''
 }
 $('saveFormButton').disabled=!scored(d.id,s)
 if(d.id==='bdsx'&&s.domains){
  $('formProgress').innerHTML=domainGrid(s.domains)
  return
 }
 const remaining=n-s.count-s.skipped
 $('formProgress').textContent=scored(d.id,s)?scoreLine({...d,...s}):
  s.skipped>5?L('除外が6問以上のため集計できません。中断できます。','More than five omissions. No score available. You can pause.'):
  L('残り'+remaining+'問 · 未回答のまま中断できます。',remaining+' remaining · You can pause at any time.')
}
function invalidateReportScale(entry){
 if(entry&&entry.start>=shift(reportEnd,1-reportDays)&&entry.end<=reportEnd)reportScaleIds.delete(entry.id)
}
function recordRevision(d,s,completedAt){
 const revisions=formHistory.get(d.key)||[]
 revisions.push(Object.freeze({...d,...s,values:Object.freeze([...d.values]),completedAt,revision:revisions.length+1}))
 formHistory.set(d.key,revisions)
 // Edits outside the report window do not affect its selection.
 invalidateReportScale(revisions.at(-2));invalidateReportScale(d)
}
function saveForm(id){
 const d=formDrafts.get(id)
 if(!d||d.lang!==lang||formConflict(id,d.end))return
 const s=scaleScore(id,d.values)
 if(!scored(id,s))return
 const firstSave=!d.demo&&!formHistory.has(d.key)
 recordRevision(d,s,new Date().toISOString())
 if(firstSave&&d.end===today)advanceScalePlan(id,d.end)
 historyScale=id
 formDrafts.delete(id)
 $('print').innerHTML='';closeSheet()
 if(id==='bdsx'){toast(L('BDSx の4領域を保存しました','Saved all four BDSx domains'));return}
 toast(scales[id].name+' · '+scoreLine({...d,...s})+L(' を保存しました',' saved'))
}
// Each selected scale contributes the latest summaries for fully contained periods.
function reportScoreLines(d){
 return d.id==='bdsx'?domainPairs(d.domains).map(pair=>pair.join(' ')).join('\n'):scoreLine(d)
}
function eligibleForms(ds){
 return recentForms().filter(d=>d.start>=ds[0]&&d.end<=ds.at(-1))
 .map(d=>({id:d.id,key:d.key,label:(d.demo?L('サンプル · ','Sample · '):'')+scales[d.id].name+(scales[d.id].edition?' · ':' · DC/TMD · ')+scaleEdition(d)+' / R'+d.rule,
  detail:formPeriod(d)+(d.id==='bdsx'?'\n':' · ')+reportScoreLines(d)}))
}
function reportScaleCounts(){
 const counts=new Map()
 for(const {id} of eligibleForms(days(reportEnd,reportDays)))counts.set(id,(counts.get(id)||0)+1)
 return counts
}
function appendixOptions(counts=reportScaleCounts()){
 if(!counts.size)return ''
 const choices=Object.keys(scaleDisplay).filter(id=>counts.has(id)).map(id=>{
  const count=counts.get(id)
  const checked=reportScaleIds.has(id)
  return `<label class="check diaryPick scaleRow">
  <input type="checkbox" id="report-scale-${id}" onchange="setScaleSelection('${id}',this.checked)" ${checked?'checked':''}>
  <span>${E(scaleTitle(id))}</span><small>${count+L('件',count===1?' result':' results')}</small></label>`
 }).join('')
 return `<section id="reportScales" aria-labelledby="reportScalesTitle">
 <h2 id="reportScalesTitle" class="flex">${I('chart',21)}${L('評価尺度','Assessment scales')}</h2>
 <div class="diaryPicks">${choices}</div></section>`
}
function setScaleSelection(id,checked){
 if(checked&&eligibleForms(days(reportEnd,reportDays)).some(d=>d.id===id))reportScaleIds.add(id)
 else reportScaleIds.delete(id)
 reportPreview()
}
function reportScaleSeries(selected){
 // Read only the latest approved records. Keep item responses, draft fields and keys out of the snapshot.
 const summaries=new Map(selected.map(x=>[x.key,x]))
 const records=selected.map(x=>formHistory.get(x.key).at(-1))
 return Object.keys(scaleDisplay).flatMap(id=>scaleSeries(records.filter(d=>d.id===id)).map(rows=>{
  const first=rows[0],label=summaries.get(first.key).label
  const dates=rows.map(d=>({id,end:d.end,clock:d.clock,estimated:!!d.estimated}))
  const details=rows.map(d=>summaries.get(d.key).detail)
  return {id,title:scales[id].name+'　'+scaleTitle(id),label,dates,plots:scorePlots(rows),details}
 }))
}
function scoreAxisTicks(n){
 return n===1?[0]:n<4?[0,n-1]:[0,Math.floor((n-1)/2),n-1]
}
function scoreAxisDate(d){return d.end.slice(5).replace('-','/')}
function reportChartCaption(t){
 const n=t.dates.length,last=t.dates.at(-1)
 const latest=last.end+(last.clock?' '+last.clock.slice(0,5):'')
 return n===1?latest:L(n+'件・回答順　直近 '+latest,n+' selected · In response order · Latest '+latest)
}
function appendixHtml(r){
 return r.scaleTrends.map(t=>{
  const n=t.dates.length
  const plots=t.plots.map((p,i)=>plotStrip(p,t.dates,n-1,i,null,i===t.plots.length-1)).join('')
  return `<section class="reportGroup reportTrend">
  <div class="trendFigure">
  <h3>${E(t.title)}</h3><small class="trendEdition">${E(t.label)}</small>
  <div class="trendCaption">${I('trend',18)}<b>${n>1?L('得点の推移','Score trend'):L('得点','Score')}</b><span>${E(reportChartCaption(t))}</span></div>
  <div class="scorePlots">${plots}</div>
  ${t.dates.some(d=>d.estimated)?'<small>* '+L('按分値','Prorated')+'</small>':''}
  </div>
  <div class="trendResults${t.id==='bdsx'?' momentResults':''}">${t.details.map(detail=>`<p class="reportScores">${E(detail)}</p>`).join('')}</div>
  </section>`
 }).join('')
}
// Score history. Each series belongs to one scale, edition, language and data origin.
function scaleSeries(rows){
 // Use the existing latest-only ordering, reversed once per series.
 const groups=new Map()
 for(const r of rows){
  const key=JSON.stringify([!!r.demo,r.lang,r.sourceVersion,r.translationVersion,r.rule])
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(r)
 }
 return [...groups.values()].map(g=>g.reverse()).sort((a,b)=>Number(!!a[0].demo)-Number(!!b[0].demo))
}
function scorePlots(rows){
 const r=rows[0],f=scales[r.id]
 if(r.id==='bdsx')return f.domains.map((g,i)=>({
  name:g[lang],max:2*g.items.length,values:rows.map(row=>row.domains[i])
 }))
 return [{name:L('合計得点','Total score'),max:f[r.lang].items.length*(f[r.lang].choices.length-1),values:rows.map(row=>row.score)}]
}
function plotNumber(row,value){
 return row.estimated?value.toFixed(1)+'*':String(value)
}
function plotStrip(plot,rows,index,part,group,last){
 const {name,max,values}=plot,n=values.length,bds=rows[0].id==='bdsx'
 const h=bds?52:110,top=9,bottom=h+top
 const step=n===1?0:246/(n-1),x=i=>n===1?154:31+i*step
 const y=v=>bottom-h*v/max
 const points=values.map((v,i)=>`${x(i)},${y(v)}`).join(' ')
 const path=n>1?`<polygon points="${x(0)},${bottom} ${points} ${x(n-1)},${bottom}" fill="currentColor" opacity=".075"/>
 <polyline points="${points}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>`:''
 const ticks=scoreAxisTicks(n)
 const labels=last?ticks.map(i=>{
  const row=rows[i],anchor=n===1?'middle':i===0?'start':i===n-1?'end':'middle'
  const dateLabel=scoreAxisDate(row)
  return `<text x="${x(i)}" y="${bottom+21}" text-anchor="${anchor}">${dateLabel}${bds?`<tspan x="${x(i)}" dy="15">${row.clock.slice(0,5)}</tspan>`:''}</text>`
 }).join(''):''
 const markers=values.map((v,i)=>{
  const selected=i===index
  const tip=group===null?'<title>'+E(rows[i].end+' '+(rows[i].clock||'')+' · '+plotNumber(rows[i],v)+' / '+max)+'</title>':''
  return `<circle cx="${x(i)}" cy="${y(v)}" r="${selected?5:Math.min(3.5,step*.23)}" fill="${selected?'currentColor':'white'}" stroke="${selected?'white':'currentColor'}" stroke-width="2">${tip}</circle>`
 }).join('')
 const targets=group===null?'':values.map((v,i)=>{
  const l=i===0?20:x(i)-step/2,r=i===n-1?290:x(i)+step/2
  return `<rect x="${l}" width="${r-l}" height="${bottom+9}" fill="transparent" onclick="pickHistoryPoint('${group}',${i})"><title>${rows[i].end} ${rows[i].clock||''} · ${plotNumber(rows[i],v)} / ${max}</title></rect>`
 }).join('')
 const alt=rows.map((r,i)=>r.end+(bds?' '+r.clock:'')+' '+plotNumber(r,values[i])).join(', ')
 return `<div class="scoreStrip strip${part}">
 <div class="stripLabel"><span>${E(name)}</span><strong>${plotNumber(rows[index],values[index])}<small> / ${max}</small></strong></div>
 <svg viewBox="0 0 290 ${bottom+(last?(bds?41:27):10)}" role="img" aria-label="${E(name+' · '+alt)}">
 <path d="M26 ${top}H283 M26 ${bottom}H283" stroke="#dce6e4"/>
 <path d="M26 ${top+h/2}H283" stroke="#dce6e4" stroke-dasharray="3 4"/>
 <text x="18" y="${top+4}" text-anchor="end">${max}</text><text x="18" y="${bottom+4}" text-anchor="end">0</text>
 ${path}<path d="M${x(index)} ${top}V${bottom}" stroke="currentColor" opacity=".4" stroke-dasharray="3 2"/>
 ${markers}${labels}${targets}</svg></div>`
}
function historyPlot(rows,group,index=rows.length-1){
 const current=rows[index],plots=scorePlots(rows),last=rows.length-1
 const cursor=current.end+(current.clock?' '+current.clock:'')
 const control=(delta,icon,label)=>btn(I(icon,18),`pickHistoryPoint('${group}',${index+delta},'${icon}')`,'plotStep',`id="${group}-${icon}" aria-label="${label}" ${index+delta<0||index+delta>last?'disabled':''}`)
 return `<div class="plotCursor">${last?control(-1,'back',L('前の回答','Previous response')):''}
 <time datetime="${current.end}" aria-live="polite">${cursor}</time>
 ${last?control(1,'next',L('次の回答','Next response')):''}</div>
 ${plots.map((p,i)=>plotStrip(p,rows,index,i,group,i===plots.length-1)).join('')}
 ${rows.some(r=>r.estimated)?'<small>* '+L('按分値','Prorated')+'</small>':''}`
}
function pickHistoryPoint(group,index,focus){
 const [id,k]=group.split('-')
 const rows=scaleSeries(recentForms().filter(r=>r.id===id))[+k]
 if(!rows?.[index])return
 $(group).innerHTML=historyPlot(rows,group,index)
 if(focus){
  const button=$(group+'-'+focus)
  const alternate=focus==='back'?'next':'back'
  const nextButton=button.disabled?$(group+'-'+alternate):button
  nextButton.focus({preventScroll:true})
 }
}
function historyGroup(rows,k){
 const r=rows[0],group=r.id+'-'+k
 return `<section class="historyGroup">
 <div class="historyMeta">${r.demo?`<span>${L('サンプル','Sample')}</span>`:''}<small>${E(scaleEdition(r))}</small></div>
 <div class="scorePlots" id="${group}">${historyPlot(rows,group)}</div>
 <details class="seriesList"><summary>${L('回答一覧','Responses')} (${rows.length})${I('down',17)}</summary>
 ${[...rows].reverse().map(formRecord).join('')}</details></section>`
}
function scaleHistory(records){
 const groups=Object.keys(scaleDisplay).map(id=>[id,records.filter(r=>r.id===id)]).filter(([,rows])=>rows.length)
 if(!groups.some(([id])=>id===historyScale))historyScale=records[0].id
 return `<div class="historyScales" role="group" aria-label="${L('評価尺度','Scales')}">
 ${groups.map(([id,rows])=>{
  const label=E(scaleTitle(id))
  const count=rows.length+L('件',rows.length===1?' response':' responses')
  return btn(`<span class="scaleLabel">${label}</span><span class="scaleCount">${rows.length}</span>`,
   `showHistoryScale('${id}')`,'scaleChoice',
   `id="choose-${id}" aria-label="${label} · ${count}" aria-pressed="${historyScale===id}" aria-controls="history-${id}"`)
 }).join('')}</div>
 ${groups.map(([id,rows])=>`<section class="scoreHistory" id="history-${id}" aria-labelledby="choose-${id}" ${historyScale===id?'':'hidden'}>
 <h3>${scales[id].name} <span>${scaleTitle(id)}</span></h3>
 ${scaleGuide(id,'history')}
 <div class="plotHeading">${L('得点の推移','Score trend')}<small>${L('回答順','In response order')}</small></div>
 ${scaleSeries(rows).map(historyGroup).join('')}</section>`).join('')}`
}
function showHistoryScale(id){
 const prev=historyScale
 if(id===prev)return
 $('history-'+prev).hidden=true
 $('choose-'+prev).setAttribute('aria-pressed','false')
 historyScale=id
 $('history-'+id).hidden=false
 $('choose-'+id).setAttribute('aria-pressed','true')
}
