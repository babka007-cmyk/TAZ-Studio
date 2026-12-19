const $=id=>document.getElementById(id)
let reading=false,current,revision=0
const form=()=>build($('addr').value.trim(),$('amt').value.trim().replace(',','.'),$('memo').value)
function invalid(msg){
 current=null;$('ticket').hidden=true;$('error').hidden=false;$('error').textContent=msg
 $('status').textContent='● Проверь данные';$('report').hidden=true
}
function update(){
 if(typeof refreshBatch==="function")refreshBatch()
 revision++
 $('copy').textContent='Копировать ссылку'
 $('count').textContent=bytes($('memo').value).length+' / 512 байт'
 $('note').textContent=$('addr').value.trim()===sample?'Демоадрес из ZIP 321. Замени его своим для получения TAZ.':'Поддерживаются адреса Sapling и Unified сети Testnet.'
 try{
 const r=reading?inspect($('raw').value.trim()):form()
 let result='Нет исходного запроса для сравнения'
 if(reading){
 try{
 let base=form(),changed=differences(base,r).map(k=>({address:'адрес',amount:'сумма',memo:'сообщение'})[k])
 result=changed.length?'⚠ Отличия от оригинала — '+changed.join(', '):'✓ Все поля совпадают с оригиналом'
 }catch{}
 $('report').style.background=result.startsWith('✓')?'#edf5e8':'#fff0cf'
 $('report').hidden=false
 $('report').textContent=result+'\n\n'+r.kind+' · '+r.amount+' TAZ\n'+r.address+'\n\nMemo — '+(r.memo||'нет')
 }
 const uri=reading?$('raw').value.trim():r.uri
 lib.QR.toCanvas($('qr'),uri,{scale:8,margin:4,color:{dark:'#092d28'}},e=>{if(e)throw e})
 current=uri;$('link').textContent=uri;$('total').textContent=r.amount+' TAZ'
 $('caption').textContent=r.kind+' · '+r.address.slice(0,13)+'…'+r.address.slice(-7)
 $('status').textContent='● Формат проверен';$('ticket').hidden=false;$('error').hidden=true
 }catch(e){invalid(e.message)}
}
function mode(value){
 if(value&&!reading)$('raw').value=current||''
 reading=value;$('editor').hidden=value;$('reader').hidden=!value
 $('make').classList.toggle('active',!value);$('check').classList.toggle('active',value);update()
}
$('check').onclick=()=>mode(true);$('make').onclick=()=>mode(false)
$('example').onclick=()=>{$('addr').value=sample;$('amt').value='0.025';$('memo').value='Robotics Club · Aktobe';update()}
for(const id of ['addr','amt','memo','raw'])$(id).oninput=update
$('save').onclick=()=>{if(current){const a=document.createElement('a');a.download='TAZ-request.png';a.href=$('qr').toDataURL();a.click()}}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(current);$('copy').textContent='Скопировано ✓'}catch{$('link').parentElement.open=true;const sel=getSelection();sel.selectAllChildren($('link'));$('copy').textContent='Нажми Ctrl+C'}}
$('upload').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 e.target.value='';$('raw').value='';const rev=++revision;invalid('Читаю изображение…')
 try{
 if(file.size>8000000||!['image/png','image/jpeg'].includes(file.type))fail('Выбери PNG или JPG до 8 МБ.')
 const img=await createImageBitmap(file)
 if(rev!==revision){img.close();return}
 const c=document.createElement('canvas'),s=Math.min(1,1800/Math.max(img.width,img.height))
 c.width=img.width*s;c.height=img.height*s
 const ctx=c.getContext('2d');ctx.drawImage(img,0,0,c.width,c.height);img.close()
 const data=lib.scan(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height)
 if(!data)fail('QR-код не найден. Выбери более чёткое изображение.')
 $('raw').value=data.data;update()
 }catch(err){if(rev===revision)invalid(err.message)}
}
$('example').click()
