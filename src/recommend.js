// Ordered groups are authored independently of prompt IDs and answers.
const topicData=@TOPICS@
const goals=topicData.map(t=>[...t.title,t.groups.flatMap(g=>g[2].split(' '))])
let prefs,picker=null
function resetAdvice(){
 picker=null
 quickPicks.clear()
 prefs={goals:new Set(),enabled:true}
}
function goalPool(chosen=prefs.goals){
 return [...new Set([...chosen].flatMap(i=>goals[i][2]))]
}
function goalQueue(chosen=prefs.goals){
 return goalPool(chosen).filter(id=>!findPlan(id)?.paused)
}
function promptCount(n){return L(n+'問',n+(n===1?' prompt':' prompts'))}
function reviseAdvice(key,value){
 if(key==='goals'){
  if(picker)picker.query=''
  if(prefs.goals.has(value))prefs.goals.delete(value)
  else prefs.goals.add(value)
 }else prefs[key]=value
 if(picker)updatePicker()
 else render()
}
function describeSlot(x){
 return slots()[x.slot]+(x.slot===3?' · '+fmt(shift(today,x.weekday-dow(today)),{weekday:'short'}):'')
}
// A second prompt may refine the daily schedule but never the selection.
function conditionNote(q){
 if(!q.condition)return ''
 const when={
  SL13:L('睡眠が普段より短い日','nights with less sleep than usual'),
  FD06:L('カフェイン飲料を飲んだ日','days with caffeine'),
  FI03:L('予定外の買い物をした日','days with unplanned purchases'),
  CP02:L('対処法を試した日','days you tried something'),
  PS03:L('調子の変化に気づいた日','days you noticed a change')
 }[q.condition.parent]
 return L('「'+trendName(q.condition.parent)+'」と同じ日に予定すると、'+when+'に表示します。',
  'When scheduled with “'+trendName(q.condition.parent)+'”, shown on '+when+'.')
}
function pairedLabel(q){
 if(!q.condition||!findPlan(q.condition.parent)||findPlan(q.condition.parent).paused)return ''
 const other=findPlan(q.condition.parent),self=findPlan(q.id)
 if(self?.slot===3&&other.slot===3&&self.weekday!==other.weekday)return ''
 return L('回答に応じて表示','Shown based on response')
}
// All configured prompts belong here, including those not due today.
function planRow(x,rows,i,sorting){
 const id=x.id,q=get(id)
 const meta=[x.paused||x.slot===3?describeSlot(x):'',txt(q.category),inputLabel(q),
  pairedLabel(q)].filter(Boolean)
 const label='<span class="promptText">'+versioned(id)+'<small>'+meta.join(' · ')+'</small></span>'
 if(sorting){
  const control=(delta,icon,title)=>btn(I(icon),"move('"+id+"',"+delta+")",'ic',
   'aria-label="'+name(id)+' · '+title+'" '+(rows[i+delta]?.slot===x.slot?'':'disabled'))
  return '<div class="promptEdit sortLine" tabindex="-1" id="reorder'+id+'">'+label+'<span class="flex">'+control(-1,'up',L('上へ','Move up'))+control(1,'down',L('下へ','Move down'))+'</span></div>'
 }
 const edit='<span class="editMark">'+I('pencil',17)+'<span>'+L('編集','Edit')+'</span></span>'
 const detail=btn(label+edit,"config('"+id+"')",'promptEdit','data-plan="'+id+'" aria-label="'+L('編集','Edit')+' · '+versioned(id)+' · '+meta.join(' · ')+'"')
 if(!x.paused)return detail
 const resume=btn(L('再開','Resume'),"toggleQ('"+id+"')",'outline mini','aria-label="'+L('再開','Resume')+' · '+name(id)+'"')
 const remove=btn(L('一覧から削除','Remove from list'),"removePaused('"+id+"')",'link mini','data-remove-paused="'+id+'" aria-label="'+L('一覧から削除','Remove from list')+' · '+name(id)+'"')
 return '<div class="pausedRow">'+detail+'<div class="pausedActions">'+remove+resume+'</div></div>'
}
// Only remove plan membership. Keep the prompt, previous schedules and answers.
function removePaused(id){
 const x=findPlan(id)
 if(!x?.paused)return
 const label=get(id).question[lang]
 if(!confirm(L('「'+label+'」を休止中の一覧から削除しますか？\n過去の回答は残ります。「質問を探す」から再追加できます。',
  'Remove “'+label+'” from the paused list?\nYour entries will be kept. You can add it again from Browse.')))return
 const index=plan.indexOf(x)
 plan=plan.filter(p=>p!==x)
 const next=plan.slice(index).find(p=>p.paused)||plan.filter(p=>p.paused).at(-1)
 render()
 const list=$('pausedList')
 if(next&&list){
  list.open=true
  list.querySelector?.('[data-plan="'+next.id+'"]')?.focus?.()
 }else $('browsePrompts')?.focus?.({preventScroll:true})
 toast(L('一覧から削除しました。回答は残っています。','Removed from the list. Your entries are still available.'))
}
function libraryPanel(){
 const all=availableQuestions(),n=all.length,groups=new Set(all.map(primaryCategory)).size
 const stars=all.filter(q=>favs.has(q.id)).length
 return `<section class="catalog">
 <div class="between"><div><h2>${L('質問ライブラリ','Question library')}</h2>
 <p>${L(groups+'カテゴリ・全'+n+'問',n+' prompts in '+groups+' categories')}</p></div>
 <div class="books" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>
 <div class="catalogActions">
 ${btn(I('search',18)+L('質問を探す','Browse'),'changeMode(0)','primary','id="browsePrompts"')}
 ${btn(I('star',18,stars>0)+L('お気に入り','Favorites')+(stars?' '+stars:''),'changeMode(2)','outline')}
 </div></section>`
}
function questionHeader(heading,action,sorting=false){
 if(sorting)return `<div class="between planHead"><h1>${heading}</h1>${action}</div>`
 return sectionHeader(heading,action,L('質問の種類','Question type'),{
  icon:'list',label:L('日々の質問','Daily prompts'),action:'openPlan()',scalesAction:'openScaleList()'
 },viewingScales())
}
function planPage(){
 const sorting=mode===5
 const rows=myQuestionRows()
 const paused=plan.filter(x=>x.paused)
 const reorder=rows.some((x,i)=>rows[i-1]?.slot===x.slot)
 const count=rows.length+L('問',rows.length===1?' prompt':' prompts')
 const groups=slots().map((title,slot)=>{
  const group=rows.filter(x=>x.slot===slot)
  if(!group.length)return ''
  const items=group.map((x,i)=>planRow(x,group,i,sorting)).join('')
  return `<section class="slotGroup" data-slot="${slot}"><h3>${I(['sun','moon','clock','cal'][slot],19)}${title}</h3>${items}</section>`
 }).join('')
 const heading=sorting?L('並べ替え','Reorder'):L('質問の管理','Manage questions')
 const action=sorting?btn(L('完了','Done'),'changeMode(4)','primary'):
  btn(I('add',18)+L('自分で作る','Create prompt'),'newQ()','outline')
 return `<div class="promptPlan${sorting?' sorting':prefs.enabled?'':' noGoals'}">
 ${questionHeader(heading,action,sorting)}
 ${sorting?'':libraryPanel()+suggestionPicker()}
 <div class="stack planList">
 <div class="between"><h2>${L('自分の質問','My questions')}<span>${count}</span></h2>
 ${!sorting&&reorder?btn(I('reorder',18)+L('並べ替え','Reorder'),'changeMode(5)','link'):''}</div>
 ${sorting?'<p class="sub">'+L('同じ時間帯の中で順番を変更できます。','Reorder prompts within each time slot.')+'</p>':''}
 ${groups||'<p class="empty">'+L('使用中の質問はありません。','No active prompts.')+'</p>'}
 ${!sorting&&paused.length?`<details class="card topic planFold" id="pausedList"><summary>${I('clock')}${L('休止中','Paused')} (${paused.length})${I('down',17)}</summary>
 ${paused.map(x=>planRow(x)).join('')}</details>`:''}</div>
 </div>`
}
function suggestionPicker(){
 if(!prefs.enabled)return ''
 const options=goals.map(([ja,en],i)=>{
  const {icon,hint:[hint,translation]}=topicData[i]
  const total=goalQueue(new Set([i])).length
  return btn(I(icon,19)+'<span>'+L(ja,en)+'<small>'+L(hint,translation)+'</small></span><b>'+promptCount(total)+'</b>',`previewTopic(${i})`,'topicChoice')
 }).join('')
 return `<section class="card goalPicker" id="goalPicker">
 ${btn(I('sparkle')+L('目的別のおすすめ','Suggested sets')+I('down',18),'expandTopics()','topicToggle','aria-expanded="false" aria-controls="topicBody" id="topicToggle"')}
 <h2>${I('sparkle')}${L('目的別のおすすめ','Suggested sets')}</h2><div id="topicBody">
 <p>${L('気になるテーマから、必要な質問だけ選べます。','Choose just the prompts that fit your goal.')}</p>
 <div class="topicGrid">${options}</div></div></section>`
}
function expandTopics(){
 const toggle=$('topicToggle'),open=toggle.getAttribute('aria-expanded')!=='true'
 toggle.setAttribute('aria-expanded',String(open))
 if(open)toggle.scrollIntoView({block:'start'})
}
// Keep existing prompts intact. Closing discards only pending additions.
const quickPicks=new Set()
function previewTopic(i){
 if(!prefs.enabled||!Number.isInteger(i)||!goals[i])return
 endPicker(false)
 picker={original:prefs,query:''}
 prefs={...prefs,goals:new Set([i])}
 showPicker()
}
function endPicker(save){
 if(!picker)return
 if(!save)prefs=picker.original
 picker=null;quickPicks.clear()
}
function pickerControls(){
 const selected=[...prefs.goals].map(i=>L(goals[i][0],goals[i][1]))
 const choices=goals.map(([ja,en],i)=>{
  const on=prefs.goals.has(i)
  return btn((on?I('check',16):'')+L(ja,en),"reviseAdvice('goals',"+i+")",on?'on':'',
   'id="goal'+i+'" aria-pressed="'+on+'"')
 }).join('')
 return `<details id="pickGoals" class="pickOptions">
 <summary>${I('sparkle',18)}<span>${selected.join(L('・',', '))||L('目的を選ぶ','Choose goals')}</span>${I('down',16)}</summary>
 <p>${L('複数選べます。回答内容は使いません。','Choose one or more goals. Your answers are not used.')}</p>
 <div class="chips goals">${choices}</div></details>`
}
function showPicker(){
 if(!picker)return
 modal(L('質問を追加','Add prompts'),'<div class="quickSheet" id="pickerBody"></div>')
 updatePicker()
}
function availableSuggestions(){return new Set(goalQueue(new Set(goals.keys())))}
function candidateCountLabel(ids){
 const activeCount=ids.filter(id=>findPlan(id)).length
 return promptCount(ids.length)+(activeCount?L('（使用中 '+activeCount+'問）',' · '+activeCount+' active'):'')
}
function candidateTools(ids){
 if(!ids.length)return ''
 return `<div class="candidateTools">
 <label class="searchBox">${I('search',17)}<input id="topicSearch" type="search" value="${E(picker.query)}" placeholder="${L('質問文・キーワード・ID','Search prompts or IDs')}" aria-label="${L('候補を検索','Search suggestions')}" oninput="filterCandidates(this.value)"></label>
 <div class="between"><b role="status" id="candidateCount">${candidateCountLabel(ids)}</b>
 ${btn(L('検索を解除','Clear search'),"clearCandidateSearch()",'link','id="clearCandidate" hidden')}</div>
 <p id="noCandidates" hidden>${L('一致する質問はありません。','No matching questions.')}</p></div>`
}
function matchesCandidate(id,query){
 return diaryMatch(get(id),query)
}
function filterCandidates(query){
 picker.query=query
 const rows=[...document.querySelectorAll('#topicList [data-candidate]')]
 let count=0
 for(const row of rows){
  row.hidden=!matchesCandidate(row.dataset.candidate,query)
  if(!row.hidden)count++
 }
 for(const group of document.querySelectorAll('#topicList .candidateGroup')){
  group.hidden=!group.querySelector('[data-candidate]:not([hidden])')
 }
 if(!rows.length)return
 $('candidateCount').textContent=query.trim()?L(count+'件 / '+rows.length+'問',count+' of '+rows.length):candidateCountLabel(goalQueue())
 $('clearCandidate').hidden=!query
 $('noCandidates').hidden=!!count
 refreshQuick()
}
function clearCandidateSearch(){
 $('topicSearch').value=''
 filterCandidates('')
 $('topicSearch').focus()
}
function updatePicker(){
 if(!picker)return
 const focus=document.activeElement?.id
 const opened=$('pickGoals')?.open
 const allowed=availableSuggestions()
 for(const id of quickPicks)if(!allowed.has(id))quickPicks.delete(id)
 $('pickerBody').innerHTML=pickerControls()+additionRows()
 if(opened)$('pickGoals').open=true
 refreshQuick()
 if(picker.query)filterCandidates(picker.query)
 if(focus)$(focus)?.focus?.({preventScroll:true})
}
function quickRows(){
 const allowed=availableSuggestions()
 const added=[]
 for(const id of quickPicks){
  if(!allowed.has(id)||findPlan(id))return null
  added.push(item(id))
 }
 return added
}
function chooseQuick(id,on){
 if(!picker||findPlan(id)||(!goalQueue().includes(id)&&!quickPicks.has(id)))return
 if(on)quickPicks.add(id)
 else quickPicks.delete(id)
 refreshQuick()
}
function refreshQuick(){
 const extra=quickRows()
 if(!extra)return
 const n=extra.length
 for(const id of goalQueue()){
  if(!findPlan(id))$('pick'+id).checked=quickPicks.has(id)
  const condition=get(id).condition
  if(condition&&$('when'+id))$('when'+id).hidden=!pairedLabel(get(id))&&!quickPicks.has(condition.parent)
 }
 const before=plan.filter(x=>!x.paused).length
 $('quickSummary').textContent=n?L('登録数　'+before+'問 → '+(before+n)+'問','Active prompts: '+before+' → '+(before+n)):L('登録中 '+before+'問',before+' active prompts')
 $('quickApply').disabled=!n
 $('quickApply').textContent=n?L(n+'問を追加','Add '+n+(n===1?' prompt':' prompts')):L('追加する質問を選択','Select questions')
 const visible=goalQueue().filter(id=>!picker.query||matchesCandidate(id,picker.query))
 const more=extra.filter(x=>!visible.includes(x.id))
 $('quickOther').innerHTML=more.length?'<b>'+L('表示中の候補以外で選択中','Selected outside this list')+'</b>'+
  more.map(x=>btn(I('x',16)+question(x.id),"chooseQuick('"+x.id+"',false)",'link full','aria-label="'+L('選択解除','Remove')+' · '+question(x.id)+'"')).join(''):''
}
// Show the first group of each selected goal before the more specific
// groups. Earlier appearances win, including shared prompts.
function candidateGroups(ids){
 const pending=new Set(ids),blocks=[],order=[...prefs.goals]
 for(const first of [true,false]){
  for(const index of order){
   const topic=topicData[index]
   topic.groups.forEach(([ja,en,keys],i)=>{
    if((i===0)!==first)return
    const members=keys.split(' ').filter(id=>pending.delete(id))
    if(members.length)blocks.push({label:L(ja,en),ids:members})
   })
  }
 }
 return blocks
}
function candidateRow(id){
  const q=get(id),current=findPlan(id),slot=current||item(id)
  const hint=q.condition?'<small id="when'+id+'" hidden>'+conditionNote(q)+'</small>':''
  const content='<span>'+question(id)+'<small>'+describeSlot(slot)+' · '+inputLabel(q)+'</small>'+hint+'</span>'
  if(current)return `<div class="quickRow alreadyActive" data-candidate="${id}" id="pick${id}"><b>${L('使用中','Active')}</b>${content}</div>`
  return `<label class="quickRow" data-candidate="${id}">
  <input type="checkbox" id="pick${id}" onchange="chooseQuick('${id}',this.checked)">${content}</label>`
}
function additionRows(){
 const ids=goalQueue()
 const rows=candidateGroups(ids).map(group=>'<section class="candidateGroup"><h3>'+E(group.label)+'</h3>'+
  group.ids.map(candidateRow).join('')+'</section>').join('')
 const missing=ids.length<goalPool().length
 const hint=missing?'<p class="sub">'+L('休止中の質問は表示されません。','Paused prompts are hidden.')+'</p>':''
 const message=!prefs.goals.size?L('上から目的を選んでください。','Choose a goal above.'):!ids.length?L('追加できる候補はありません。','No suggestions available.'):''
 return `${message?'<p>'+message+'</p>':''}
 ${candidateTools(ids)}<div id="topicList">${rows}</div>${hint}
 ${ids.length&&ids.every(id=>findPlan(id))?'<p>'+L('この目的の質問はすべて使用中です。','You already use all these prompts.')+'</p>':''}
 <div id="quickOther"></div>
 <div class="quickFoot"><b role="status" id="quickSummary"></b>
 ${btn('','applyQuick()','primary full','id="quickApply" disabled')}</div>`
}
function applyQuick(){
 if(!picker||!prefs.enabled||!quickPicks.size)return
 const extra=quickRows()
 if(!extra)return
 plan.push(...extra);endPicker(true)
 closeSheet();changeMode(4)
 toast(L(extra.length+'問を追加しました','Added '+extra.length+(extra.length===1?' prompt':' prompts')))
}
