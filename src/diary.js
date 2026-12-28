// Search terms describe the prompts. Answers are never searched.
const diaryTerms={
 MO15:'気分 ± プラスマイナス 気分の波 気分の上下 mood mood rating bipolar mood',MO01:'気分の落ち込み 抑うつ ゆううつ 憂うつ',MO02:'気分の高まり 高揚感',MO03:'いらいら いら立ち 苛立ち',
 AX02:'そわそわ',AX04:'焦燥感',EN01:'元気 エネルギー',EN02:'疲労感',EN03:'やる気',
 CO01:'頭の回転',CO04:'考えが止まらない',CO05:'反すう 反芻 同じ考え',CO09:'物忘れ',
 SL01:'睡眠時間 手入力 実睡眠 自動計算 automatic sleep',SL21:'就寝時刻 起床時刻 就床 離床 寝た時間 起きた時間 bedtime wake time',
 SL03:'起床時刻 離床 起きた時間',SL04:'就寝時刻 寝る時間',SL05:'入眠時刻 寝つき',SL06:'寝付き 入眠潜時',
 SL07:'中途覚醒の回数 中途覚醒 夜中 回数 夜間覚醒 night awakenings',
 SL22:'睡眠の質 眠りの質 寝心地 sleep quality',EX12:'運動の有無 運動した 運動したか exercise',
 PH14:'排便の有無 お通じ 便通 bowel movement stool',SL08:'中途覚醒 夜中 合計',SL09:'最終覚醒 起床',SL10:'早朝覚醒 早起き',
 SL12:'熟睡感 休養感',SL19:'仮眠',SL20:'眠たい',RY07:'朝日 日光',EX05:'ウォーキング',
 SP01:'会話量 口数',SP02:'早口',SO03:'寂しい さびしい',WK03:'残業',DL02:'お風呂 入浴',
 IM02:'即決',FI01:'衝動買い',FI02:'支出 金額',DG01:'スマホ スクリーンタイム',FD06:'コーヒー 紅茶',
 FD07:'コーヒー 紅茶',FD08:'飲酒 アルコール',FD09:'飲酒 アルコール',FD10:'喫煙 タバコ',
 PH01:'身体の重さ',PH10:'生理',PH11:'生理',CP01:'対処法',QL01:'楽しみ',MD01:'内服 飲み薬',
 MD02:'飲み忘れ',MD03:'とんぷく 頓服',MD04:'とんぷく 頓服',MD11:'受診 メモ',PS01:'いつもと違う サイン'
}
function primaryCategory(q){return q.primary_category||q.id.slice(0,2)}
function relatedLabels(q){return (q.related_categories||[]).map(code=>categoryLabels[code])}
function inCategory(q,code){return primaryCategory(q)===code||!!q.related_categories?.includes(code)}
function diaryMatch(q,query){
 const norm=x=>x.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))
 const aliases=(q.merged_from||[]).flatMap(id=>[id,diaryTerms[id],...Object.values(get(id).question),...trendNames[id]])
 const text=norm([...aliases,q.id,name(q.id),...Object.values(q.question),...Object.values(q.category),...relatedLabels(q).flatMap(Object.values),...Object.values(q.answer),...Object.values(q.absence||{}),
  ...q.options.flatMap(o=>[o.ja,o.en]),...(trendNames[q.id]||[]),diaryTerms[q.id]].join(' '))
 return norm(query).trim().split(/\s+/).every(word=>text.includes(word))
}
function inputLabel(q){
 const spec=inputSpec(q)
 if(q.id==='SL14')return L('選択式','Single choice')
 if(q.id==='SL01')return L('自動計算・手入力','From times or hours')
 if(spec.kind==='sleep_interval')return L('時刻を2つ入力','Two times')
 if(spec.kind==='multiple')return L('複数選択可','Select all that apply')
 if(spec.kind==='number'&&spec.unit.code!=='custom')return L('数値（'+unit(q)+'）','Number ('+unit(q)+')')
 return txt(q.answer)
}
function diaryContext(q){
 const tips=[]
 if(date!==today&&!custom[q.id]&&q.timing.ja!=='週1回'){
  if(q.question.ja.startsWith('昨夜'))tips.push(L(fmt(date)+'に起きる前の夜について答えてください。','“Last night” refers to the sleep ending on '+fmt(date)+'.'))
  else if(q.question.ja.startsWith('今朝'))tips.push(L('「今朝」は'+fmt(date)+'の朝です。','“This morning” refers to the morning of '+fmt(date)+'.'))
  else if(q.question.ja.startsWith('今日'))tips.push(L(fmt(date)+'の一日を振り返ってください。','Answer for '+fmt(date)+'.'))
 }
 if(q.timing.ja==='週1回'&&q.id!=='MD09'&&!custom[q.id])tips.push(fmt(shift(date,-6))+' – '+fmt(date))
 if(q.id==='MO15')tips.push(L('− は落ち込み、＋ は高ぶり、0 はいつもどおりです。','− means lower, + means higher and 0 means your usual mood.'))
 if(q.hint)tips.push(txt(q.hint))
 return tips.length?'<small class="diaryContext">'+tips.join('<br>')+'</small>':''
}
function diaryChoices(q){
 const ordinal=inputSpec(q).kind==='ordinal'
 if(ordinal&&custom[q.id])return '<div class="scale">'+q.options.map(o=>btn(o.code,"choose('"+q.id+"','"+o.code+"')",'','data-opt="'+o.code+'"')).join('')+'</div>'
 return '<div class="diaryChoices'+(q.id==='CP02'?' copingChoices':'')+'">'+q.options.map(o=>{
  const wording=q.id==='SL14'&&standalone(q,date)?
   (o.code==='yes'?L('短かったが、十分眠れた','Less sleep, but enough'):L('短く、十分には眠れなかった','Less sleep, and not enough')):txt(o)
  const label=(ordinal?'<b class="choiceNumber">'+E(q.id==='MO15'?signedMood(o.code):o.code)+'</b>':'')+'<span>'+wording+'</span>'
  return btn(label+'<span class="spacer"></span><span class="tick"></span>',"choose('"+q.id+"','"+o.code+"')",'option','data-opt="'+o.code+'"')
 }).join('')+'</div>'
}
function optionalDetail(q,v){
 if(!q.detail)return ''
 const text=E(v==='yes'?last(q.id,date)?.detail:'')
 const time=q.detail==='time'
 const label=time?L('使用時刻（1回分・任意）','Time of one dose (optional)'):L('お酒の種類と量（任意）','Type and amount (optional)')
 const input=time?'<input type="time" step="60" id="extraValue" value="'+text+'">':'<textarea id="extraValue" maxlength="1000">'+text+'</textarea>'
 return '<div id="extraField" '+(v==='yes'?'':'hidden')+'><label for="extraValue">'+label+'</label>'+input+'</div>'
}
function absenceSummary(q,n){
 const label={
  SL14:['睡眠の短縮なし','Not shorter'],FD07:['カフェイン飲料なし','No caffeine'],
  CP03:['対処なし','No method tried'],PS02:['変化の自覚なし','No change noticed']
 }[q.id]
 return L(...label)+' · '+n+L('日',n===1?' day':' days')
}
let absenceSelected=false
function setAbsence(id,on){
 const q=get(id)
 if(!q.absence||!standalone(q,date))return
 dirty=true;absenceSelected=on
 const button=$('absenceChoice')
 button.setAttribute('aria-pressed',String(on))
 if(q.options.length){selection=[];paint(q)}
 else $('val').disabled=on
 $('err').textContent=''
 updateSaveLabel(id)
}
function diaryField(q){
 const v=ans(q.id,date)
 if(q.id==='SL01')return sleepEntry(q,v)
 const control=field(q,v)
 if(q.absence&&standalone(q,date)){
  const absent=btn(txt(q.absence),"setAbsence('"+q.id+"',!absenceSelected)",'outline full','id="absenceChoice" aria-pressed="'+absenceSelected+'"')
  return control+absent
 }
 if(q.id==='FI02'&&standalone(q,date))return control+btn(L('買わなかった（0円）','No purchases (0 JPY)'),"useZero('FI02')",'outline full')
 if(!['AX07','FI03'].includes(q.id))return control
 const zero=q.id==='AX07'?L('なかった（0回）','None (0)'):L('買わなかった（0点）','No purchases (0)')
 return btn(zero,"useZero('"+q.id+"')",'outline full')+control
}
function useZero(id){
 $('val').value='0';dirty=true;$('err').textContent=''
 updateSaveLabel(id)
}
