const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync(process.env.STYLO_HTML||require('node:path').join(__dirname,'..','stylographic-inventory.html'),'utf8');
const fn=html.match(/function syncPillWidths\(\)\{[\s\S]*?\n\}/)[0];
for(const count of [0,3,4]){
 const buttons=Array.from({length:count},()=>({style:{width:'999px'},get scrollWidth(){throw Error('Must not measure full-row Add button');}}));
 const ctx={document:{querySelectorAll:()=>buttons}};vm.createContext(ctx);vm.runInContext(fn+';syncPillWidths();syncPillWidths();',ctx);
 assert(buttons.every(b=>b.style.width===''));
}
console.log('PASS: empty toolbar, three-button ink/accessory toolbar and four-button pen toolbar clear fixed widths on repeated renders/resizes.');
