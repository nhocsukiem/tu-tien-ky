'use strict';
// Loads the REAL game scripts (same order as index.html) into a Node vm with a STRICT stub DOM.
// Strict means: an id that is not in index.html returns null (like a browser), unknown DOM properties
// throw, alert/confirm do not exist, and timers are queued (not dropped) so deferred code really runs
// when a test calls flush()/advance(). Math.random is seeded so runs are reproducible.
// Read-only with respect to the project: nothing in the game folder is modified.
const vm=require('vm'),fs=require('fs'),path=require('path');

// dev/ sits directly inside the game folder, so one level up from this file is the project root.
const ROOT=path.resolve(__dirname,'..');
if(!fs.existsSync(path.join(ROOT,'index.html')))
  throw new Error('harness: index.html not found at '+ROOT+' (the dev/ folder must be directly inside the game folder)');

function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// What index.html really declares: element ids (with initial hidden/disabled/classes/onclick) and script order.
function htmlInfo(){
  const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
  const ids={};
  for(const m of html.matchAll(/<([a-zA-Z0-9]+)\b([^>]*)>/g)){
    const attrs=m[2],idm=/\bid="([^"]+)"/.exec(attrs);
    if(!idm)continue;
    const cm=/\bclass="([^"]*)"/.exec(attrs),om=/\bonclick="([^"]*)"/.exec(attrs);
    ids[idm[1]]={tag:m[1].toLowerCase(),hidden:/(^|\s)hidden(\s|=|$)/.test(attrs),disabled:/(^|\s)disabled(\s|=|$)/.test(attrs),classes:cm?cm[1].split(/\s+/).filter(Boolean):[],onclickAttr:om?om[1]:null};
  }
  const scripts=[...html.matchAll(/<script src="(js\/[^"]+)"/g)].map(m=>m[1].split('?')[0]);
  return {ids,scripts};
}

// DOM properties the game is allowed to use on an element. Anything else throws, so a typo or a new
// unsupported DOM call can never pass silently.
const KNOWN=new Set(['hidden','textContent','innerHTML','value','disabled','className','style','dataset','classList','setAttribute',
  'onclick','oninput','onkeydown','onchange','onload','onerror','src','naturalWidth','naturalHeight','complete','alt','title','id','width','height',
  'appendChild','children','click','focus','getContext','placeholder','_last','_markup','checked','inert','open',
  'animate','getAnimations','max','scrollTop','scrollHeight','removeAttribute','replaceChildren','append','prepend','remove','getClientRects','contains','querySelector','querySelectorAll','closest','addEventListener','removeEventListener','dispatchEvent']);

function mkEl(id,info,stats,dom={}){
  const st={hidden:!!(info&&info.hidden),disabled:!!(info&&info.disabled),textContent:'',innerHTML:'',value:'',src:'',alt:'',title:'',
    onclick:null,oninput:null,naturalWidth:0,naturalHeight:0,complete:false,style:{setProperty(k,v){this[k]=v}},dataset:{},children:[]};
  const cls=new Set(info?info.classes:[]);
  const listeners=new Map();
  let markupImage=null;
  const classList={add:(...c)=>c.forEach(x=>cls.add(x)),remove:(...c)=>c.forEach(x=>cls.delete(x)),
    toggle:(c,f)=>{const on=f===undefined?!cls.has(c):!!f;on?cls.add(c):cls.delete(c);return on},contains:c=>cls.has(c)};
  const label='#'+id;
  const fail=(k,how)=>{throw new Error("stub DOM: unsupported property '"+String(k)+"' ("+how+") on "+label)};
  const element=new Proxy({},{
    get(t,k){
      if(typeof k==='symbol')return undefined;
      if(!KNOWN.has(k))fail(k,'read');
      stats.domReads++;
      if(k==='className')return[...cls].join(' ');
      if(k==='classList')return classList;
      if(k==='appendChild')return c=>{st.children.push(c);return c};
      if(k==='append')return(...children)=>st.children.push(...children);
      if(k==='prepend')return(...children)=>st.children.unshift(...children);
      if(k==='remove')return()=>{};
      if(k==='replaceChildren')return(...children)=>{st.children=children};
      if(k==='click')return()=>{if(!st.disabled&&typeof st.onclick==='function')st.onclick({})};
      if(k==='addEventListener')return(type,listener)=>{if(!listeners.has(type))listeners.set(type,new Set());listeners.get(type).add(listener)};
      if(k==='removeEventListener')return(type,listener)=>listeners.get(type)?.delete(listener);
      if(k==='dispatchEvent')return event=>{for(const listener of listeners.get(event.type)||[])listener.call(element,event);return true};
      if(k==='animate')return()=>{};
      if(k==='getAnimations')return()=>[];
      if(k==='focus')return()=>{dom.activeElement=element};
      if(k==='removeAttribute')return name=>{delete st[name]};
      if(k==='setAttribute')return(name,value)=>{st[name]=String(value)};
      if(k==='getClientRects')return()=>st.hidden?[]:[{}];
      if(k==='contains')return child=>child===element||st.children.includes(child);
      if(k==='querySelector')return selector=>{
        if(selector!=='img')fail(selector,'selector');
        if(!/<img\b/.test(st.innerHTML))return null;
        return markupImage??=mkEl(id+':img',{tag:'img'},stats,dom);
      };
      if(k==='querySelectorAll')return selector=>{
        if(selector==='.dao-co-help')return st.children.filter(child=>child.classList?.contains('dao-co-help'));
        if(selector!=="button:enabled:not([tabindex='-1']),input:enabled,select:enabled,summary,a[href],[tabindex='0']")fail(selector,'selector');
        return st.children.filter(child=>!child.disabled);
      };
      if(k==='closest')return selector=>{
        if(id!=='reduceFx'||selector!=='details')fail(selector,'selector');
        return dom.details;
      };
      if(k==='getContext')return()=>new Proxy({},{get:(a,b)=>typeof b==='symbol'?undefined:(b in a?a[b]:(()=>({addColorStop(){}}))),set:(a,b,v)=>{a[b]=v;return true}});
      return st[k];
    },
    set(t,k,v){
      if(!KNOWN.has(k))fail(k,'write');
      stats.domWrites++;
      if(k==='className'){cls.clear();String(v).split(/\s+/).filter(Boolean).forEach(x=>cls.add(x));return true}
      if(k==='innerHTML'){markupImage=null;st.innerHTML=v;if(v==='')st.children.length=0;return true}
      st[k]=v;return true;
    }
  });
  return element;
}

// opts: {seed, storage:{key:string}, search:'?events=legacy', scripts:[...custom order for negative tests]}
function loadGame(opts){
  opts=opts||{};
  const info=htmlInfo();
  (opts.dropIds||[]).forEach(i=>{delete info.ids[i]});   // canary tests: pretend an element is missing from the HTML
  const stats={lookups:0,nullLookups:0,domReads:0,domWrites:0,saves:0,timersRun:0};
  let rng=mulberry32(opts.seed===undefined?12345:opts.seed);
  const store=new Map(Object.entries(opts.storage||{}));
  const els={},dom={activeElement:null};
  const savedGenderButtons=['male','female'].map(gender=>{
    const button=mkEl('saved-gender-'+gender,null,stats,dom);
    button.dataset.savedGender=gender;
    return button;
  });
  const selectors=Object.fromEntries(['main','.col-right','.profile'].map(selector=>[selector,mkEl(selector,null,stats,dom)]));
  dom.details=mkEl('details',null,stats,dom);
  const el=id=>{stats.lookups++;if(!info.ids[id]){stats.nullLookups++;return null}return els[id]||(els[id]=mkEl(id,info.ids[id],stats,dom))};   // like a browser: unknown id => null
  const docListeners={},winListeners={};
  const M=Object.create(Math);M.random=()=>rng();
  const logs=[];

  // queued timers (never silently dropped)
  let clock=0,seq=0;const timers=new Map(),frameQ=[];
  const addTimer=(fn,ms,every)=>{const id=++seq;timers.set(id,{fn,at:clock+Math.max(0,ms|0),every,seq:id});return id};
  const runDue=()=>{
    for(let n=0;;n++){
      let nx=null;for(const t of timers.values())if(t.at<=clock&&(!nx||t.at<nx.at||(t.at===nx.at&&t.seq<nx.seq)))nx=t;
      if(!nx)return;
      if(n>1e5)throw new Error('harness: runaway timers');
      if(nx.every)nx.at+=nx.every;else timers.delete(nx.seq);
      stats.timersRun++;
      nx.fn();
    }
  };

  const ctx={
    console:{log:(...a)=>logs.push(['log',a]),warn:(...a)=>logs.push(['warn',a]),error:(...a)=>logs.push(['error',a])},
    Math:M,URL,
    location:{search:opts.search||'',href:'file:///tu-tien-ky/index.html',hostname:''},
    matchMedia:()=>({matches:false}),innerWidth:800,innerHeight:600,
    requestAnimationFrame:fn=>{frameQ.push(fn);return frameQ.length},
    // Layout, MutationObserver delivery and keyboard behavior are verified in the real browser.
    MutationObserver:class {observe(){}},
    document:{baseURI:"file:///tu-tien-ky/index.html",getElementById:el,createElement:tag=>mkEl('created:'+tag,null,stats,dom),createTextNode:text=>({textContent:String(text)}),hidden:false,
      documentElement:mkEl('html',null,stats,dom),get activeElement(){return dom.activeElement},
      querySelector:selector=>selectors[selector]||null,
      querySelectorAll:selector=>{
        if(selector==='[data-saved-gender]')return savedGenderButtons;
        if(selector==='.journal-toolbar input')return [];
        throw new Error('stub DOM: unsupported document selector '+selector);
      },
      addEventListener:(t,f)=>{(docListeners[t]=docListeners[t]||[]).push(f)}},
    localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>{stats.saves++;store.set(k,String(v))},removeItem:k=>{store.delete(k)}},
    setTimeout:(fn,ms)=>addTimer(fn,ms,0),
    setInterval:(fn,ms)=>addTimer(fn,Math.max(1,ms|0),Math.max(1,ms|0)),
    clearTimeout:id=>{timers.delete(id)},clearInterval:id=>{timers.delete(id)},
    addEventListener:(t,f)=>{(winListeners[t]=winListeners[t]||[]).push(f)}
    // alert / confirm / prompt are intentionally NOT defined: published pages run in a sandbox that blocks them.
  };
  ctx.window=ctx;
  el('nameIn').value='Tester';
  vm.createContext(ctx);
  const scripts=opts.scripts||info.scripts;
  for(const f of scripts){
    const code=fs.readFileSync(path.join(ROOT,f),'utf8').replace(/^\uFEFF/,'');
    new vm.Script(code,{filename:f}).runInContext(ctx);
  }
  const run=c=>vm.runInContext(c,ctx);
  const api={
    ctx,run,val:c=>JSON.parse(JSON.stringify(run(c))),el,els,storage:store,logs,scripts,info,stats,
    reseed(n){rng=mulberry32(n)},
    click(id){const e=el(id);if(!e)throw new Error('click: no #'+id);if(e.disabled)return;if(typeof e.onclick==='function')return e.onclick({});
      const a=info.ids[id].onclickAttr;if(a)return run(a);throw new Error('click: #'+id+' has no handler')},
    visible:id=>{const e=el(id);return !!e&&!e.hidden},
    fire(type,ev){(winListeners[type]||[]).concat(docListeners[type]||[]).forEach(f=>f(ev||{}))},
    flush(){runDue()},                                   // run timeouts that are due now (e.g. setTimeout(...,0))
    advance(ms){const end=clock+ms;for(;;){let nx=Infinity;for(const t of timers.values())nx=Math.min(nx,t.at);if(nx>end)break;clock=Math.max(clock,nx);runDue()}clock=end},
    frames(n){for(let i=0;i<(n||1);i++){const q=frameQ.splice(0);q.forEach(f=>f(0))}},
    listenerCount:type=>(winListeners[type]||[]).length+(docListeners[type]||[]).length,
    pendingTimers:()=>timers.size
  };
  return api;
}

module.exports={loadGame,mulberry32,ROOT,htmlInfo,KNOWN};
