const candidates=()=> $('batch').value.trim().split(/\r?\n/)
let rows=[]
function refreshBatch(){
 rows=[]
 $('json').disabled=true
 const out=$('results')
 if(!$('batch').value.trim()){out.textContent='';return}
 try{
  const base=form(),lines=candidates()
  if(lines.length>100)fail('За один раз можно проверить до 100 ссылок.')
  rows=audit(base,lines)
  $('json').disabled=false
  const good=rows.filter(x=>x.status==='match').length
  out.textContent='Совпало '+good+' из '+rows.length+'\n'+rows.map(r=>{
   const detail=r.status==='match'?'✓ Совпадает':r.status==='invalid'?'× '+r.reason:
    '⚠ Изменено — '+r.changed.map(k=>({address:'адрес',memo:'сообщение',amount:'сумма'})[k]).join(', ')
   return r.line+'. '+detail
  }).join('\n')
 }catch(e){out.textContent=e.message}
}
$('batch').oninput=refreshBatch
$('demo').onclick=()=>{
 try{
  const r=form()
  $('batch').value=[r.uri,build(r.address,canonical(r.amount)==='0.25'?'0.025':'0.25',r.memo).uri,
   build(r.address,r.amount,r.memo?'':'Test').uri,r.uri+'&amount=1'].join('\n')
  refreshBatch()
 }catch(e){$('results').textContent=e.message}
}
$('json').onclick=()=>{
 if(!rows.length)return
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(rows,null,2)],{type:'application/json'}))
 a.download='taz-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
