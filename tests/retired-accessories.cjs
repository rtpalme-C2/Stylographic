const assert=require('node:assert/strict');
const {backend,device,fixture}=require('./sync-test-harness.cjs');
(async()=>{
 const data=fixture();data.inks=[{id:'i1',name:'Example',status:'Resting',purchase:5,retail:7}];data.accessories=[{id:'a1',name:'Archived item',purchase:999,retail:9999,status:'Active'}];data.journal=[{id:'j1',date:'1/1/2027',note:'Historical note',accessory:'Archived item'}];
 const b=backend(data),d=await device(b);await d.flush();
 d.run('renderSummary()');const html=d.els.get('tab-content').innerHTML;
 assert(!html.includes('Accessories'));assert(html.includes('$15'));assert(html.includes('$27'));assert(!html.includes('$999'));
 d.run('showAddJournal()');assert(!d.els.get('modal-root').innerHTML.includes('f-accessory'));
 d.run("showEditJournal('j1')");assert(!d.els.get('modal-root').innerHTML.includes('f-accessory'));
 d.run('closeModal()');await d.edit("pens[0].location='Case 2'");await d.flush();
 assert.deepEqual(b.data.accessories,data.accessories);assert.equal(b.data.journal[0].accessory,'Archived item');
 console.log('PASS summary excludes archived costs; journal forms omit accessory input; pen save preserves accessory records and journal history.');
})().catch(e=>{console.error(e);process.exit(1)});
