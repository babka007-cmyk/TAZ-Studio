global.window=global
require('./dist/vendor.js')
const {sample,build,inspect}=require('./dist/core.js'),assert=require('node:assert/strict')
async function check(){
for(const m of ['','Актөбе 🚀','a'.repeat(512)]){
 const request=build(sample,'0.00000001',m)
 assert.deepEqual(inspect(request.uri),request)
 const qr=lib.QR.create(request.uri),n=qr.modules.size,w=(n+8)*6,data=new Uint8ClampedArray(w*w*4).fill(255)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.modules.get(y,x))
 for(let j=0;j<6;j++)for(let i=0;i<6;i++){let pos=4*((6*y+24+j)*w+x*6+24+i);data.fill(0,pos,pos+3)}
 assert.equal(lib.scan(data,w,w).data,request.uri)
}
for(const a of ['','0','-1','0.000000001','01','1e2','21000000.1'])assert.throws(()=>build(sample,a))
for(const suffix of ['&amount=2','&memo=***','&req-extra=1'])assert.throws(()=>inspect(build(sample,'1').uri+suffix))
assert.throws(()=>build(sample,'1','a'.repeat(513)))
assert.throws(()=>build(sample.slice(0,-1)+'q','1'))
assert.throws(()=>build('zs1abc','1'))
console.log('3 URI + QR round trips, 13 rejection tests passed')
}
check()
const {audit}=require('./dist/core.js')
const expected='zcash:'+sample+'?amount=1&memo=VGhpcyBpcyBhIHNpbXBsZSBtZW1vLg'
const ref=build(sample,'1','This is a simple memo.')
assert.equal(ref.uri,expected)
const rows=audit(ref,[expected.replace('=1&','=1.00&'),expected.replace('=1&','=10&'),expected.split('&')[0],expected+'&amount=2'])
assert.deepEqual(rows.map(r=>r.status),['match','changed','changed','invalid'])
assert.deepEqual(rows[1].changed,['amount'])
assert.deepEqual(rows[2].changed,['memo'])
assert(!JSON.stringify(rows).includes(sample))
assert(!JSON.stringify(rows).includes(ref.memo))
console.log('ZIP 321 memo vector, batch comparison and report redaction passed')
