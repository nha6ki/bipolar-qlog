"""W5.57 editorial layer. S03-B and the licensed questionnaires are never edited here."""
from html import escape
from collections import Counter

def apply_recall(bank,edits):
 # Both the old momentary prompts and end-of-day prompts use the evening slot.
 # Do not change stored plans, numeric meanings or the identifiers of earlier answers.
 active={q['id']:q for q in bank}
 assert edits.keys()<=active.keys()
 for q in bank:
  key=q['id']
  if q['timing']['ja']=='今の状態':
   assert set(edits[key])=={'ja','en'},key
   q['timing']={'ja':'一日の終わり','en':'End of day'}
  if key in edits:
   assert edits[key].keys()<={'ja','en'}
   q['question']={**q['question'],**edits[key]}
  if key=='MO15':
   labels=['とても落ち込んでいた','落ち込んでいた','少し落ち込んでいた','いつもどおり','少し高ぶっていた','高ぶっていた','とても高ぶっていた']
   assert [o['code'] for o in q['options']]==list(map(str,range(-3,4)))
   for option,label in zip(q['options'],labels):
    option['ja']=label
   q['values']['ja']='／'.join(labels)
 for lang in ('ja','en'):
  assert len({q['question'][lang] for q in bank})==len(bank)

# Reasons are keyed to the diary domains, not to clinical diagnoses.
reasons={
'MO':'一日を振り返り、気分の強さ、変動、落ち込みと高ぶりの重なりを分けて尋ねる。',
'AX':'不安・焦り・身体の緊張を分ける。急な恐怖の回数は経験があった日だけ尋ねる。',
'EN':'活力と疲れは別々に回答できる。体を動かしたい感覚と、何かをせずにいられない気持ちを区別。',
'CO':'考えの速さと止めにくさ、同じ考えの反復を分ける。集中時間は合計と最長を混同しない表現に。',
'SL':'睡眠の自己申告と就寝から起床までの計算値を区別。寝床に入る、寝つく、最後に目覚める、寝床を出るの4時点を整理。',
'RY':'一日の最初の出来事と、7日間で予定どおりだった日数を区別。日付を選び直す手間を省く。',
'AC':'新たに予定を立てた数、作業を始めた数、完了した数を区別。主な活動は複数選べる。',
'EX':'運動時間・屋外での時間・歩行時間は重なりうるため別々に扱う。運動しなかった日はきつさを推測しない。',
'SP':'話す量と速さは普段との比較。会話への割り込みは頻度で尋ねる。',
'SO':'交流の量と孤独感は別に扱う。誰かに助けを求めたかと、助けを受けられたかを分ける。',
'WK':'仕事や学業に使った時間、予定を超えた勤務時間、欠席や早退を分ける。予定のない日の扱いに注意。',
'DL':'日常の行動と負担を分ける。家事やケアを必要としない日に、できなかったと決めつけない。',
'IM':'今の衝動と今日の行動を別々に記録。行動の良し悪しを判定しない。',
'FI':'予定外の購入と予算超過を区別。金額と点数は購入した場合だけ尋ねる。',
'DG':'利用時間と件数、通知による中断と睡眠中の目覚めを区別。',
'FD':'飲み物は杯数、食事は回数。最後に飲んだ時刻や飲酒内容は親質問の回答に応じて表示。',
'PH':'一日に感じた体の不調と、その都度測った値を分ける。出血の有無だけで月経に伴う不調の質問を非表示にはしない。',
'ST':'その日の最大の強さと負担を感じた場面を区別。場面は複数選べる。',
'CP':'試した対処と役立ち方を区別。追加質問だけを読み返しても、何についての回答か分かるようにする。',
'QL':'楽しかった出来事と生活全体の満足度を分ける。自由記述ではよいことがあったと決めつけない。',
'MD':'定期薬と頓服薬を分ける。服用予定のない日と予定分を服用しなかった日を区別。服薬指示の機能は持たせない。',
'PS':'自分で気にかけている変化、気づいた時間帯、周囲から伝えられた内容を分ける。',
'RV':'思い出して答える概算と記録の集計値を区別。7日間の範囲を回答画面に表示する。'
}
wording={
'MO03':'今、どのくらいイライラしていますか？',
'MO08':'今、感情のわきにくさをどのくらい感じますか？',
'MO11':'今日、気分の落ち込みと、普段より強い高ぶりを同時に感じたことはありましたか？',
'MO12':'今日、気分の落ち込みと体の落ち着かなさを同時に感じたことがありましたか？',
'MO14':'気分の変化に気づく直前、何をしていましたか？',
'AX02':'今、じっとしていられない感覚はどのくらい強いですか？',
'AX03':'今、心配事が頭の中をどのくらい占めていますか？',
'AX08':'今日、不安で予定を見送ったことはありましたか？',
'AX11':'不安が強まったとき、どんな状況でしたか？',
'EN03':'今、何かを始める意欲はどのくらいありますか？',
'EN04':'今、何かをしていないと落ち着かない気持ちはどのくらい強いですか？',
'EN07':'今、普段より多くのことをこなせそうですか？',
'EN10':'今日、疲れを感じても活動を続けたことはありましたか？',
'EN12':'今日、夕方以降に急に元気になったと感じることはありましたか？',
'CO02':'今、一つのことに集中するのはどのくらい簡単ですか？',
'CO03':'今日、作業中に気が散ることはどのくらいありましたか？',
'CO04':'今、考えが次々に浮かんで止まらない感覚はどのくらい強いですか？',
'CO05':'今、同じ考えが頭の中をぐるぐる回る感覚はどのくらい強いですか？',
'CO06':'今、考えを言葉にするのはどのくらい簡単ですか？',
'CO07':'今日、会話中に自分から次々と話題を変えましたか？',
'CO08':'今日、日常のちょっとしたことを決めるのはどのくらい簡単でしたか？',
'CO12':'今日、一つの作業に集中し続けた時間は、最長で何分くらいでしたか？',
'SL01':'昨夜、実際に眠っていたのは合計で何時間くらいですか？',
'SL21':'何時に寝床に入り、何時に寝床を出ましたか？（睡眠時間を自動計算）',
'SL04':'昨夜、眠ろうと寝床に入ったのは何時ですか？',
'SL05':'昨夜、寝ついたのは何時ごろですか？',
'SL07':'昨夜、途中で何回目が覚めましたか？',
'SL08':'昨夜、途中で目が覚めていた時間は合計で何分くらいですか？',
'SL10':'今朝、予定より早く目が覚め、そのまま眠らずにいましたか？',
'SL12':'今朝、目が覚めたとき、どのくらい休めたと感じましたか？',
'SL13':'昨夜の睡眠時間は普段より短かったですか？',
'SL14':'今朝、睡眠時間が普段より短くても、十分に眠れたと感じましたか？',
'SL16':'昨夜、予定のために睡眠に使える時間が限られていましたか？',
'SL17':'昨夜、何かに取り組んでいて、寝るのが予定より遅くなりましたか？',
'RY01':'今日、初めて誰かと声を交わしたのは何時ですか？',
'RY08':'今日、普段の日課に大きな変化はありましたか？',
'RY10':'今日、時差のある地域への移動はありましたか？',
'AC01':'今日、新たに予定を何件入れましたか？',
'AC10':'今日、活動を途中で切り上げるのはどのくらい簡単でしたか？',
'AC12':'今日、主にどんな活動をしましたか？',
'EX07':'今日の運動で、最もきついときの負担はどのくらいでしたか？',
'EX11':'今日、外出したくてもできないことがありましたか？',
'SP04':'今日、相手が話し終わる前に自分が話し始めることはどのくらいありましたか？',
'SP05':'今日、自分の声が普段より大きいと感じましたか？',
'SP07':'今日、連絡に返信することをどのくらい負担に感じましたか？',
'SO01':'今日、誰かと会う予定を変更しましたか？',
'SO11':'今日、身近な人から、あなたの様子が変わったと言われましたか？',
'SO12':'この7日間、人と過ごす時間と一人で過ごす時間のバランスにどのくらい満足していますか？',
'WK01':'今日、仕事や学業を始めるのはどのくらい簡単でしたか？',
'WK03':'今日、勤務予定を超えて働いた時間は合計何分ですか？',
'WK04':'今日、予定していた仕事や授業を丸一日休みましたか？',
'WK11':'今日、必要な配慮について職場や学校に相談できましたか？',
'DL02':'今日、お風呂に入るか、シャワーを浴びましたか？',
'DL09':'今日、必要な家事を進めるのはどのくらい簡単でしたか？',
'DL10':'今日、育児や介護など、人の世話をどのくらい負担に感じましたか？',
'DL12':'この7日間、暮らしの中で自分で決められる範囲にどのくらい満足していますか？',
'IM01':'今、思いついたことをすぐに実行したい気持ちはどのくらい強いですか？',
'IM02':'今日、その場で大きな決断をしましたか？',
'IM04':'今日、先のことを考えずに約束したと感じることはありましたか？',
'FI02':'今日、予定外の買い物に合計で何円使いましたか？',
'FI04':'今日、買い物をしたい気持ちは、最も強いときでどのくらいでしたか？',
'FI07':'今日、定期的な支払いが必要な契約を新たに結びましたか？',
'DG03':'今日、個人的なメッセージを送った数は普段と比べてどうでしたか？',
'DG06':'今日、投稿やメッセージの送信後に、気がかりなことはありましたか？',
'DG08':'今日、予定した時刻にネットの利用を終えられましたか？',
'FD03':'今日、食べる予定だった食事を抜きましたか？',
'FD05':'今日、おなかがすいていないときに食べたことはありましたか？',
'FD07':'今日、カフェインを含む飲み物を最後に飲んだのは何時ですか？',
'FD09':'今日、どんなお酒を、それぞれどのくらい飲みましたか？',
'PH09':'今日、体調を理由に予定を変えましたか？',
'PH13':'今日の体調の変化で、記録に残したいことを書いてください。',
'ST01':'今日、最も強いときのストレスはどのくらいでしたか？',
'ST02':'今日、どんな場面で負担を感じましたか？',
'ST04':'今日、楽しみにしていたことがありましたか？',
'CP02':'今日、調子を整えるために何を試しましたか？',
'CP03':'今日、調子を整えるために試したことは、全体としてどのくらい役立ちましたか？',
'CP04':'今日、静かな場所など、刺激の少ない環境を意識して選びましたか？',
'CP11':'今日、少しでも楽になったきっかけがあれば、書いてください。',
'CP12':'今日試したことの中で、自分に合わなかったものがあれば、書いてください。',
'QL05':'今日、自分らしく過ごせたと感じる時間はありましたか？',
'QL06':'今日、できたことを自分で認められましたか？',
'QL08':'今日、心に残ったよいことがあれば、一つ書いてください。',
'MD01':'今日の定期薬の服用状況に最も近いものを選んでください。',
'MD02':'今日、定期薬の飲み忘れに気づきましたか？',
'MD04':'今日、頓服薬を使ったのは何時ですか？',
'MD05':'今日、薬を飲んだかどうか思い出せないことはありましたか？',
'MD09':'次の受診までに薬が足りなくなりそうで心配ですか？',
'MD12':'今回の診察で決まったことのうち、何を覚えておきたいですか？',
'PS01':'今日、自分の調子を知る目安にしている変化に気づきましたか？',
'PS02':'今日、自分の調子にどんな変化がありましたか？',
'PS03':'今日、自分の調子の変化に最初に気づいたのはどの時間帯ですか？',
'PS04':'今日、普段の調子に戻ってきたと感じることはありましたか？',
'PS05':'今日、自分で感じている調子と、周りの人から言われたことに違いがありましたか？',
'PS06':'周りの人から、自分の様子についてどんなことを言われましたか？',
'PS07':'以前、今と似た調子の変化があったとき、何が役立ちましたか？',
'RV01':'この7日間で、気分が落ち込んだのは何日くらいだと思いますか？',
'RV02':'この7日間で、気分が高ぶったのは何日くらいだと思いますか？',
'RV03':'この7日間で、外出したのは何日くらいだと思いますか？',
'RV04':'この7日間、夜に眠った時間は一晩あたり平均何時間くらいだと思いますか？',
'RV09':'この7日間で、記録してよかったと感じた質問はどれですか？',
'RV10':'この7日間を振り返って、答える回数を減らしたい質問があれば、書いてください。',
'RV11':'この7日間を振り返って、記録に加えたいことがあれば、書いてください。'
}
english={
'SL01':'About how many hours did you actually sleep last night?',
'SL21':'When did you go to bed and get out of bed? (Automatic sleep duration)',
'CP02':'What did you try today to help manage how you felt?',
'CP03':'Overall, how helpful were the things you tried today to manage how you felt?',
'MD04':'What time did you take the as-needed dose you want to record today?',
'PS02':'What changes in how you were doing did you notice today?',
'PS03':'What time of day did you first notice a change in how you were doing today?'
}

guidance={}
def hint(ids,ja,en):
 for key in ids.split():
  assert key not in guidance
  guidance[key]={'ja':ja,'en':en}

hint('SL01','寝つくまでと、途中で起きていた時間は除きます。例：6時間30分なら6.5。','Exclude time falling asleep and time awake. Enter 6.5 for 6 h 30 min.')
hint('SL07','最後に目覚めた回は数えません。途中で目覚めなければ0回です。','Exclude your final awakening. Enter 0 if you slept through.')
hint('SL08','寝ついてから最後に目覚めるまでの間だけを数えます。途中で起きていなければ0分です。','Count only time awake between falling asleep and your final awakening. Enter 0 if none.')
hint('SL03','最後に目が覚めた後、寝床から出た時刻です。','Use the time you got out of bed after waking up.')
hint('SL09','寝床から出る前に目が覚めていた場合は、目が覚めた時刻を記録します。','Use the time you last woke up, even if you stayed in bed longer.')
hint('SL04 SL05','日付も選びます。午前0時を過ぎていたら、起きた日を選んでください。','Select the date too. For times after midnight, use the day you got up.')
hint('SL19','昼寝をしなかった日は0分です。','Enter 0 if you did not nap.')
hint('RY01','電話や音声通話も含めます。文字だけのやりとりは含めません。','Include voice calls. Exclude text messages.')
hint('RY02 RY05','主な活動をしなかった日はスキップできます。','Skip if you had no main activity.')
hint('RY03 RY04','その食事を取らなかった日はスキップできます。','Skip if you did not have this meal.')
hint('RY06','屋外に出なかった日はスキップできます。','Skip if you did not go outdoors.')
hint('EX07','運動をしなかった日はスキップできます。','Skip if you did not exercise.')
hint('SP02 SP04 SP05','会話の機会がなかった日はスキップできます。','Skip if you had no conversations.')
hint('WK01 WK06 WK07','仕事や授業の予定がなかった日はスキップできます。','Skip if you had no work or classes planned.')
hint('WK02 RV04','6時間30分なら6.5と入力します。','Enter 6.5 for 6 h 30 min.')
hint('DL10','世話をする機会がなかった日はスキップできます。','Skip if you had no caregiving responsibilities.')
hint('IM07','運転しなかった日はスキップできます。','Skip if you did not drive.')
hint('SO08','助けを必要としなかった日はスキップできます。','Skip if you did not need help.')
hint('SO10','そのような誘いがなかった日はスキップできます。','Skip if you had no such invitations.')
hint('ST07','人混みに行かなかった日はスキップできます。','Skip if you were not in a crowd.')
hint('MD01','定期薬をまとめて振り返ります。頓服薬は含めません。','Consider all scheduled doses together. Exclude as-needed medication.')
hint('MD04','1日に記録できる時刻は一つです。複数回の使用は「服薬メモ」にも残せます。','This prompt stores one time per day. Use Medication notes for additional doses.')
hint('MD12','診察があった日に記録します。','Use on the day of an appointment.')
hint('PS01','例えば、自分が気にかけている睡眠や話し方の変化です。','For example, a change in your sleep or speech that you personally watch for.')
hint('RV01 RV02 RV03','記録を見返さず、覚えている範囲で答えられます。','An estimate from memory is fine.')
hint('RV07','通知を使っていない場合はスキップできます。','Skip if you do not use reminders.')

def revise(bank):
 by_id={q['id']:q for q in bank}
 assert set(reasons)=={i[:2] for i in by_id}
 assert (wording.keys()|english.keys()|guidance.keys())<=by_id.keys()
 for q in bank:
  i=q['id']
  if i in wording:q['question']['ja']=wording[i]
  if i in english:q['question']['en']=english[i]
  if i in guidance:q['hint']=guidance[i]
  if i=='CP02':
   # Keep 'none' readable in older records. CP01 already requires a method.
   assert q['options'][-1]['code']=='none'
   q['legacy_options']=[q['options'].pop()]
   assert q['options'][-1]['ja']=='その他'
  if i=='MD01':
   labels={'not_scheduled':'今日は服用予定がなかった','as_planned':'すべて予定どおりに飲んだ',
    'none_taken':'予定していた分を一度も飲まなかった','other_pattern':'1回以上飲んだが、予定と違う点があった'}
   for o in q['options']:o['ja']=labels[o['code']]
  if q['options']:
   for lang in ('ja','en'):
    q['values'][lang]='／'.join(o[lang] for o in q['options'])
  if q['answer']['ja']=='自由記述':q['values']={'ja':'1,000文字まで','en':'Up to 1,000 characters'}
  if q['answer']['ja']=='時刻' and i not in ('SL04','SL05'):
   q['values']={'ja':'記録日の時刻（時・分）','en':'Time on entry date (HH:mm)'}
 assert len(bank)==len(by_id)==278
 for lang in ('ja','en'):
  assert len({q['question'][lang] for q in bank})==len(bank)


# Source IDs are retained for history, never offered for new enrollment.
merges={
 'SL01':(['SL03','SL04','SL21'],'睡眠時間','就寝・起床時刻からの計算と、睡眠時間の手入力を一つの質問で選べます。両方の入力は求めません。'),
 'AX07':(['AX06'],'急な恐怖','起きなかった日は0回。あったかどうかを先に答える必要はありません。'),
 'FI03':(['FI01'],'予定外の買い物','買わなかった日は0点。両方を予定した日は、1点以上のときに金額を尋ねます。'),
 'CP02':(['CP01','CP04','CP05','CP06','CP07','CP09'],'調子を整える工夫','方法をまとめて選びます。役立ち方も登録した場合、何もしなかった日は役立ち方の質問を省きます。'),
 'PS03':(['PS01'],'調子の変化','変化に気づかなかった日も、気づいた時間帯を覚えていない日も、一つの質問で記録できます。'),
 'MD03':(['MD04'],'頓服薬','使った場合だけ、同じ画面に任意の時刻欄が出ます。'),
 'FD08':(['FD09'],'飲酒','飲んだ場合だけ、同じ画面に種類と量を任意で書けます。')
}
def consolidate(bank):
 def both(ja,en):return dict(ja=ja,en=en)
 d={q['id']:q for q in bank}
 old=[]
 for target,(ids,title,why) in merges.items():
  d[target]['merged_from']=ids
  for i in ids:
   q=d[i]
   assert q['confirm_export']==d[target]['confirm_export']
   q['merged_into']=target
   old.append(q)
 bank[:]=[q for q in bank if 'merged_into' not in q]
 sleep=d['SL01']
 sleep.pop('hint')
 sleep['question']=both('昨夜の睡眠時間を記録してください。','Record your sleep duration for last night.')
 sleep['values']=both('就寝・起床時刻から自動計算、または時間を手入力','Calculate from bedtime and time out of bed, or enter hours')
 for key,unit,english_unit in [('AX07','回','times'),('FI03','点','items')]:
  d[key]['condition']=None
  d[key]['values']=both('0以上・'+unit,'0 or more '+english_unit)
 d['AX07']['question']=both('今日、急に強い恐怖を感じたのは何回ですか？','How many times did you suddenly feel intense fear today?')
 d['FI03']['question']=both('今日、予定外の買い物で何点買いましたか？','How many items did you buy today that you had not planned to buy?')
 d['FI02']['condition']=dict(parent='FI03',operator='gte',value=1)
 d['MD03']['detail']='time'
 d['FD08']['detail']='text'
 d['MD03']['values']=both('いいえ／はい（使用時刻は任意）','No / Yes (optional time)')
 d['FD08']['values']=both('いいえ／はい（種類と量は任意）','No / Yes (optional type and amount)')
 cp=d['CP02']
 cp['condition']=None
 def option(code,ja,en):return dict(code=code,ja=ja,en=en)
 cp['options']=[option('no_action','特に何もしなかった','I did not try anything')]+cp['options'][:6]+[
  option('quiet','刺激の少ない場所で過ごす','Spending time somewhere quiet'),
  option('steps','作業を小さな手順に分ける','Breaking tasks into smaller steps'),
  option('prepare','明日の準備をする','Preparing for tomorrow'),cp['options'][6]]
 d['CP03']['condition']=dict(parent='CP02',operator='excludes',value='no_action')
 ps=d['PS03']
 ps['condition']=None
 ps['question']=both('今日、調子の変化に最初に気づいたのはいつですか？','When did you first notice a change in how you were doing today?')
 ps['options']=[option('no','変化に気づかなかった','I did not notice a change')]+ps['options']+[
  option('unsure','変化に気づいたが、時刻は覚えていない','I noticed a change but cannot recall when')]
 d['PS02']['condition']=dict(parent='PS03',operator='excludes',value='no')
 for q in (cp,ps):
  for lang in ('ja','en'):q['values'][lang]='／'.join(o[lang] for o in q['options'])
 # Keep each optional follow-up immediately after the answer that enables it.
 for key in ('FI02','PS02'):
  child=d[key];bank.remove(child);bank.insert(bank.index(d[child['condition']['parent']])+1,child)
 # A short night is not a prerequisite for trouble sleeping or a busy schedule.
 for key in ('SL15','SL16'):d[key]['condition']=None
 d['SL14']['question']=both('昨夜の睡眠が普段より短かった場合、今朝は十分に眠れたと感じましたか？','If you slept less than usual last night, did you feel you had slept enough this morning?')
 d['PS02']['question']=both('今日、自分の調子にどんな変化を感じましたか？','What changes did you notice in how you felt today?')
 d['CP03']['question']=both('今日、調子を整えるために試したことは、どのくらい役立ちましたか？','Overall, how helpful were the things you tried today to manage how you felt?')
 # Explicit responses outside the value domain. Never encode these as a time or a score.
 for key,code,ja,en in [
  ('SL14','not_shorter','普段より短くなかった','I did not sleep less than usual'),
  ('FD07','no_caffeine','今日は飲まなかった','No caffeinated drinks today'),
  ('CP03','no_action','今日は何も試さなかった','I did not try anything today'),
  ('PS02','no_change','変化に気づかなかった','I noticed no change')]:
  d[key]['absence']=dict(code=code,**both(ja,en))
 active={q['id'] for q in bank}
 assert len(bank)==len(active)==264 and len(old)==14
 assert all(not q['condition'] or q['condition']['parent'] in active for q in bank)
 reasons['AX']='強い恐怖を感じた回数を0回から記録。心配や焦りとは別に扱う。'
 reasons['CP']='試した方法を一度に選択。役立ち方だけでも記録できる。'
 reasons['FD']='カフェインの杯数と時刻は個別に選べる。お酒の種類と量は飲酒と同じ回答にまとめる。'
 reasons['FI']='予定外の購入点数を0点から記録し、金額だけの記録も可能。予算超過とは区別する。'
 return old

def merger_index(old):
 items=[]
 for key,(ids,title,why) in merges.items():
  rows=''.join('<li>'+i+'　'+escape(old[i]['question']['ja'])+'</li>' for i in [key]+ids)
  items.append(f'<details><summary>{title}　{1+len(ids)}問 → 1問</summary><p>{why}</p><ul>{rows}</ul><a href="#{key}">統合後の質問を見る</a></details>')
 return '<h2>一度で答えられるようにした7組</h2>'+''.join(items)

def review_page(previous,bank,labels,why,topics):
 recommended={}
 summaries=[]
 for topic in topics:
  title=escape(topic['title'][0])
  n=0
  sections=[]
  for ja,en,ids in topic['groups']:
   for key in ids.split():
    recommended.setdefault(key,[]).append(title)
    n+=1
   sections.append('<li>'+escape(ja)+'　'+str(len(ids.split()))+'問</li>')
  url='./?view=goals&amp;topic='+topic['key']
  summaries.append(f'<details><summary>{title}　{n}問</summary><p>{escape(topic["reason"])}</p><ul>{"".join(sections)}</ul><a href="{url}">アプリで候補を見る</a></details>')
 guide=f'''<details id="goals"><summary>目的別のおすすめ　{len(topics)}テーマ・重複を除き{len(recommended)}問</summary>
 <p>目的に直接関わる質問を先に置き、詳しく見たい場面ごとにまとめました。各テーマの件数は使用中の質問を含みます。休止した質問だけが候補から外れます。回答内容による推定や自動登録は行いません。</p>
 {"".join(summaries)}</details>'''
 old={q['id']:q for q in previous}
 counts=Counter(q['primary_category'] for q in bank)
 related=Counter(code for q in bank for code in q['related_categories'])
 moved=sum(q['category']!=old[q['id']]['category'] for q in bank)
 cross=sum(bool(q['related_categories']) for q in bank)
 def title_of(code):return escape(labels[code]['ja'])
 options=''.join(f'<option value="{k}">{title_of(k)}（{counts[k]+related[k]}）</option>' for k in labels)
 def changed(q):return old[q['id']]['question']['ja']!=q['question']['ja']
 def entry(q):
  key=q['id']
  edits=['統合'] if key in merges else []
  if changed(q):edits.append('質問文')
  if q['options']!=old[key]['options']:edits.append('選択肢')
  if 'hint' in q:edits.append('補足')
  if q['answer']['ja']=='5段階':edits.append('全段階を表示')
  if q['answer']['ja']=='時刻':edits.append('日付の扱い')
  if 'この7日間' in q['question']['ja']:edits.append('対象期間')
  if q['answer']['ja']=='自由記述':edits.append('文字数')
  c=q['condition']
  trigger=''
  if c:
   label={'CP02':'方法を選択','PS03':'変化あり','FI03':'1点以上','FD06':'1杯以上'}.get(c['parent'],'はい')
   trigger=f'<a href="#{c["parent"]}">{c["parent"]} と同じ日に予定した場合のみ「{label}」で表示</a>'
  oldtext=''
  if key in merges:oldtext=''.join('<p>'+i+'　'+escape(old[i]['question']['ja'])+'</p>' for i in merges[key][0])
  if changed(q) or key in merges:oldtext+='<p>旧文　'+escape(old[key]['question']['ja'])+'</p>'
  if '選択肢' in edits:oldtext+='<p>旧選択肢　'+escape(old[key]['values']['ja'])+'</p>'
  hint='<p class="tip">'+escape(q['hint']['ja'])+'</p>' if 'hint' in q else ''
  if 'absence' in q:hint+='<p class="tip">単独での回答時は「'+escape(q['absence']['ja'])+'」も選べます。</p>'
  if key=='FI02':hint+='<p class="tip">金額だけを記録する場合、買わなかった日は0円と記録できます。</p>'
  safety=' · 出力時に確認' if q['confirm_export'] else ' · 記述を掲載するときに確認' if q['answer']['ja']=='自由記述' or q.get('detail')=='text' else ''
  primary=q['primary_category']
  other=q['related_categories']
  former=old[key]['category']['ja']
  move=former!=labels[primary]['ja']
  tags=''.join(f'<span>{title_of(k)}</span>' for k in other)
  purposes='<p class="use">おすすめ　'+' ／ '.join(recommended[key])+'</p>' if key in recommended else ''
  before=f'<small>旧分類　{escape(former)}</small>' if move else ''
  return f"""<article id="{key}" data-rec="{int(key in recommended)}" data-cats="{' '.join([primary]+other)}" data-moved="{int(move)}" data-cross="{int(bool(other))}" data-merge="{int(key in merges)}" data-words="{int(changed(q))}" data-cond="{int(bool(c))}">
    <div><b>{key}</b>　{q['timing']['ja']} · {q['answer']['ja']}{safety}　{trigger}</div>
    <h3>{escape(q['question']['ja'])}</h3>
    <div class="tags"><strong>主　{title_of(primary)}</strong>{tags and '関連　'+tags}</div>
    <p class="why">{escape(why[key])}</p>{before}{purposes}
    <p>{escape(q['values']['ja'])}</p>{hint}
    <footer>{' ・ '.join(edits) or '質問文・選択肢を維持'}</footer>
{('<details><summary>変更前を見る</summary>'+oldtext+'</details>') if oldtext else ''}
   </article>"""
 sections=[]
 links=[]
 for key in labels:
  count=counts[key]
  rows=[q for q in bank if q['primary_category']==key]
  title=escape(rows[0]['category']['ja'])
  links.append(f'<a href="#{key}">{title} <b>{count}</b></a>')
  sections.append(f'<section id="{key}"><h2>{title} <em>{count}問</em></h2><details><summary>これまでの質問の見直し</summary><p>{reasons[key]}</p></details>'+''.join(map(entry,rows))+'</section>')
 return """<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>日々の質問の分類とおすすめ｜Bipolar Q-Log</title>
<style>
*{box-sizing:border-box}body{background:#f5f7f5;color:#173c39;font:16px/1.65 system-ui,sans-serif;max-width:940px;margin:auto;padding:24px clamp(14px,4vw,40px) 80px}
header{border-radius:22px;background:#134f4a;color:white;padding:clamp(20px,4vw,38px)}h1,h2,h3,p{margin:0}h1{font-size:clamp(1.45rem,4vw,2.2rem);margin:.35em 0}header p{color:#d8efe6}header small{letter-spacing:.1em}
nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:6px 20px;padding:10px 0}nav a{display:flex;justify-content:space-between;font-size:.92rem}
a,summary{color:#106a60;cursor:pointer}summary{font-weight:600}body>details,article{border:1px solid #dae5e1;background:white;border-radius:15px;padding:14px 19px;margin:12px 0}
section,article{scroll-margin:92px}h2{font-size:1.35rem;margin-top:32px}h3{font-size:1.08rem;margin:5px 0}p,article div{color:#4b6865}footer,em,article div{font-size:.86rem;font-style:normal}
.tip{border-left:3px solid #91bfae;padding-left:10px;margin-top:8px;font-size:.94rem}footer{color:#106a60;margin-top:8px}article summary{font-size:.9rem}article:target{outline:2px solid teal}
form{position:sticky;top:0;display:flex;gap:8px;align-items:center;background:#f5f7f5;padding:12px 0}input,select{font:inherit;min-width:0;padding:10px 9px;border-radius:10px;border:1px solid #abc8be;color:inherit;background:white}
input{flex:1}output{min-width:3.5em;text-align:right}form a{white-space:nowrap;font-size:.9rem}body>p{font-size:.95rem;margin:14px 2px}
@media(max-width:520px){form a{display:none}select{max-width:39%}input{width:100%}}@media print{form,body>details{display:none}article{break-inside:avoid}header,header p{color:#173c39}}
#goals details{border-top:1px solid #dae5e1;padding:12px 0}#goals p{margin:6px 0 12px}#goals:target{outline:2px solid teal}p.use{font-size:.9rem;color:#236258;margin-block:4px}
.tags{display:flex;align-items:center;flex-wrap:wrap;gap:4px;margin:10px 0}
.tags strong,.tags span{border-radius:6px;background:#ecf4f1;padding:3px 8px;color:#17594f}
.tags strong{background:#155d56;color:#fff;margin-right:5px;font-weight:500}
p.why{color:#193f3a;margin-bottom:6px}article small{display:block;color:#805823;margin:4px 0}
form{flex-wrap:wrap;z-index:1}select{max-width:31%}input{min-width:100px}
@media(max-width:760px){form a{display:none}input{flex:1 0 70%}output{order:1}select{order:2;max-width:100%;width:40%;flex:auto}section,article{scroll-margin:128px}}
</style>
<header id="top"><small>BIPOLAR Q-LOG　 /　 W5.79</small><h1>日々の質問の分類とおすすめ</h1>
<p>23カテゴリ・全264問　｜　関連カテゴリあり """+str(cross)+"""問　｜　主カテゴリ変更 """+str(moved)+"""問</p></header>
<p>各質問を、回答する内容に最も近い主カテゴリに一度だけ掲載しています。関連カテゴリは一緒に探したいテーマを最大2つ選びました。絞り込みではどちらも対象です。関連づけは医学的な因果関係や診断を示しません。定期評価と自作質問は対象外です。</p>
"""+guide+"""<details id="independent"><summary>1問ずつ選ぶときの表示条件</summary>
<p>追加・休止・再開・時間帯の変更は、選んだ1問だけに適用します。「眠れない時間があったか」と「予定で睡眠が限られたか」は、睡眠の長さを問わず回答できます。</p>
<p>次の組では、同じ日に両方が予定されているときだけ、先に答えた内容に応じてもう一方を表示します。先の質問をスキップした日も、残りは単独で回答できます。</p>
<ul><li>普段より短く眠った日 → 睡眠の充足感</li><li>予定外の購入が1点以上 → 購入額</li><li>カフェイン飲料が1杯以上 → 最後に飲んだ時刻</li><li>対処法を試した日 → 役立ち方</li><li>変化に気づいた日 → 変化の内容</li></ul>
<p>「飲まなかった」などは回答として数えます。時刻や点数の集計には含めません。購入額の0円は数値として集計します。</p></details>
<details><summary>過去の統合内容を見る（274問から260問へ）</summary>"""+merger_index(old)+"""</details><details><summary>主カテゴリ別の目次</summary><nav>"""+''.join(links)+"""</nav></details>
<form onsubmit="return false"><input type="search" placeholder="質問文・分類・ID" aria-label="質問を検索"><select aria-label="カテゴリ"><option value="">全カテゴリ</option>"""+options+"""</select><select aria-label="表示範囲"><option value="all">全項目</option><option value="rec">おすすめの質問</option><option value="cross">関連カテゴリあり</option><option value="moved">主カテゴリ変更</option><option value="merge">統合した質問</option><option value="words">質問文を改訂</option><option value="cond">組み合わせで分岐</option></select><output aria-live="polite">264問</output><a href="#top">先頭へ</a></form>
<main>"""+''.join(sections)+"""</main>
<script>
const form=document.querySelector('form'),[term,cat,mode,total]=form.elements
function filter(){
 let count=0
 const words=term.value.normalize('NFKC').trim().toLowerCase().split(/\\s+/)
 for(const section of document.querySelectorAll('section')){
  let n=0
  const rows=section.querySelectorAll('article'),heading=section.querySelector('h2')
  for(const row of rows){
   const text=(heading.firstChild.textContent+' '+row.textContent).normalize('NFKC').toLowerCase()
   row.hidden=(cat.value!==''&&!row.dataset.cats.split(' ').includes(cat.value))||(mode.value!=='all'&&row.dataset[mode.value]!=='1')||!words.every(w=>text.includes(w))
   if(!row.hidden)n++
  }
  heading.querySelector('em').textContent=n===rows.length?n+'問':n+' / '+rows.length+'問'
  section.hidden=!n;count+=n
 }
 total.value=count+'問'
}
if(['#goals','#independent'].includes(location.hash))document.querySelector(location.hash).open=true
form.oninput=filter
filter()
document.addEventListener('click',e=>{if(e.target.closest('a')&&!e.target.closest('form')){form.reset();filter()}})
</script></html>"""
