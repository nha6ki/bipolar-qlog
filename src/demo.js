// Public walkthrough. Sample answers never come from storage or overwrite saved reminders.
let walkthrough=false
const examplePrompts=['SL01','MO15','MO01','MO02','EN01','EX01']
function sampleMemo(){
 return L('少し前に睡眠が5時間台の日が続き、いつもより多く予定を入れました。睡眠と気分の変化を一緒に振り返りたいです。','Recently I had several nights with less than six hours of sleep and made more plans than usual. I’d like to review my sleep and mood together.')
}
function seedWalkthrough(){
 walkthrough=true
 plan=examplePrompts.map(item)
 archive=structuredClone(plan)
 favs=new Set(['SL02','MO03','EN01'])
 range=14
 const weeks=[
  // Sleep in quarter hours, low mood, elevated mood, energy, outings.
  [[29,30,32,31,35,33,34],'2323443','1111111','3322212','1110010'],
  [[34,33,30,32,29,30,31],'4332322','1111211','2223333','0111101'],
  [[30,28,27,29,31,30,28],'2212121','1212112','3433334','1110111'],
  [[27,25,24,26,24,23,26],'1121112','2332322','3444443','1111011'],
  [[28,31,32,35,34,33,32],'2334343','2111111','3221222','1100101'],
  [[31,29,28,30,29,27,26],'3222212','1112112','2333343','1011110'],
  [[27,25,23,21,22,24,26],'2211112','1234342','3345454','1111011'],
  [[27,29,28,30,31,29,30],'2212222','2211211','4333343','1110111']
 ]
 // A separate fictional response. Never infer a signed value from other prompts.
 const mood=[[-1,-1,0,-1,-2,-2,-1],[-2,-1,-1,-1,-2,0,0],[-1,-1,0,0,1,0,0],[0,1,1,0,1,2,1],[1,1,0,0,0,-1,-1],[-2,-2,-1,-1,-2,-1,0],[0,1,2,3,2,1,0],[-2,-1,0,1,2,0,-1]]
 const clock=n=>[Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':')
 const cutoff=now()
 days(today,56).forEach((d,i)=>{
  const [quarters,low,high,energy,out]=weeks[Math.floor(i/7)],k=i%7
  const wake=420+[10,-15,5,20,0,35,25][k]+[15,5,0,-20,25,0,-10,-5][Math.floor(i/7)]
  const interval=sleepInterval(d,clock((wake-quarters[k]*15+1440)%1440),clock(wake))
  const values={MO15:String(mood[Math.floor(i/7)][k]),SL01:interval.minutes/60,MO01:low[k],MO02:high[k],EN01:energy[k],EX01:out[k]==='1'?'yes':'no'}
  for(const id of examplePrompts){
   // Leave a few isolated gaps in older records so that missing days are visible.
   if((id==='EN01'&&[8,31].includes(i))||(id==='EX01'&&i===18))continue
   const at=id==='SL01'?clock(wake+10):'20:15'
   if(d===today&&at>cutoff)continue
   log[d+'_'+id]=[{state:'answered',v:values[id],at,demo:true,...(id==='SL01'?{interval}:{})}]
  }
 })
}
function seedSampleReport(){
 // Only run once on the freshly constructed fictional dataset.
 reportDays=56
 // Apply the same range defaults as a personal diary on first opening.
 reportedNote=sampleMemo();sampleNoteActive=true
 includeNote=false
}
function demoGuide(){
 const link=(icon,title,detail,action)=>btn((icon==='trend'?I(icon,21):pageIcon(icon,21))+'<span>'+title+'<small>'+detail+'</small></span>'+I('next',16),action,'guideLink')
 return `<aside class="card demoGuide">
 <h2>${L('双極症のセルフ記録','A bipolar mood diary')}</h2>
 <p>${L('過去8週間の架空の記録を使って、気分の振り返りや診察の準備を試せます。','Explore eight weeks of fictional entries, from daily check-ins to preparing for an appointment.')}</p>
 ${link('list',L('質問を選ぶ','Choose prompts'),L('全'+bank.length+'問から選択・自分で作成','Browse '+bank.length+' prompts or create your own'),'openPlan()')}
 ${link('chart',L('睡眠と気分を比べる','Compare sleep and mood'),L('グラフや表で変化を確認','Explore daily charts and tables'),'openReview()')}
 ${link('trend',L('評価尺度を振り返る','Review assessments'),L('回答履歴と得点の推移','See responses and score trends'),'openScaleHistory()')}
 ${link('doc',L('診察用レポートを見る','View appointment report'),L('掲載する記録を選んでPDFに','Choose entries and preview a PDF'),'go(3)')}
 </aside>`
}

function renderDemoNotice(){
 const host=$('notice'),open=host.querySelector?.('details')?.open
 host.innerHTML=`<details class="demoNotice" ${open?'open':''}>
 <summary>${I('shield',16)}<span>${L('架空データ専用・診断や治療には使えません','Fictional data only · Not for diagnosis or treatment')}</span>${I('down',14)}</summary>
 <div class="demoInfo">
 <h2>${L('体験版を使う前に','About this demo')}</h2>
 <p>${L('実際の健康情報や個人情報は入力しないでください。回答・メモ・予定は再読み込みで初期状態に戻ります。切り替えた配色はこのブラウザーに保存されます。起床前の就寝日時はブラウザーに自動で一時保存されます。共有端末での就寝記録は避けてください。保存したPDFは端末に残ります。','Use fictional information only. Reloading resets answers, notes and schedules. This browser remembers your chosen theme and temporarily stores the pending bedtime until wake-up, cancellation or expiry. Avoid logging bedtime on shared devices. Downloaded PDFs remain on your device.')}</p>
 <p>${L('記録と振り返りを試すためのデモです。病気の診断・治療・予防を目的としていません。得点だけで状態を判断したり、服薬を変更したりせず、主治医に相談してください。','This demo is for exploring a diary. It does not diagnose, treat or prevent illness. Discuss concerns with your clinician. Do not use scores alone to assess your health or change medication.')}</p>
 <p>${L('医療機関への自動送信や見守りはありません。緊急時はアプリを使わず、地域の救急に連絡してください。相談先は「振り返り」から確認できます。','There is no monitoring or automatic notification to clinicians. In an emergency, contact local emergency services. Support resources are available under Review.')}</p>
 </div></details>`
}

const creatorLink=()=>sourceLink('https://nha6ki.github.io/','Haruki Niwa')
function openLicenses(){
 const title=L('クレジットとライセンス','Credits and licenses')
 // Reflow hard-wrapped English paragraphs without changing the license terms.
 const fullText=projectLicense.split('\n\n').map(block=>block.startsWith('---')?block:block.replace(/\n(?!- ) */g,' ')).join('\n\n')
 const repo=sourceLink('https://github.com/nha6ki/bipolar-qlog','GitHub')
 const resources=['phq4','phq9','gad7','phq15','dmx12','bdsx'].map(id=>
  `<details class="scaleGuide sourceGroup"><summary><span>${E(scaleTitle(id))}</span><small>${E(scales[id].name)}</small>${I('down',17)}</summary>${scaleSource(id)}</details>`).join('')
 modal(title,`<div class="sourceList licenses">
 <div class="creditBrand">${logo.replaceAll('edge','creditEdge')}
 <div><div class="creditName">Bipolar <b>Q-Log</b> <small>${E(webVersion)}</small></div>
 <div class="creditBy">© 2026 ${creatorLink()} <span aria-hidden="true">·</span> ${repo}</div></div></div>
 <h3>${L('コードと素材の利用条件','Code and artwork')}</h3>
 <p><strong>${L('MITライセンス','MIT License')}</strong>${L('　自作コード、独自の記録用質問、説明文、文書は、著作権表示と許諾文を残せば改変・再配布・商用利用できます。',' covers the original code, diary questions, explanatory text and documentation. You may modify, redistribute and sell these materials if you keep the copyright and permission notices.')}</p>
 <p><strong>${L('ロゴ・アイコン','Logo and icons,')}</strong>${L('は埋め込み画像も含めてMITの対象外です。',' including embedded images, are excluded from MIT. Haruki Niwa reserves all rights to this artwork.')}</p>
 <details class="licenseText scaleGuide"><summary><span>${I('doc',17)}${L('MIT全文と適用範囲（英語）','Full MIT License and scope')}</span>${I('down',17)}</summary><div lang="en">${E(fullText)}</div></details>
 <h3>${L('評価尺度の出典と利用条件','Assessment sources and terms')}</h3>
 <p>${L('各尺度と翻訳（BDSxの日本語試訳を含む）には、出典ごとの条件が適用されます。','Assessments and translations, including the draft Japanese BDSx translation, are outside MIT. See each scale for its terms.')}</p>
 ${resources}</div>`)
}
