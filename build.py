import base64,re,json,sys,hashlib,collections
from pathlib import Path
p=Path('src/questions.json')
if len(sys.argv)>1:
 raw=Path(sys.argv[1]).read_bytes()
 assert hashlib.sha256(raw).hexdigest()=='c7b67f28d73635ad9d333fe34f9b4d3214500c6bd3a57c497991ea60e4e14ce3'
 d=json.loads(re.search(r'const D=(.*);',raw.decode())[1])
 a=[{k:x[k] for k in ['id','question','category','answer','timing','values','options','condition','confirm_export','s02_id','entry']} for x in d['questions'] if x['decision']!='保留']
 p.write_text(json.dumps(a,ensure_ascii=False,indent=1)+'\n')
# Keep the original S03-B import reproducible and append new IDs independently.
a=json.loads(p.read_text())
assert len(a)==273
a.extend(json.loads(Path('src/daily-additions.json').read_text()))
ids={x['id'] for x in a}
assert len(ids)==len(a)==277 and sum(bool(q['condition']) for q in a)==12
assert all(not q['condition'] or q['condition']['parent'] in ids for q in a)
# Single-level conditions only. A parent depending on a child or another
# parent would require transitive invalidation and a different counting rule.
roots={x['id'] for x in a if not x['condition']}
assert all(not x['condition'] or x['condition']['parent'] in roots for x in a)
# Keep S03-B intact. Use the same Web labels in the UI and exports.
none_labels={
 'AC12':('主な活動は特になかった','I had no main activity today'),
 'EX06':('運動はしなかった','I didn’t exercise'),
 'ST02':('負担を感じる場面はなかった','No situation felt stressful'),
 'CP02':('この中に試したものはない','I didn’t try any of the listed methods'),
}
for q in a:
 if q['id'] not in none_labels:continue
 option,=[o for o in q['options'] if o['code']=='none']
 for lang,label in zip(('ja','en'),none_labels[q['id']]):
  assert q['values'][lang]=='／'.join(o[lang] for o in q['options'])
  option[lang]=label
  q['values'][lang]='／'.join(o[lang] for o in q['options'])
# Web-only composite prompt. Leave the S03-B source and manual entries intact.
assert 'SL21' not in ids
i=next(i for i,q in enumerate(a) if q['id']=='SL01')
a.insert(i+1,{**a[i], 'id':'SL21', 'entry':False, 's02_id':None,
 'question':{'ja':'就寝時刻と起床時刻は何時ですか？（睡眠時間を自動計算）',
             'en':'When did you go to bed and wake up? (Automatic sleep duration)'},
 'values':{'ja':'就寝時刻と起床時刻から計算した時間の目安','en':'Estimated duration from bedtime to wake time'}})
def read(s):return Path('src/'+s).read_text()
import runpy,copy
diary=runpy.run_path('src/diary.py')
diary['revise'](a)
previous=copy.deepcopy(a)
legacy=diary['consolidate'](a)
# Original import flags predate separate summary/detail exports. Text is checked at output.
for q in a+legacy:q['confirm_export']=q['id'] in {'IM08','IM09','FI02'}
# Apply only to active diary prompts. Keep the import, retired items and scales intact.
diary['apply_recall'](a,json.loads(read('recall.json')))
# The original category labels form a bilingual dictionary. Never infer
# current membership from the identifier or change it to move a prompt.
labels={q['id'][:2]:q['category'] for q in previous}
assert len(labels)==23
by_id={q['id']:q for q in a}
why={}
for line in read('categories.txt').splitlines():
 if not line or line.startswith('#'):continue
 keys,reason=line.split('|')
 ident,primary,*related=keys.split()
 assert ident in by_id and ident not in why and reason.strip(),line
 assert len(related)<=2 and len({primary,*related})==1+len(related),line
 assert {primary,*related}<=labels.keys(),line
 by_id[ident].update(category=labels[primary],primary_category=primary,related_categories=related)
 why[ident]=reason.strip()
assert why.keys()==by_id.keys(),by_id.keys()-why.keys()
assert {q['primary_category'] for q in a}==labels.keys()
# A topic may contain either prompt on its own. Keep a pair in reading
# order when both prompts are included in the same subgroup.
topics=json.loads(read('topics.json'))
assert len({t['key'] for t in topics})==len(topics)
for topic in topics:
 assert re.fullmatch('[a-z]+',topic['key']) and topic['reason']
 assert len(topic['title'])==len(topic['hint'])==2 and topic['groups']
 seen=set()
 for ja,en,keys in topic['groups']:
  ids=keys.split()
  assert ja and en and ids and ' '.join(ids)==keys
  for i,key in enumerate(ids):
   assert key in by_id and key not in seen,(topic['key'],key)
   condition=by_id[key]['condition']
   assert not condition or condition['parent'] not in ids[i:],key
   seen.add(key)
art=runpy.run_path('src/landscape.py')['artwork']()
# Keep developer checklists, timing exercises and contract export out of the deployable page.
def scripts(dev):
 parts=[]
 for module in ('contract','recommend','trend-labels','review','compare','report','pdf','pdf-charts','pdf-summary','pdf-viewer','checks','periodic','scale-guide','scale-schedule','sleep','diary','demo','app'):
  if not dev and module=='checks':continue
  code=read(module+'.js')
  if module=='app':
   code=re.sub(r'/\*DEV\*/(.*?)/\*END\*/',r'\1' if dev else '',code,flags=re.S)
   assert '/*DEV*/' not in code and '/*END*/' not in code
   code="\n".join(line.rstrip() for line in code.split("\n"))
  parts.append(code)
 return '\n'.join(parts)
def tab_icon(mode):
 data=Path('src/icons/tab-'+mode+'.png').read_bytes()
 return 'data:image/png;base64,'+base64.b64encode(data).decode('ascii')

def template(dev):
 shell=read('shell.html').replace('@LIGHT_ICON@',tab_icon('light')).replace('@DARK_ICON@',tab_icon('dark'))
 return shell.replace('@CSS@',read('style.css')+(read('checks.css') if dev else '')+art+read('theme.css')).replace('@JS@',scripts(dev)).replace('@DATA@',json.dumps(a,ensure_ascii=False,separators=(',',':')))
def render(dev):
 html=template(dev)
 license_text=Path('LICENSE').read_text(encoding='utf-8').strip()
 assert license_text and '</script' not in license_text.lower()
 html=html.replace('@LICENSE@',json.dumps(license_text,ensure_ascii=False))
 html=html.replace('@TOPICS@',json.dumps([{k:v for k,v in t.items() if k!='reason'} for t in topics],ensure_ascii=False,separators=(',',':')))
 html=html.replace('@CATEGORIES@',json.dumps(labels,ensure_ascii=False,separators=(',',':')))
 html=html.replace('@LEGACY@',json.dumps(legacy,ensure_ascii=False,separators=(',',':')))
 assert html.count('@SCALES@')==1 and '</script' not in scales.lower()
 return html.replace('@SCALES@',json.dumps(bundle,ensure_ascii=False,separators=(',',':')))
# Licensed questionnaires are separate from the editable diary bank.
scales=read('scales.json')
assert hashlib.sha256(scales.encode()).hexdigest()=='787b546c1df8d906e0726c11edffb833c9f5726215c284b05c84c4b509911766', 'Verify source edition and scoring before updating questionnaires'
# Separate source, version and CC attribution. Do not inherit DC/TMD metadata.
dmx=read('dmx12-2020.json')
assert hashlib.sha256(dmx.encode()).hexdigest()=='fe329efabe610e483104d23ea72fae33368eee2a5006746ac0d42166d541d636', 'Verify DMX-12 against Figures A1 and A2 before updating'
bundle=json.loads(scales)
bundle['forms']['dmx12']=json.loads(dmx)
bds=read('bdsx-2016.json')
assert hashlib.sha256(bds.encode()).hexdigest()=='87b92658d9cbe210ca925ec785930a0a6b0b438d7e3d39acf453b6459aa2b0a5', 'Check BDSx Table 2, translation revision and domain keys'
bundle['forms']['bdsx']=json.loads(bds)
assert '</script' not in dmx.lower()+bds.lower()
release=render(False)
assert all(x not in release for x in ('openChecks','bootTrial','downloadContract','deviceChecks','trialBar','questionContract','planKeep'))
# Only the hosted shortcut uses separate files. Both tab icons stay in the HTML.
for root in (Path('docs'),Path('.dev')):
 (root/'icons').mkdir(parents=True,exist_ok=True)
 (root/'site.webmanifest').write_bytes(Path('src/site.webmanifest').read_bytes())
 for filename in ('apple-touch-icon.png','icon-192.png','icon-512.png','maskable-512.png'):
  (root/'icons'/filename).write_bytes((Path('src/icons')/filename).read_bytes())
Path('docs/.nojekyll').write_text('\n')
Path('docs/index.html').write_text(release)
Path('.dev/index.html').write_text(render(True))
Path('.dev/questions.html').write_text(diary['review_page'](previous,a,labels,why,topics))
