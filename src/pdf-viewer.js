// One private, in-memory document at a time. No uploads and no persistent preview URLs.
let pdfView=null
function releasePdf(){
 if(!pdfView)return
 for(const url of pdfView.urls.values())URL.revokeObjectURL?.(url)
 pdfView=null
 $('print').innerHTML=''
}
function reportKey(r){
 return JSON.stringify([lang,!$('pdfFormat').hidden&&$('pdfMode').value==='detail',r])
}
function currentPdf(r){
 const detailed=!$('pdfFormat').hidden&&$('pdfMode').value==='detail'
 const key=reportKey(r)
 if(pdfView?.key!==key){
  releasePdf()
  pdfView={key,doc:pdfDocument(r,detailed),index:0,urls:new Map()}
 }
 return pdfView
}
function pdfImage(view,i){
 if(!view.urls.has(i)){
  const jpeg=new Blob([view.doc.pageBytes(i)],{type:'image/jpeg'})
  view.urls.set(i,URL.createObjectURL(jpeg))
 }
 return view.urls.get(i)
}
function pdfViewer(expanded=false){
 const {index:i,doc}=pdfView,n=doc.count
 const name=L('ページ','Page'),position=(i+1)+' / '+n
 const pager=n===1?'<span class="paperCount" role="status" aria-atomic="true">A4</span>':
  btn(I('back',18),'changePdfPage(-1)','ic','aria-label="'+L('前のページ','Previous page')+'" '+(!i?'disabled':''))+
  '<span class="paperCount" aria-live="polite">'+position+'</span>'+
  btn(I('next',18),'changePdfPage(1)','ic','aria-label="'+L('次のページ','Next page')+'" '+(i===n-1?'disabled':''))
 const expand=expanded?btn(L('拡大','Zoom in'),'zoomPdf()','link','id="pdfZoom" aria-pressed="false"'):
  btn(I('search',17)+L('拡大表示','Expand'),'expandPdf()','link','aria-haspopup="dialog"')
 const label=n===1?L('診察用レポート','Appointment report'):name+' '+position,body=E(doc.reading(i))
 const picture='<img width="1588" height="2246" src="'+E(pdfImage(pdfView,i))+'" alt="'+label+'" onerror="pdfImageError(this)">'
 const transcript='<details class="paperText"><summary>'+L('このページをテキストで読む','Read this page as text')+'</summary><div>'+body+'</div></details>'
 return '<div class="paperBar"><div class="paperNav">'+pager+'</div>'+expand+'</div>'+
  (expanded?'<div id="paperScroll" tabindex="0" role="region" aria-label="'+label+'">'+picture+transcript+'</div>':
   '<button class="paperSheet" type="button" aria-haspopup="dialog" onclick="expandPdf()" aria-label="'+L('拡大表示','Expand')+' · '+label+'">'+picture+'</button>'+transcript)
}
function pdfImageError(img){
 if(img.isConnected&&pdfView&&[...pdfView.urls.values()].includes(img.getAttribute('src')))reportFailure()
}
function reportFailure(error){
 const expanded=$('sheet').open&&$('expandedPdf')
 releasePdf()
 $('print').innerHTML=''
 $('pdf').disabled=$('printButton').disabled=true
 if(expanded)closeSheet()
 const message=error?.message==='Report exceeds 120 pages'?
  L('120ページを超えています。期間を短くするか、項目を減らしてください。','Over 120 pages. Shorten the period or select fewer items.'):
  L('プレビューを作成できないため、保存と印刷を停止しました。期間を短くするか、項目を減らしてください。','Saving and printing are unavailable because the preview failed. Try a shorter period or fewer items.')
 $('preview').innerHTML='<div class="pdfError"><p role="alert">'+message+'</p>'+
  btn(L('再試行','Retry'),'reportPreview()','outline')+'</div>'
}
function showReportPdf(r){
 try{
  currentPdf(r)
  $('preview').innerHTML=pdfViewer()
  $('pdf').disabled=$('printButton').disabled=false
 }catch(error){reportFailure(error)}
}
// Every output must match the last successfully previewed document.
function readyPdf(approvedView=null){
 if(tab!==3||!pdfView||$('pdf').disabled||$('printButton').disabled)return null
 const snapshot=reportSnapshot()
 if(pdfView.key!==reportKey(snapshot)){reportFailure();return null}
 // One confirmation per export. Reuse it only for the same print operation and preview.
 if(approvedView!==pdfView&&!approveReport(snapshot,!$('pdfFormat').hidden&&$('pdfMode').value==='detail'))return null
 return pdfView
}
function expandPdf(){
 if(!pdfView)return
 try{modal(L('PDFプレビュー','PDF preview'),'<div id="expandedPdf">'+pdfViewer(true)+'</div>')}
 catch(error){reportFailure(error)}
}
function zoomPdf(){
 const button=$('pdfZoom'),zoomed=$('paperScroll').classList.toggle('magnified')
 button.setAttribute('aria-pressed',String(zoomed))
 button.textContent=zoomed?L('幅に合わせる','Fit width'):L('拡大','Zoom in')
}
function changePdfPage(delta){
 if(!pdfView)return
 const next=pdfView.index+delta
 if(next<0||next>=pdfView.doc.count)return
 const expanded=$('expandedPdf'),zoomed=$('paperScroll')?.classList?.contains('magnified')
 const viewer=expanded||$('preview')
 const keyboard=viewer.contains?.(document.activeElement)
 const reading=viewer.querySelector?.('.paperText')?.open
 try{
  pdfImage(pdfView,next)
  pdfView.index=next
  $('preview').innerHTML=pdfViewer()
  if(expanded){expanded.innerHTML=pdfViewer(true);if(zoomed)zoomPdf()}
  if(reading)viewer.querySelector('.paperText').open=true
  if(keyboard){
   const controls=viewer.querySelectorAll('.paperNav button')
   const target=controls[delta>0?1:0]
   ;(target.disabled?controls[delta>0?0:1]:target).focus({preventScroll:true})
  }
 }catch(error){reportFailure(error)}
}
function prepareReportPrint(approvedView=null){
 const host=$('print')
 try{
  const view=readyPdf(approvedView)
  if(!view){host.innerHTML='';return}
  if(!host.firstElementChild){
   host.innerHTML=Array.from({length:view.doc.count},(_,i)=>
    '<img class="printPaper" src="'+E(pdfImage(view,i))+'" alt="'+(i+1)+'" onerror="pdfImageError(this)">').join('')
  }
  return view
 }catch(error){reportFailure(error)}
}
let printing=false,activePrintView=null
async function printReport(){
 if(printing)return
 const view=prepareReportPrint()
 if(!view)return
 printing=true
 try{
  await Promise.all([...$('print').children].map(img=>{
   if(img.decode)return img.decode()
   if(img.complete)return img.naturalWidth?Promise.resolve():Promise.reject()
   return new Promise((resolve,reject)=>{
    img.addEventListener('load',resolve,{once:true})
    img.addEventListener('error',reject,{once:true})
   })
  }))
  if(pdfView===view&&readyPdf(view)===view){
   activePrintView=view
   window.print()
  }
 }catch{if(pdfView===view)reportFailure()}
 finally{printing=false;activePrintView=null}
}
window.onbeforeprint=()=>prepareReportPrint(activePrintView)
window.onafterprint=()=>$('print').innerHTML=''
