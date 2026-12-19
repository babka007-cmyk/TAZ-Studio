// Read a trusted reference followed by candidate URIs, one per line.
global.window=global
require('./dist/vendor.js')
const {audit,inspect}=require('./dist/core.js')
const lines=require('node:fs').readFileSync(0,'utf8').trim().split(/\r?\n/)
try{
 const base=inspect(lines.shift().trim())
 if(!lines.length)throw Error('Missing candidate links')
 const report=audit(base,lines)
 console.log(JSON.stringify(report,null,2))
 if(report.some(r=>r.status!=='match'))process.exitCode=1
}catch(e){console.error('Invalid input. Provide a reference and at least one candidate.');process.exitCode=2}
