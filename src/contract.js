// Stable, locale-independent input constraints for the S03-B built-ins.
// W5.79 is the version of the Web contract, not a clinical scale version.
const contractVersion='W5.79'
const numericTypes=new Map()
for(const [ids,code,ja,en,min=0,max=999999999,step=1] of [
 ['SL01 WK02 RV04','hour','時間','h',0,24,.01],
 ['EN11 CO12 SL06 SL08 SL19 EX02 EX03 EX05 SO02 WK03 DG01 DG02 DG05 CP10 QL02','minute','分','min',0,1440],
 ['RY12 RV01 RV02 RV03','day','日','days',0,7],
 ['AX07 SL07 EX09 FD02','occurrence','回','times'],
 ['CO09 AC01 AC03 AC04 DG04','item','件','items'],['FI03','item','点','items'],
 ['EX04','step','歩','steps'],['FI02','JPY','円','JPY'],['FD06','cup','杯','cups'],
 ['PH12','kg','kg','kg',.01,999999999,.01]
]){
 for(const id of ids.split(' ')){
  if(numericTypes.has(id))throw Error('Duplicate input rule '+id)
  numericTypes.set(id,{kind:'number',unit:{code,ja,en},min,max,step})
 }
}
function inputSpec(q){
 if(q.id==='SL01')return {...numericTypes.get('SL01'),interval:'Optional {bed,wake,minutes} on the same revision. Hours = minutes/60. Local clock, 1..1439 minutes, wake date is entry_date.'}
 if(q.id==='SL21')return {kind:'sleep_interval',unit:{code:'hour',ja:'時間',en:'h'},
  format:'YYYY-MM-DDTHH:mm',wake_date:'entry_date',bed_date:'previous day if bedtime > wake time, else entry_date',
  min_minutes:1,max_minutes:1439,calculation:'local clock difference in minutes'}
 const type=q.answer.ja
 if(q.options.length){
  const kind=({'二択':'binary','5段階':'ordinal','7段階':'ordinal','複数選択':'multiple','単一選択':'single'})[type]
  if(!kind)throw Error('Unknown choice type '+q.id)
  return {kind,codes:q.options.map(o=>o.code),exclusive:q.options.filter(o=>['none','no_action'].includes(o.code)).map(o=>o.code)}
 }
 if(type==='時刻'){
  const spec={kind:'local_datetime',format:'YYYY-MM-DDTHH:mm',latest:'entry_dateT23:59'}
  if(q.id.startsWith('UQ'))return spec
  const sameDay=!['SL04','SL05'].includes(q.id)
  return {...spec,sameDay,earliest:sameDay?'entry_dateT00:00':'previous_dateT00:00'}
 }
 if(type==='自由記述')return {kind:'text',maxUtf16:1000}
 if(q.id.startsWith('UQ')){
  if(type==='時間')return numericTypes.get('EN11')
  if(type==='数値')return {kind:'number',unit:{code:'custom',ja:q.unit,en:q.unit},min:0,max:999999999,step:.01}
 }
 const spec=numericTypes.get(q.id)
 if(!spec)throw Error('Missing numeric type '+q.id)
 return spec
}
