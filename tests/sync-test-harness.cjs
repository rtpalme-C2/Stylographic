const fs=require('node:fs'),vm=require('node:vm');
const clone=x=>JSON.parse(JSON.stringify(x));
const fixture=()=>({_version:3,collectionNote:'keep root metadata',pens:[{id:'p1',model:'Test pen',maker:'Example',status:'Resting',location:'Case 1',nib_size:'Fine',nib_type:'Steel',images:['original.jpg'],care:[{id:'c1',date:'1/1/2027',type:'Fill only',ink:'Blue',note:''}],purchase:10,retail:20}],inks:[],accessories:[],journal:[]});
function backend(data=fixture()){
 const b={data:clone(data),revision:1,history:new Map(),reads:0,writes:0,attempts:0,mode:'ok',beforePUT:null,afterPUT:null};
 b.sha=()=>b.revision.toString(16).padStart(40,'0');b.history.set(b.sha(),clone(b.data));
 b.commit=data=>{b.data=clone(data);b.revision++;b.history.set(b.sha(),clone(b.data));};
 b.edit=fn=>{const d=clone(b.data);fn(d);b.commit(d);};
 b.fetch=async(url,o={})=>{
  if(b.mode==='network')throw Error('Offline');
  const response=(status,body)=>({ok:status>=200&&status<300,status,json:async()=>clone(body)});
  if(['401','403','404','500'].includes(b.mode))return response(Number(b.mode),{});
  if(o.method==='PUT'){
   b.attempts++;if(b.beforePUT){const hook=b.beforePUT;b.beforePUT=null;await hook();}
   const request=JSON.parse(o.body);if(request.sha!==b.sha())return response(409,{});
   const payload=JSON.parse(Buffer.from(request.content,'base64').toString());b.commit(payload);b.writes++;
   if(b.afterPUT){const hook=b.afterPUT;b.afterPUT=null;await hook();}
   if(b.mode==='lost-response'){b.mode='ok';throw Error('Lost response after commit');}
   return response(200,{content:{sha:b.sha()}});
  }
  b.reads++;
  const historic=url.match(/\/git\/blobs\/([a-f0-9]+)$/);
  const data=historic?b.history.get(historic[1]):b.data;
  if(!data)return response(404,{});
  const file={sha:historic?historic[1]:b.sha(),encoding:'base64',content:Buffer.from(JSON.stringify(data)).toString('base64')};
  if(b.mode==='invalid')file.content=Buffer.from('{}').toString('base64');
  if(b.mode==='newer')file.content=Buffer.from(JSON.stringify({...data,_version:99})).toString('base64');
  return response(200,file);
 };
 return b;
}
function element(id){const classes=new Set();return{id,innerHTML:'',textContent:'',style:{},value:'',checked:false,disabled:false,hidden:false,open:false,className:'',attributes:{},setAttribute(k,v){this.attributes[k]=String(v);},removeAttribute(k){delete this.attributes[k];},classList:{add:x=>classes.add(x),remove:x=>classes.delete(x),contains:x=>classes.has(x)},addEventListener(){},showModal(){this.open=true;},close(){this.open=false;},focus(){},click(){}};}
async function device(b,{values=new Map(),session=new Map(),raw,base=clone(b.data),legacy=false,sha=b.sha(),token=true,storageFail=false}={}){
 const els=new Map(),timers=new Map(),events=new Map(),docEvents=new Map(),downloads=[];let id=0;
 const state={storageFail,backupFail:false};
 const storage={get length(){return values.size;},key:i=>[...values.keys()][i]??null,getItem:k=>values.get(k)??null,setItem(k,v){if(state.storageFail)throw Error('Storage full');values.set(k,String(v));},removeItem:k=>values.delete(k)};
 if(!values.has('stylographic_local'))values.set('stylographic_local',JSON.stringify(raw||{...clone(base),...(!legacy?{_sync:{dirty:false,baseSHA:sha,baseData:clone(base)}}:{})}));
 if(token)values.set('stylographic_gh_pat','test-token');
 if(sha)values.set('stylographic_gh_sha',sha);
 const doc={visibilityState:'visible',getElementById(k){if(!els.has(k))els.set(k,element(k));return els.get(k);},createElement:()=>element('anchor'),querySelectorAll:()=>[],addEventListener:(k,fn)=>docEvents.set(k,fn),documentElement:{style:{}},body:{style:{}}};
 for(const id of ['sync-tools','sync-conflicts','sync-recovery'])doc.getElementById(id);
 const ctx=vm.createContext({AbortController,Blob,TextDecoder,Uint8Array,atob,btoa,console,Date,Math,document:doc,window:{addEventListener:(k,fn)=>events.set(k,fn)},navigator:{onLine:true},localStorage:storage,sessionStorage:{getItem:k=>session.get(k)??null,setItem:(k,v)=>session.set(k,v)},fetch:b.fetch,URL:{createObjectURL(blob){if(state.backupFail)throw Error('Backup failed');downloads.push(blob);return'blob:test';},revokeObjectURL(){}},confirm:()=>true,alert(){},requestAnimationFrame(){},setTimeout:(fn,delay)=>{timers.set(++id,{fn,delay});return id;},clearTimeout:k=>timers.delete(k),setInterval:(fn,delay)=>{timers.set(++id,{fn,delay,interval:true});return id;},clearInterval:k=>timers.delete(k),location:{reload(){throw Error('Unexpected reload');}}});
 const html=fs.readFileSync(process.env.STYLO_HTML||require('node:path').join(__dirname,'..','stylographic-inventory.html'),'utf8');
 const script=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)][0][1];
 vm.runInContext(script,ctx);const run=s=>vm.runInContext(s,ctx);
 for(let i=0;i<100&&run('pendingSave');i++)await Promise.resolve();
 run('render=function(){}');
 return{run,values,session,els,state,timers,events,docEvents,doc,downloads,storage,
  async edit(code){run(code);run('scheduleSave()');},
  async flush(){return run('syncFromGitHub()');},
  snapshot:()=>clone(run('snapshot()')),
  async fire(name){const fn=events.get(name)||docEvents.get(name);if(fn)await fn();for(let i=0;i<100&&run('pendingSave');i++)await Promise.resolve();}
 };
}
module.exports={fixture,backend,device,clone};
