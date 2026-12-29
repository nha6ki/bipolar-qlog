// Manual observations only. Keep the two languages separate from answers.
// A demo reset lets the tester start another scenario without losing the checklist.
const checkCases=[
 ['M1','質問別の回答率','Response rates',
  '初期データで「振り返り」→「質問別の回答率」→ 7日。睡眠は「回答 7日 / 7日」、気分の落ち込みは「回答 6日 / 7日」。落ち込みを開いて今日が未回答であることを確認する。',
  'With sample data, open Review → Response rates → 7 days. Expect 7 of 7 for sleep and 6 of 7 for low mood. Open Low mood and check that today is unanswered.'],
 ['M2','戻る操作と片手入力','Back and one-handed input',
  '初期状態の「今日」で「気分の落ち込み」の行を押して3を選び、端末の戻る操作。「入力に戻る」で3が残り、保存して次へ進むと気分の高ぶりが開く。',
  'From Today with sample data, tap Low mood and select 3. Use device Back, then Keep editing. The 3 stays selected. Save & next opens Elevated mood.'],
 ['M3','キーボードと再開','Keyboard and resume',
  '睡眠を6.25に訂正。キーボードを閉じて保存し、別アプリと往復する。同じページが保たれた場合は6.25が残る。再読み込みが起きたら結果と一緒に報告する。',
  'Change sleep to 6.25, hide the keyboard and save. Switch apps and return. If the page stayed open, 6.25 remains. Note any reload when reporting.'],
 ['M4','質問の追加と取消','Add and cancel prompts',
  '「質問」→「目的別のおすすめ」→「睡眠と日中の調子」で、未使用の質問を1つ選び、追加せずに閉じる。元の質問が残ることを確認。もう一度開いて同じ質問を追加し、元の質問が休止されずに残ることを確認する。',
  'In Questions → Suggested sets → Sleep and daytime energy, select an unused prompt and close without adding. Verify the original prompts remain. Reopen and add it. Verify all previous prompts are still active.'],
 ['M5','単独での追加と条件分岐','Independent selection and optional branching',
  'SL14だけを追加して単独で表示されることを確認。回答前にSL13も追加し、「はい」と答えてSL14を記録。SL13を「いいえ」に訂正して確認後、再度「はい」にするとSL14は未回答。',
  'Add SL14 alone and verify it appears. Before answering, add SL13, answer Yes, then log SL14. Change SL13 to No and confirm. Change it back to Yes and verify SL14 needs a new answer.'],
 ['M6','長文と出力の確認','Long text and confirmation',
  '「質問」→「質問を探す」でMD11を追加。文字を拡大し、架空の長文を改行して入力する。変換で保存されず、保存ボタンまで移動できる。詳細版でMD11を選び、保存時の確認を断ると、保存されない。',
  'Add MD11 under Questions → Browse. Enlarge text and type several lines of fictional text. Check that composing text does not save it and Save is reachable. Select MD11 in a detailed report and decline at export. No file is saved.'],
 ['M7','PDF・印刷','PDF and print',
  '「端末での動作確認」で56日分の初期状態に戻し、7日で睡眠・外出・気分の落ち込みだけを選択。3項目20件。相談メモに「見本」と入力して掲載を選ぶ。要約版・詳細版のPDFと印刷にメモがあることを確認する。文字と改ページも確認する。',
  'Restore the 56-day sample in Device checks. For 7 days select only Sleep duration, Going out and Low mood. Expect 3 prompts, 20 entries. Include a note “Example”. Verify the note in both summary and detailed PDFs and in print. Check characters and page breaks.'],
 ['M8','空の履歴と欠測','Empty history and missing values',
  '「端末での動作確認」で「架空の記録を消して試す」。睡眠に0を保存。「振り返り」で使用中の3問が並び、睡眠時間に0の点だけがあり、7日の「質問別の回答率」で睡眠は「回答 1日 / 7日」と表示される。',
  'In Device checks choose Start with no entries. Save 0 for sleep. Review shows all three prompts. Sleep duration has a single point at zero. In Response rates, sleep shows Answered 1 of 7 days.'],
 ['M9','日付をまたぐ保存','Save across midnight',
  '日付変更前に最後の未回答の質問を開き、翌日に「保存」。前日の欄だけに回答が残る。端末の時計は変更しない。',
  'Open the last unanswered prompt before midnight. Select Save after midnight. The entry belongs to the previous day only. Leave the device clock unchanged.'],
 ['M10','評価尺度の回答を中断','Pause a questionnaire',
  '質問 → 評価尺度で架空の人物としてPHQ-4を試す。1問答えて閉じ、再開して残りを選ぶ。補足で合計が変わらないことを確認し、保存前に下書きを破棄する。',
  'Questions → Assessment scales. Try PHQ-4 with fictional answers. Answer one item, close, resume, then complete it. The optional item must not change the total. Close and discard the draft.'],
 ['M11','相談先の表示と出力','Support and output',
  '「抑うつと不安」のPHQ-9で架空の回答を試す。第9問だけ左から2番目を選んで案内を確認。他を0点にして合計1点を保存。レポート14日で選択した場合だけ印刷・PDFに概要が出ることを確認する。',
  'Try PHQ-9 under Depression and anxiety with fictional data. Pick the second option on item 9 first. Check support appears. Choose zeros elsewhere and save 1 point. Confirm that only the selected summary appears in print and PDF for 14 days.'],
 ['M12','選ばずに記録','Start without setup',
  '空の記録で試す。「睡眠時間」の行を押し、睡眠時間、落ち込み、高ぶりの順で3問に回答。終了後は質問選びを促されない。「質問」で目的を1つ選び、変更せずに戻って3問と記録が残ることを確認する。',
  'Start with no entries. Tap Sleep duration and answer it, then answer Low mood and Elevated mood. Expect no prompt to choose again. In Questions, preview one goal and cancel. All three prompts and entries should remain.']
]
const observations={ja:{},en:{}}
function checkText(){
 return ['Bipolar Q-Log '+webVersion,...['ja','en'].map(k=>
  k.toUpperCase()+' '+checkCases.map(([id])=>id+'='+(observations[k][id]||'—')).join(' ')),...['ja','en'].map(trialText).filter(Boolean)].join('\n')
}
function refreshChecks(){
 const states=Object.values(observations[lang])
 const ok=states.filter(x=>x==='OK').length,bad=states.filter(x=>x==='NG').length
 $('checkProgress').textContent=L('問題なし '+ok+'件 ／ 問題あり '+bad+'件 ／ 未確認 '+(checkCases.length-ok-bad)+'件',
  ok+' passed · '+bad+' issues · '+(checkCases.length-ok-bad)+' untested')
 $('checkResult').value=checkText()
}
function markCheck(id,value){
 observations[lang][id]=value
 refreshChecks()
}
function openChecks(){
 const list=[checkCases.at(-1),...checkCases.slice(0,-1)].map(([id,ja,en,stepsJa,stepsEn])=>{
  const state=observations[lang][id]||''
  const title=id+'　'+L(ja,en)
  return '<section class="case"><label><b>'+title+'</b><select aria-label="'+title+'" onchange="markCheck(\''+id+'\',this.value)">'+
   opt('',L('未確認','Untested'),state)+opt('OK',L('問題なし','Passed'),state)+opt('NG',L('問題あり','Issue'),state)+'</select></label>'+
   '<p>'+L(stepsJa,stepsEn)+'</p></section>'
 }).join('')
 modal(L('端末での動作確認','Device checks'),`<div id="deviceChecks" class="stack">
  <div class="info">${webVersion} · ${L('日本語','English')}<b id="checkProgress" role="status"></b></div>
  <p class="sub">${L('架空データだけで試します。閉じて操作し、ここに戻って結果を選んでください。M1・M2・M7の前は56日分に戻してください。チェック結果は日英別に保持し、デモを初期化しても残ります。再読み込みで消えます。','Use fictional data only. Close this panel, try a task, then return here to mark it. Restore the 56-day sample in Device checks before M1, M2 and M7. Results are separate per language, survive demo resets and clear on reload.')}</p>
  ${btn(L('架空の記録を消して試す','Start with no entries'),'restart(true)','outline')}
  ${btn(L('56日分の初期状態に戻す','Reset to 56 days of sample data'),'restart(false)','outline')}
  ${running?btn(L('M12 · 手順と結果','M12 · Steps & results'),'openTrial()','primary'):`<div class="stack trialStart">
  <b>${L('M12 · 初めての記録','M12 · First check-in')}</b>
  <small>${L('開始から最初の保存と3問回答までの時間を測ります。空の記録から始めます。','Start empty and time your first save and all three answers.')}</small>
  ${btn(L('M12を始める','Start M12'),'startTrial(true)','primary')}</div>`}
  ${list}
  <label>${L('確認結果（日英）','Results in both languages')}<textarea id="checkResult" rows="5" readonly></textarea></label>
  <small>${L('記号の「—」は未確認です。日誌の回答やメモは含みません。機種・OS・ブラウザーの版と気づいた点は別途添えてください。','A dash means untested. No entries or notes are included. Add the device, OS, browser version and comments separately.')}</small>
  ${btn(L('結果のテキストを選択','Select results for copying'),"selectCheckText()",'secondary')}
  <details><summary>${L('開発用の質問仕様','Question specification for development')}</summary><p class="sub">${L('組み込み263問のID・型・単位・選択肢・条件を収録。回答と自作質問は含みません。','IDs, types, units, choices and conditions for 263 built-ins. No answers or custom prompts.')}</p>${btn('JSON · '+contractVersion,'downloadContract()','outline')}</details>
  ${btn(L('閉じて試す','Close and test'),'closeSheet()','primary')}</div>`)
 refreshChecks()
}
function selectCheckText(){
 const box=$('checkResult')
 box.focus();box.select();box.setSelectionRange(0,box.value.length)
}

// M12 is opt-in. Never record answer values, free text or a device identifier.
const runs={ja:null,en:null}
let running=null,invited=false,checkMode=false
function bootTrial(search){
 checkMode=false
 if(!search)return
 const q=new URLSearchParams(search)
 checkMode=q.get('check')==='all'
 if(checkMode){if(q.get('lang')==='en')lang='en';return}
 if(q.get('check')!=='M12')return
 if(q.get('lang')==='en')lang='en'
 invited=true
}
function trialIntro(){
 return `<section class="card stack trialIntro">
 <span class="pill">M12 · ${L('Android 動作確認','Android check')}</span>
 <h1>${L('初めての記録を試す','Try your first check-in')}</h1>
 <p>${L('架空の内容で今日の3問に答えます。終わったら「手順と結果」を開いてください。','Answer today’s three prompts with made-up data. Then open “Steps & results”.')}</p>
 <div class="info">${L('最初の保存までと、3問すべてに答えるまでの時間を測ります。結果はこのページ内だけに残り、再読み込みで消えます。','We time your first save and all three answers from the start. Results stay on this page and clear on reload.')}</div>
 ${btn(L('動作確認を始める','Start device check')+I('arrow',17),'startTrial()','primary')}
 ${btn(L('通常の体験版を開く','Open regular demo'),'leaveIntro()','outline')}</section>`
}
function leaveIntro(){invited=false;render()}
function startTrial(fromPanel=false){
 if(fromPanel&&!confirm(L('このページの入力と設定を消し、空の記録で計測を始めます。今回の言語のM12結果は上書きされます。','Clear this demo’s entries and settings and start timing? This replaces M12 results for this language.')))return
 invited=false;reset();startEmpty()
 delete observations[lang].M12
 running=lang
 runs[lang]={day:today,start:performance.now(),first:null,all:null,effort:'',setup:''}
 go(0)
}
function stopTrial(){
 running=null
}
function trialSaved(id,state){
 if(!running||state!=='answered'||!starterIds.includes(id))return
 const r=runs[running]
 if(r.day!==date||lang!==running||r.all!==null)return
 const elapsed=Math.max(0,Math.round((performance.now()-r.start)/1000))
 r.first??=elapsed
 if(starterIds.every(k=>ans(k,r.day)!=null))r.all=elapsed
}
function trialBar(){
 if(!running&&checkMode)return '<aside class="trialBar">'+btn(L('端末での動作確認','Device checks'),'openChecks()','link')+'</aside>'
 if(!running)return ''
 return `<aside class="trialBar"><b>M12 · ${runs[running].all===null?L('計測中','Timing'):L('計測終了','Timed')}</b>${btn(L('手順と結果','Steps & results')+I('next',15),'openTrial()','link')}</aside>`
}
function trialTime(r){
 const fmt=n=>n===null?'—':n+L(' 秒',' s')
 return [L('最初の保存','First save'),L('3問の回答','All three')].map((name,i)=>`<span>${name}<b>${fmt(i?r.all:r.first)}</b></span>`).join('')
}
function trialText(k){
 const r=runs[k]
 if(!r)return ''
 const time=n=>n===null?'—':n+'s'
 return `${k.toUpperCase()} M12 first=${time(r.first)} all3=${time(r.all)} confused=${r.setup||'—'} effort=${r.effort||'—'}`
}
function trialResult(){
 return 'Bipolar Q-Log '+webVersion+'\n'+trialText(lang).replace('M12 ','M12='+(observations[lang].M12||'—')+' ')
}
function trialSelect(field,label,options){
 const value=field==='status'?observations[lang].M12:runs[lang][field]
 return `<label>${label}<select onchange="trialChoice('${field}',this.value)">${options.map(([k,ja,en])=>opt(k,L(ja,en),value||'')).join('')}</select></label>`
}
function trialChoice(field,value){
 if(field==='status')observations[lang].M12=value
 else if(['effort','setup'].includes(field))runs[lang][field]=value
 $('checkResult').value=trialResult()
}
function openTrial(){
 const r=runs[lang]
 const later=r.all!==null
 modal(L('M12 · 手順と結果','M12 · Steps & results'),`<div class="stack" id="deviceChecks">
 <div class="info"><div class="trialTimes">${trialTime(r)}</div>${L('中断時間も含む目安です。','Elapsed time includes breaks.')}</div>
 <p>${later?L('「質問」の「目的別のおすすめ」で目的を1つ選びます。質問を追加せずに閉じ、元の3問と記録が残るか確認してください。','Under Questions, choose a goal in Suggested sets and close it without applying. Check that your three prompts and entries remain.'):L('「今日」の3問に架空の内容で答えたら、ここに戻ります。スキップした質問は未計測です。途中で困った場合も報告できます。','Answer all three prompts in Today with made-up data, then return here. Skipped prompts do not count. You can flag an issue at any time.')}</p>
 ${btn(L('画面に戻る','Back to demo'),'closeSheet()','secondary')}
 ${trialSelect('status',L('記録と質問追加の取消','Logging and cancellation'),[['','未確認','Untested'],['OK','問題なし','Passed'],['NG','問題あり','Issue']])}
 ${trialSelect('setup',L('最初の保存までに質問選びで迷いましたか？','Was choosing prompts confusing before your first save?'),[['','未回答','No response'],['no','迷わなかった','No'],['yes','迷った','Yes']])}
 ${trialSelect('effort',L('3問を記録する負担は？','How did logging three answers feel?'),[['','未回答','No response'],['light','軽い','Light'],['medium','ふつう','Moderate'],['heavy','重い','Heavy']])}
 <label>${L('共有用の結果','Results to share')}<textarea id="checkResult" rows="4" readonly>${E(trialResult())}</textarea></label>
 <small>${L('日誌の回答やメモは含みません。再読み込みの前にコピーしてください。','No diary answers or notes. Copy before reloading.')}</small>
 ${btn(L('結果のテキストを選択','Select results for copying'),'selectCheckText()','primary')}
 ${btn(L('すべての確認項目','All device checks'),'openChecks()','outline')}
 ${btn(L('M12を終了して記録に戻る','End M12 and return to Today'),'stopTrial();go(0)','link')}</div>`)
}

function questionContract(){
 return {
  version:contractVersion,source:'S03-B + Web revisions and SL21',key:['entry_date','question_id'],
  selection:'latest_revision',entry_date:'local YYYY-MM-DD',
  states:['answered','na','unknown','skip','void'],missing:'no_entry',
  value_types:{sleep_interval:'{bed:string,wake:string,minutes:integer}',binary:'string',ordinal:'string',single:'string',multiple:'string[]',number:'number',local_datetime:'string',text:'string'},
  enrollment:'Independent per question. Apply conditions only on dates with both prompts scheduled. A skipped prerequisite allows standalone entry.',
  absence:'Standalone explicit response: state=answered, v=null, absence=prompt.absence.code. Count as answered, never as a time, score or zero.',
  export_check:'Confirm once per export for answered confirm_export prompts. Also check written answers and optional text included in detailed reports.',
  categories:categoryLabels,
  merged:Object.fromEntries(legacyBank.map(q=>[q.id,q.merged_into])),
  prompts:bank.map(q=>({...q,version:contractVersion,input:inputSpec(q)}))
 }
}
function downloadContract(){
 const data=JSON.stringify(questionContract(),null,2)
 deliver(new Blob([data],{type:'application/json'}),'json','BipolarQLog-'+contractVersion+'-questions.json')
}
