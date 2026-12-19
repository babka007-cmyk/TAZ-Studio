// ZIP 321 subset: one testnet recipient, amount, optional UTF-8 memo.
const sample='ztestsapling10yy2ex5dcqkclhc7z7yrnjq2z6feyjad56ptwlfgmy77dmaqqrl9gyhprdx59qgmsnyfska2kez'
const bytes=s=>new TextEncoder().encode(s)
const encode=s=>btoa(String.fromCharCode(...bytes(s))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
function fail(s){throw Error(s)}
function build(address,amount,memo=''){
 const sap=address.startsWith('ztestsapling1'), ua=address.startsWith('utest1')
 if(!sap&&!ua)fail('Нужен адрес Testnet с префиксом ztestsapling1 или utest1.')
 const codec=sap?lib.bech32:lib.bech32m
 try{
  const d=codec.decode(address,1024), n=codec.fromWords(d.words).length
  if(d.prefix!==(sap?'ztestsapling':'utest')||(sap?n!==43:n<48))throw Error()
 }catch{fail('Проверь длину и контрольную сумму адреса. Скопируй его целиком.')}
 if(!/^(0|[1-9]\d{0,7})(\.\d{1,8})?$/.test(amount))fail('Укажи сумму с точностью до 8 знаков после точки.')
 const [whole,fraction='']=amount.split('.')
 const units=BigInt(whole+fraction.padEnd(8,'0'))
 if(!units||units>2100000000000000n)fail('Сумма должна быть больше нуля и не превышать 21 млн TAZ.')
 if(bytes(memo).length>512)fail('Сообщение длиннее 512 байт.')
 return {address,amount,memo,kind:sap?'Sapling':'Unified',uri:'zcash:'+address+'?amount='+amount+(memo?'&memo='+encode(memo):'')}
}
function inspect(uri){
 const match=/^zcash:([a-z0-9]+)\?([^#\s]+)$/.exec(uri)
 if(!match)fail('Ожидается zcash:адрес?amount=сумма и необязательное поле memo.')
 let p=new Map()
 for(const item of match[2].split('&')){
  const pair=item.split('='),k=pair[0]
  if(pair.length!==2||!['amount','memo'].includes(k)||p.has(k))fail('Лишний или повторяющийся параметр. Поддерживаются только amount и memo.')
  p.set(k,pair[1])
 }
 let memo=''
 if(p.has('memo')){
  const s=p.get('memo')
  try{
   if(!/^[\w-]{1,683}$/.test(s))throw Error()
   memo=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0)))
   if(encode(memo)!==s)throw Error()
  }catch{fail('Некорректная кодировка memo. Нужен текст UTF-8 в Base64URL.')}
 }
 return build(match[1],p.get('amount'),memo)
}
if(typeof module!=='undefined')module.exports={sample,build,inspect}

// Compare decimal amounts without floating point rounding.
function canonical(x){return x.includes('.')?x.replace(/0+$/,'').replace(/\.$/,''):x}
function differences(a,b){
 return ['address','amount','memo'].filter(k=>k==='amount'?canonical(a[k])!==canonical(b[k]):a[k]!==b[k])
}
// Exclude addresses, URIs, amounts and memos from shareable reports.
function audit(base,lines){
 return lines.map((line,i)=>{
  try{
   const changed=differences(base,inspect(line.trim()))
   return {line:i+1,status:changed.length?'changed':'match',changed}
  }catch(e){return {line:i+1,status:'invalid',reason:e.message}}
 })
}
if(typeof module!=='undefined')Object.assign(module.exports,{audit,differences})
