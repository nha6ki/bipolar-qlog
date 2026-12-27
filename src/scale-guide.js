// Editorial copy is separate from questionnaire wording, responses and scoring keys.
// Language tuples: list summary, construct, score interpretation, limitation.
const scaleGuides={
 "bdsx": {
  "ref": "O’Rourke et al. (2016)",
  "ja": [
   "双極症のある人の気分や体調の変化を追います。",
   "今この瞬間の状態を20項目で尋ねます。抑うつに関連する「認知面」「身体面」と、躁・軽躁に関連する「敵意・対立傾向」「高揚感・病識の低下」の4領域に分けて捉えます。",
   "各項目を0〜2点で評価し、4領域ごとに集計します。得点が高いほど、その特徴が強く当てはまります。領域によって満点が異なるため、同じ領域の変化を追ってください。",
   "日本語版は本アプリの試訳です。日本語での信頼性・妥当性は未検証です。"
  ],
  "en": [
   "Tracks moment-to-moment changes in mood and physical symptoms in people with bipolar disorder.",
   "The 20 items describe how you feel right now. Two domains relate to depression (cognitive and somatic symptoms) and two to mania or hypomania (affrontive symptoms and elation/loss of insight).",
   "Each item scores 0–2. Higher scores mean the descriptions fit more closely. The four domains have different maxima. Follow changes within each domain over time.",
   "The app’s Japanese translation has not been tested for reliability or validity."
  ]
 },
 "dmx12": {
  "ref": "Shinzato et al. (2020)",
  "ja": [
   "抑うつに伴う焦りや衝動性などの頻度を調べます。",
   "大うつ病エピソードのある人を対象に研究された尺度です。「考えが次々に浮かぶ」「じっとしていられない」といった症状が抑うつに重なる「抑うつ性混合状態」に着目しています。",
   "過去1週間の12項目を各0〜3点で合計します（0〜36点）。高いほど、全体としてこうした症状が頻繁にみられたことを示します。",
   "原著で8項目を用いて検討された判定基準は、この12項目の合計には適用できません。躁・軽躁そのものを判定する尺度ではありません。"
  ],
  "en": [
   "Checks how often symptoms such as agitation and impulsivity occur alongside depression.",
   "Studied in people having a major depressive episode, this scale explores the depressive mixed state, in which symptoms such as racing thoughts or restlessness may accompany low mood.",
   "Each of 12 items covers the past week and scores 0–3. Higher sums (0–36) reflect more frequent symptoms overall.",
   "The study’s eight-item screening threshold does not apply to this 12-item score. This scale cannot establish a manic or hypomanic episode."
  ]
 },
 "phq4": {
  "ref": "Kroenke et al. (2009)",
  "pmid": "19996233",
  "ja": [
   "抑うつと不安の兆候を、それぞれ2問で確認します。",
   "過去2週間に、気分の落ち込みや興味の低下、不安や抑えにくい心配に、どのくらいの頻度で悩まされたかを尋ねます。",
   "不安の2項目（GAD-2）と抑うつの2項目（PHQ-2）を各0〜3点で合計します（0〜12点）。高いほど、両者を合わせた心理的な負担が大きいことを示します。",
   "どちらの症状が目立つかは合計点だけでは分かりません。個々の回答も確認してください。"
  ],
  "en": [
   "Screens for anxiety and depression together with two questions each.",
   "It asks how often nervousness, difficulty controlling worry, low mood or loss of interest have bothered you over the past two weeks.",
   "The two anxiety items (GAD-2) and two depression items (PHQ-2) each score 0–3. A higher sum (0–12) reflects greater overall psychological distress.",
   "The combined score cannot show which symptoms predominate. Review the individual answers as well."
  ]
 },
 "phq9": {
  "ref": "Kroenke et al. (2001)",
  "pmid": "11556941",
  "ja": [
   "気分や意欲、睡眠、食欲などから抑うつの程度を調べます。",
   "過去2週間に、気分の落ち込みや興味の低下、睡眠や食欲の変化などで困った頻度を尋ねます。集中しにくさや、死や自傷に関する考えも含みます。",
   "9項目を各0〜3点で合計します（0〜27点）。高いほど、全体として抑うつ症状が強いことを示します。",
   "過去の躁・軽躁エピソードは尋ねません。この得点から、うつ病による抑うつと双極症による抑うつを区別することはできません。"
  ],
  "en": [
   "Measures depressive symptoms, including low mood, loss of interest and changes in sleep or appetite.",
   "It asks how often low mood, loss of interest, sleep or appetite changes and other symptoms have bothered you in the past two weeks. It also covers trouble concentrating and thoughts of death or self-harm.",
   "Each of the nine items scores 0–3. A higher sum (0–27) reflects greater overall severity of depressive symptoms.",
   "It does not ask about past mania or hypomania. This score cannot distinguish depression in major depressive disorder from depression in bipolar disorder."
  ]
 },
 "gad7": {
  "ref": "Spitzer et al. (2006)",
  "pmid": "16717171",
  "ja": [
   "心配を抑えにくい、緊張が続くなど、不安症状の程度を調べます。",
   "全般不安症の可能性を調べ、症状の程度を評価するために開発された尺度です。過去2週間に、さまざまなことへの過度な心配や、くつろぎにくさなどで困った頻度を尋ねます。",
   "7項目を各0〜3点で合計します（0〜21点）。高いほど、全体として不安症状が強いことを示します。",
   "得点だけで全般不安症を診断したり、不安症の種類を特定したりすることはできません。"
  ],
  "en": [
   "Measures anxiety symptoms such as nervousness and difficulty controlling worry.",
   "Developed to screen for generalized anxiety disorder and assess symptom severity, it asks how often excessive worry, trouble relaxing and related symptoms have bothered you over the past two weeks.",
   "Each of the seven items scores 0–3. A higher sum (0–21) reflects greater overall anxiety symptom severity.",
   "The score alone cannot diagnose generalized anxiety disorder or identify a specific anxiety disorder."
  ]
 },
 "phq15": {
  "ref": "Kroenke et al. (2002)",
  "pmid": "11914441",
  "ja": [
   "痛みや疲れ、胃腸の不調など、体の症状でどの程度困ったかを調べます。",
   "過去4週間に感じた身体症状の負担を、本人の感じ方に基づいて評価します。頭痛、めまい、動悸、睡眠の問題なども含みます。",
   "15項目を各0〜2点で合計します（0〜30点）。高いほど負担が大きいことを示します。1〜5問を除外した場合、回答した項目の平均点を15倍した推定値（*）を表示します。6問以上の除外では採点しません。",
   "この得点は身体の病気の重さや原因を示すものではありません。得点が高くても、心理的な要因による症状とは限りません。"
  ],
  "en": [
   "Assesses how much physical symptoms such as pain, fatigue and digestive problems bother you.",
   "This version covers the past four weeks. It measures the burden you experience from physical symptoms, including headaches, dizziness, palpitations and trouble sleeping.",
   "Each of 15 items scores 0–2. Higher sums (0–30) reflect greater burden. With 1–5 explicit omissions, the estimate (*) is the mean of answered items times 15. Six or more omissions prevent scoring.",
   "This score does not establish the cause of symptoms or severity of physical disease. A high score does not imply a psychological cause."
  ]
 }
}
function scaleScoringText(id){
 const extra=scales[id][lang].extra?L('生活への影響を尋ねる補足質問は得点に含めません。',' The extra question about daily functioning is not scored.'):''
 return E(scaleGuides[id][lang][2]+extra)
}
function scaleGuide(id,place){
 const guide=scaleGuides[id],list=place==='list',history=place==='history'
 const [intro,scope,,limit]=guide[lang]
 const heading=list?intro:history?L('得点の見方','Understanding the score'):L('この尺度について','About this scale')
 const article=guide.pmid?'https://pubmed.ncbi.nlm.nih.gov/'+guide.pmid+'/':scales[id].article
 return `<details class="scaleGuide guide-${place}">
 <summary><span>${E(heading)}</span>${I('down',17)}</summary>
 <div class="guideText">
 <p>${E(history?intro:scope)}</p>
 <p>${history?'':`<b>${L('得点の見方','Scoring')}</b>`}${scaleScoringText(id)}</p>
 <p>${E(limit)}</p>
 <div>${L('原著','Study')}　${sourceLink(article,guide.ref)}</div>
 </div></details>`
}
