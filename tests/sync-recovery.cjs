const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','stylographic-inventory.html'),'utf8');
const script=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)][0][1];
const inv=(name='Current')=>({_version:3,pens:[{id:'testpen',maker:'Example',model:name,nib_size:'Fine',nib_type:'Steel',status:'Resting',care:[],images:[],purchase:10,retail:20}],inks:[],accessories:[],journal:[]});
function element(id){return {id,textContent:'',innerHTML:'',hidden:false,disabled:false,checked:false,open:false,style:{},value:'',className:'',setAttribute(){},removeAttribute(){},classList:{add(){},remove(){},contains(){return false;}},addEventListener(){},showModal(){this.open=true;},close(){this.open=false;},focus(){},click(){},querySelectorAll(){return[];}};}
async function setup({legacy=true,token=true}={}){
 const values=new Map(),els=new Map(),downloads=[];let timer=0;
 const local=inv(legacy?'Legacy':'Current');
 if(!legacy)local._sync={dirty:false,baseSHA:'sha1',baseData:inv()};
 values.set('stylographic_local',JSON.stringify(local));values.set('other_app_local','untouched');values.set('stylographic_anthropic_key','ai-key');if(token)values.set('stylographic_gh_pat','test-token');
 const state={mode:'ok',writes:0,gets:0,storageFail:false,backupFail:false,confirm:true};
 const document={getElementById(id){if(!els.has(id))els.set(id,element(id));return els.get(id);},createElement(){return element('download');},querySelectorAll(){return[];},addEventListener(){},documentElement:{style:{}},body:{style:{}}};
 for(const id of ['sync-tools','sync-recovery'])document.getElementById(id);
 const c=vm.createContext({AbortController,document,window:{addEventListener(){}},localStorage:{getItem:k=>values.get(k)??null,setItem(k,v){if(state.storageFail&&k==='stylographic_local')throw Error('Storage full');values.set(k,String(v));},removeItem:k=>values.delete(k)},URL:{createObjectURL(blob){if(state.backupFail)throw Error('Download unavailable');downloads.push(blob);return'blob:test';},revokeObjectURL(){}},Blob,TextDecoder,Uint8Array,atob,btoa,console,Date,confirm:()=>state.confirm,alert(){},setTimeout:()=>++timer,clearTimeout(){},setInterval:()=>1,clearInterval(){},requestAnimationFrame(){},location:{reload(){throw Error('Unexpected page reload');}},fetch:async(url,opts={})=>{
  if(opts.method==='PUT'){state.writes++;return{ok:true,json:async()=>({content:{sha:'sha2'}})};}
  state.gets++;if(state.mode==='network')throw Error('Offline');if(['401','403','404'].includes(state.mode))return{ok:false,status:Number(state.mode)};
  if(state.mode==='malformed')return{ok:true,json:async()=>{throw Error('Invalid JSON');}};
  const data=state.mode==='newer'?{...inv(),_version:99}:state.mode==='empty'?{_version:3,pens:[],inks:[],accessories:[],journal:[]}:state.mode==='invalid'?{_version:3,pens:[{}],inks:[],accessories:[],journal:[]}:inv();
  return{ok:true,json:async()=>({sha:'sha1',encoding:'base64',content:Buffer.from(JSON.stringify(data)).toString('base64')})};
 }});
 vm.runInContext(script,c);const run=code=>vm.runInContext(code,c);
 for(let i=0;i<20&&run('pendingSave');i++)await Promise.resolve();
 run('render=function(){}');return{run,values,els,downloads,state,document};
}
async function prepare(t){t.run('resetLocalData()');assert(t.els.get('sync-recovery').open);assert(t.els.get('recovery-reload').disabled);t.run('downloadRecoveryBackup()');assert(t.downloads.length);const data=JSON.parse(await t.downloads.at(-1).text());assert(!data._sync);assert(!JSON.stringify(data).includes('test-token'));t.els.get('recovery-confirm').checked=true;t.run('updateRecoveryButton()');assert(!t.els.get('recovery-reload').disabled);return data;}
(async()=>{
 let checks=0;
 {
  const t=await setup();assert.equal(t.els.get('sync-label').textContent,'Needs Attention');assert.equal(t.state.writes,0);const data=await prepare(t);assert.equal(data.pens[0].model,'Legacy');await t.run('reloadFromGitHubBackup()');
  const saved=JSON.parse(t.values.get('stylographic_local'));assert.equal(saved.pens[0].model,'Current');assert.equal(saved._sync.dirty,false);assert.equal(saved._sync.baseSHA,'sha1');assert.equal(t.values.get('stylographic_gh_pat'),'test-token');assert.equal(t.values.get('stylographic_anthropic_key'),'ai-key');assert.equal(t.values.get('other_app_local'),'untouched');assert.equal(t.state.writes,0);assert(!t.els.get('sync-recovery').open);checks++;
 }
 for(const mode of ['network','401','403','404','malformed','invalid','newer','empty','storage']){
  const t=await setup();await prepare(t);const before=t.values.get('stylographic_local');if(mode==='storage')t.state.storageFail=true;else t.state.mode=mode;
  await t.run('reloadFromGitHubBackup()');assert.equal(t.values.get('stylographic_local'),before,mode);assert.equal(t.run('snapshot().pens[0].model'),'Legacy');assert.equal(t.values.get('stylographic_gh_pat'),'test-token');assert.equal(t.state.writes,0);assert(t.els.get('sync-recovery').open);assert(t.els.get('recovery-message').textContent.includes('unchanged'));checks++;
 }
 {
  const t=await setup();t.run('resetLocalData()');const before=t.values.get('stylographic_local');await t.run('reloadFromGitHubBackup()');assert.equal(t.values.get('stylographic_local'),before);assert.equal(t.state.writes,0);t.run('closeSyncRecovery()');assert(!t.els.get('sync-recovery').open);checks++;
 }
 {
  const t=await setup();await prepare(t);const before=t.state.gets;t.run("pens[0].model='Unsaved edit'");await t.run('reloadFromGitHubBackup()');assert.equal(t.state.gets,before);assert.equal(t.run('snapshot().pens[0].model'),'Unsaved edit');assert(t.els.get('recovery-reload').disabled);checks++;
 }
 {
  const t=await setup();t.run('resetLocalData()');t.state.backupFail=true;t.run('downloadRecoveryBackup()');assert(t.els.get('recovery-reload').disabled);assert(t.els.get('recovery-confirm').disabled);assert.equal(t.state.writes,0);checks++;
 }
 {
  const t=await setup({token:false});assert(t.els.get('sync-now').hidden);assert(t.els.get('btn-reset').disabled);t.run('resetLocalData()');assert(!t.els.get('sync-recovery').open);assert.equal(t.state.gets,0);checks++;
 }
 {
  const t=await setup();await prepare(t);t.run('pendingSave=true');const gets=t.state.gets;await t.run('reloadFromGitHubBackup()');assert.equal(t.state.gets,gets);assert.equal(t.state.writes,0);checks++;
 }
 {
  const t=await setup({legacy:false});assert.equal(t.els.get('sync-label').textContent,'Synced');assert(t.els.get('sync-alert').hidden);t.run("pens[0].model='Edited';localDirty=true");await t.run('syncFromGitHub()');assert.equal(t.state.writes,1);assert.equal(t.els.get('sync-label').textContent,'Saved');checks++;
 }
 console.log('PASS: '+checks+' functional scenarios. Recovery makes zero GitHub writes; normal edits still save.');
})().catch(e=>{console.error(e);process.exitCode=1;});
