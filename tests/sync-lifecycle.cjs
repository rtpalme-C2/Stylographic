const assert=require('node:assert/strict');
const {fixture,backend,device,clone}=require('./sync-test-harness.cjs');
let passed=0;const test=async(name,fn)=>{await fn();passed++;console.log('PASS '+name);};
(async()=>{
 await test('clean returning device retrieves assistant edit without writing',async()=>{
  const b=backend(),a=await device(b);b.edit(d=>d.pens[0].images=['assistant.jpg']);await a.fire('focus');assert.equal(a.snapshot().pens[0].images[0],'assistant.jpg');assert.equal(b.writes,0);
 });
 await test('two devices and assistant edit combine fields on the same pen',async()=>{
  const b=backend(),a=await device(b),c=await device(b);
  await a.edit("pens[0].location='Home'");await c.edit("pens[0].care.push({id:'c2',date:'1/2/2027',type:'Fill only',ink:'Purple',note:''})");
  b.edit(d=>d.pens[0].images=['assistant.jpg']);await Promise.all([a.flush(),c.flush()]);
  assert.equal(b.data.pens[0].location,'Home');assert.equal(b.data.pens[0].images[0],'assistant.jpg');assert.equal(b.data.pens[0].care.length,2);assert(!a.run('syncConflict'));assert(!c.run('syncConflict'));
  await a.fire('focus');await c.fire('focus');assert.deepEqual(a.snapshot(),b.data);assert.deepEqual(c.snapshot(),b.data);
 });
 await test('concurrent additions to care logs merge by event ID',async()=>{
  const b=backend(),a=await device(b),c=await device(b);await a.edit("pens[0].care.push({id:'a',note:'A'})");await c.edit("pens[0].care.push({id:'b',note:'B'})");await Promise.all([a.flush(),c.flush()]);assert.deepEqual(new Set(b.data.pens[0].care.map(x=>x.id)),new Set(['c1','a','b']));
 });
 await test('same-field conflict does not write until explicit choice',async()=>{
  const b=backend(),a=await device(b),c=await device(b);await a.edit("pens[0].location='Home'");await a.flush();await c.edit("pens[0].location='Office'");await c.flush();
  const writes=b.writes;assert(c.run('syncConflict'));assert.equal(c.run('conflictPlan.conflicts[0].path.at(-1)'),'location');
  c.run('openSyncConflicts()');c.run('resolveSyncConflicts()');assert.equal(b.writes,writes);
  c.doc.getElementById('sync-choice-0').value='mine';c.run('resolveSyncConflicts()');for(let i=0;i<100&&c.run('pendingSave');i++)await Promise.resolve();assert.equal(b.data.pens[0].location,'Office');assert(!c.run('syncConflict'));
 });
 await test('choosing GitHub value preserves other local fields',async()=>{
  const b=backend(),a=await device(b);await a.edit("pens[0].location='Office';pens[0].status='Working'");b.edit(d=>d.pens[0].location='Home');await a.flush();a.run('openSyncConflicts()');a.doc.getElementById('sync-choice-0').value='theirs';a.run('resolveSyncConflicts()');for(let i=0;i<100&&a.run('pendingSave');i++)await Promise.resolve();assert.equal(b.data.pens[0].location,'Home');assert.equal(b.data.pens[0].status,'Working');
 });
 await test('offline edits survive reload and merge after reconnecting',async()=>{
  const b=backend(),a=await device(b);b.mode='network';await a.edit("pens[0].location='Offline edit'");await a.flush();assert([...a.timers.values()].some(x=>x.delay===2000));
  const c=await device(b,{values:a.values,session:a.session});assert.equal(c.snapshot().pens[0].location,'Offline edit');b.mode='ok';b.edit(d=>d.pens[0].images=['new.jpg']);await c.fire('online');assert.equal(b.data.pens[0].location,'Offline edit');assert.equal(b.data.pens[0].images[0],'new.jpg');
 });
 await test('closed-tab pending copy is recovered in a fresh session',async()=>{
  const b=backend(),a=await device(b);b.mode='network';await a.edit("pens[0].location='Saved pending'");await a.flush();
  // A different clean tab replaced only the shared cache; the pending slot survives.
  a.values.set('stylographic_local',JSON.stringify({...fixture(),_sync:{dirty:false,baseSHA:b.sha(),baseData:fixture()}}));
  b.mode='ok';const c=await device(b,{values:a.values});assert.equal(c.snapshot().pens[0].location,'Saved pending');assert.equal(b.data.pens[0].location,'Saved pending');
 });
 await test('legacy cache recovers historical baseline automatically',async()=>{
  const b=backend(),old=clone(b.data),sha=b.sha();b.edit(d=>{d.pens[0].images=['fixed.jpg'];d.inks.push({id:'i1',name:'New ink'});});
  old.pens[0].location='Legacy local edit';const a=await device(b,{raw:old,legacy:true,sha});assert.equal(b.data.pens[0].location,'Legacy local edit');assert.equal(b.data.pens[0].images[0],'fixed.jpg');assert.equal(a.snapshot().inks.length,1);assert(!a.run('syncConflict'));
 });
 await test('unknown legacy baseline never guesses or overwrites GitHub',async()=>{
  const b=backend(),old=fixture();old.pens[0].location='Unknown change';const a=await device(b,{raw:old,legacy:true,sha:''});assert(a.run('syncConflict'));assert.equal(b.writes,0);assert.equal(a.snapshot().pens[0].location,'Unknown change');
 });
 await test('SHA race refetches and retains assistant update',async()=>{
  const b=backend(),a=await device(b);await a.edit("pens[0].location='Home'");b.beforePUT=()=>b.edit(d=>d.pens[0].images=['racing-assistant.jpg']);await a.flush();assert.equal(b.attempts,2);assert.equal(b.data.pens[0].images[0],'racing-assistant.jpg');assert.equal(b.data.pens[0].location,'Home');
 });
 await test('lost save response retries without duplicate care entries',async()=>{
  const b=backend(),a=await device(b);await a.edit("pens[0].care.push({id:'once',note:'Only once'})");b.mode='lost-response';await a.flush();assert(a.run('localDirty'));await a.flush();assert.equal(b.data.pens[0].care.filter(x=>x.id==='once').length,1);assert.equal(b.writes,1);assert(!a.run('localDirty'));
 });
 await test('edits during a PUT survive the acknowledgement',async()=>{
  const b=backend(),a=await device(b);await a.edit("pens[0].location='Home'");b.afterPUT=()=>a.edit("pens[0].status='Working'");await a.flush();assert.equal(a.snapshot().pens[0].status,'Working');await a.flush();assert.equal(b.data.pens[0].status,'Working');assert.equal(b.data.pens[0].location,'Home');
 });
 await test('open edit forms defer background refresh without losing input',async()=>{
  const b=backend(),a=await device(b);a.els.get('modal-root').innerHTML='editing form';b.edit(d=>d.pens[0].location='Elsewhere');const reads=b.reads;await a.fire('focus');assert.equal(b.reads,reads);assert.equal(a.snapshot().pens[0].location,'Case 1');a.els.get('modal-root').innerHTML='';await a.fire('focus');assert.equal(a.snapshot().pens[0].location,'Elsewhere');
 });
 await test('form opened during PUT does not detach the edited record',async()=>{
  const b=backend(),a=await device(b);await a.edit("pens[0].status='Working'");b.afterPUT=()=>{a.els.get('modal-root').innerHTML='editing form';};await a.flush();await a.edit("pens[0].location='Form edit'");a.els.get('modal-root').innerHTML='';await a.flush();assert.equal(b.data.pens[0].location,'Form edit');assert.equal(b.data.pens[0].status,'Working');
 });
 await test('delete versus concurrent edit requires a choice',async()=>{
  const b=backend(),a=await device(b);await a.edit('pens=[]');b.edit(d=>d.pens[0].location='Changed elsewhere');await a.flush();assert(a.run('syncConflict'));assert.equal(b.writes,0);assert.equal(b.data.pens.length,1);
 });
 await test('primitive arrays conflict rather than inventing a combined value',async()=>{
  const b=backend(),a=await device(b);await a.edit("pens[0].images=['local.jpg']");b.edit(d=>d.pens[0].images=['remote.jpg']);await a.flush();assert(a.run('syncConflict'));assert.equal(b.writes,0);
 });
 await test('unknown root and record metadata survives saves',async()=>{
  const b=backend();b.data.extra={saved:'yes'};b.data.pens[0].custom='keep';b.history.set(b.sha(),clone(b.data));const a=await device(b);await a.edit("pens[0].location='Home'");b.edit(d=>d.extra.newField='assistant');await a.flush();assert.equal(b.data.extra.newField,'assistant');assert.equal(b.data.extra.saved,'yes');assert.equal(b.data.pens[0].custom,'keep');
 });
 for(const mode of ['401','403','404','500','network','invalid','newer'])await test(mode+' never replaces data or writes on failed read',async()=>{
  const b=backend(),a=await device(b);b.mode=mode;await a.edit("pens[0].location='Keep me'");await a.flush();assert.equal(b.writes,0);assert.equal(a.snapshot().pens[0].location,'Keep me');assert(a.run('localDirty'));
 });
 await test('empty GitHub response does not clear local data',async()=>{
  const b=backend(),a=await device(b);b.commit({_version:3,pens:[],inks:[],accessories:[],journal:[]});await a.flush();assert.equal(a.snapshot().pens.length,1);assert.equal(b.writes,0);
 });
 await test('bulk record-loss guard blocks a suspicious deletion',async()=>{
  const data=fixture();data.pens=Array.from({length:10},(_,i)=>({...clone(data.pens[0]),id:'p'+i}));const b=backend(data),a=await device(b);await a.edit('pens=pens.slice(0,1)');await a.flush();assert.equal(b.writes,0);assert.equal(b.data.pens.length,10);
 });
 await test('storage failure prevents a write before pending work is durable',async()=>{
  const b=backend(),a=await device(b);a.state.storageFail=true;await a.edit("pens[0].location='Keep in memory'");await a.flush();assert.equal(b.writes,0);assert(a.run('cacheFailed'));assert.equal(a.snapshot().pens[0].location,'Keep in memory');
 });
 await test('background poll skips hidden tabs and open dialogs',async()=>{
  const b=backend(),a=await device(b);let reads=b.reads;a.doc.visibilityState='hidden';await a.run('requestInventoryRefresh()');assert.equal(b.reads,reads);a.doc.visibilityState='visible';a.els.get('sync-tools').open=true;await a.run('requestInventoryRefresh()');assert.equal(b.reads,reads);a.els.get('sync-tools').open=false;await a.run('requestInventoryRefresh()');assert.equal(b.reads,reads+1);
 });
 await test('multiple closed-tab pending copies are drained without losing either edit',async()=>{
  const b=backend(),shared=new Map(),a=await device(b,{values:shared}),c=await device(b,{values:shared});b.mode='network';await a.edit("pens[0].location='Pending A'");await c.edit("pens[0].status='Working'");await Promise.all([a.flush(),c.flush()]);b.mode='ok';const d=await device(b,{values:shared});await d.flush();await d.flush();assert.equal(b.data.pens[0].location,'Pending A');assert.equal(b.data.pens[0].status,'Working');assert.equal([...shared.keys()].filter(k=>k.startsWith('stylographic_pending_')).length,0);
 });
 await test('same care entry can merge independent ink and note edits',async()=>{
  const b=backend(),a=await device(b);await a.edit("pens[0].care[0].ink='Purple'");b.edit(d=>d.pens[0].care[0].note='Assistant note');await a.flush();assert.equal(b.data.pens[0].care[0].ink,'Purple');assert.equal(b.data.pens[0].care[0].note,'Assistant note');
 });
 await test('delete/edit conflict can explicitly restore the remote record',async()=>{
  const b=backend(),a=await device(b);await a.edit('pens=[]');b.edit(d=>d.pens[0].location='Updated');await a.flush();a.run('openSyncConflicts()');a.doc.getElementById('sync-choice-0').value='theirs';a.run('resolveSyncConflicts()');for(let i=0;i<100&&a.run('pendingSave');i++)await Promise.resolve();assert.equal(a.snapshot().pens[0].location,'Updated');assert(!a.run('syncConflict'));assert.equal(b.writes,0);
 });
 await test('root metadata conflicts render and resolve safely',async()=>{
  const b=backend(),a=await device(b);await a.edit("rootMetadata.collectionNote='Local note'");b.edit(d=>d.collectionNote='Remote note');await a.flush();assert(a.run('syncConflict'));a.run('openSyncConflicts()');a.doc.getElementById('sync-choice-0').value='mine';a.run('resolveSyncConflicts()');for(let i=0;i<100&&a.run('pendingSave');i++)await Promise.resolve();assert.equal(b.data.collectionNote,'Local note');
 });
 await test('overlapping in-flight edit becomes a specific conflict, not a lost edit',async()=>{
  const b=backend(),a=await device(b);await a.edit("pens[0].status='Working'");b.edit(d=>d.pens[0].images=['Assistant image']);b.afterPUT=()=>a.edit("pens[0].images=['New local image']");await a.flush();assert(a.run('syncConflict'));assert.equal(a.run('conflictPlan.conflicts[0].path.at(-1)'),'images');assert.equal(a.snapshot().pens[0].images[0],'New local image');assert.equal(b.data.pens[0].images[0],'Assistant image');
 });
 console.log('Completed '+passed+' lifecycle scenarios.');
})().catch(e=>{console.error(e);process.exitCode=1;});
