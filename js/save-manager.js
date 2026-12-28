// One LocalStorage slot for the existing game state and additive world progress.
(function(global){
  const key='tutien_save_v2';
  const backupKey=key+'_recovery_backup';
  const preRecoveryKey=key+'_pre_recovery';
  const pendingKey=key+'_pending_awakening';
  const maxLocations=512;
  const idPattern=/^[a-z][a-z0-9-]*:[a-z0-9][a-z0-9-]*$/;
  const isObject=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
  const dangerousKeys=new Set(['__proto__','prototype','constructor']);
  const importKeys=new Set(('_saveRevision saveSchemaVersion alch ascensionReviewed batchPending bdp boost breakthroughGrade completedLives danDao daoCo daoNghiep dead demon dmsg ee ev evT explorationYears fails garden gen gender heal herb herbGrades historicalLog hm hqs hurt insightRealm legacy life log m milestones mult name pT passiveCooldowns paused pill pillGrades previousMonths pts qi realm restM rolled rolling rolls root seclusion stone tl tname totalFailures world').split(' '));
  const parseSave=text=>JSON.parse(text,(property,value)=>dangerousKeys.has(property)?undefined:value);
  let expectedRevision=0;
  const supportsWriterLock=()=>typeof navigator!=='undefined'&&!!navigator.locks?.request;
  let writerHeld=false,releaseWriter=null,claiming=null;
  function claimWriter(wait=false){
    if(!supportsWriterLock())return Promise.resolve(typeof navigator==='undefined');
    if(writerHeld)return Promise.resolve(true);
    if(claiming)return claiming;
    claiming=new Promise(resolve=>{
      const options=wait?{}:{ifAvailable:true};
      navigator.locks.request(key+'-writer',options,lock=>{
        if(!lock){resolve(false);return}
        writerHeld=true;
        resolve(true);
        return new Promise(done=>{releaseWriter=done});
      }).catch(()=>resolve(false));
    }).finally(()=>{claiming=null});
    return claiming;
  }
  function relinquishWriter(){
    if(!writerHeld)return;
    writerHeld=false;
    const release=releaseWriter;
    releaseWriter=null;
    release?.();
  }
  function assertWriter(){
    if(typeof navigator!=='undefined'&&!supportsWriterLock()){
      const error=new Error('exclusive save writer is unavailable');
      error.code='SAVE_LOCK_UNAVAILABLE';
      throw error;
    }
    if(supportsWriterLock()&&!writerHeld){
      const error=new Error('save writer is held by another tab');
      error.code='SAVE_LOCKED';
      throw error;
    }
  }
  const revision=raw=>Number.isSafeInteger(raw?._saveRevision)&&raw._saveRevision>=0?raw._saveRevision:0;
  function currentRevision(){
    const value=localStorage.getItem(key);
    return value?revision(JSON.parse(value)):0;
  }
  function assertCurrent(){
    if(currentRevision()!==expectedRevision){
      const error=new Error('save conflict');
      error.code='SAVE_CONFLICT';
      throw error;
    }
  }
  function freshWorld(gen){
    return {v:1,lifeGen:gen,currentLocationId:null,discoveredLocationIds:[],visitedLocationIds:[],progress:{}};
  }
  function assertSupportedWorld(raw){
    if(raw.world===undefined)return;
    if(!isObject(raw.world)||raw.world.v!==1)throw new Error('Phiên bản Thiên Địa chưa được hỗ trợ');
  }
  function assertSupportedNested(raw){
    if(raw.seclusion!=null&&(!isObject(raw.seclusion)||raw.seclusion.v!==1))
      throw new Error('Phiên bản Bế quan chưa được hỗ trợ');
    for(const [field,label] of [['danDao','Đan Đạo'],['daoCo','Đạo Cơ']]){
      const value=raw[field];
      if(value!=null&&(!isObject(value)||(value.v!==undefined&&value.v!==1)))
        throw new Error('Phiên bản '+label+' chưa được hỗ trợ');
    }
    if(raw.daoNghiep!=null&&(!isObject(raw.daoNghiep)||raw.daoNghiep.v!==1))
      throw new Error('Phiên bản Đạo Nghiệp chưa được hỗ trợ');
    if(raw.garden!=null&&(!isObject(raw.garden)||(raw.garden.v!==undefined&&raw.garden.v!==1)))
      throw new Error('Phiên bản Linh Điền chưa được hỗ trợ');
    assertSupportedWorld(raw);
  }
  function read(validate){
    const value=localStorage.getItem(key);
    if(!value){expectedRevision=0;return null}
    const raw=parseSave(value);
    if(!validate(raw))throw new Error('invalid save');
    assertSupportedNested(raw);
    expectedRevision=revision(raw);
    return raw;
  }
  function normalizeIds(value){
    if(!Array.isArray(value))return [];
    return [...new Set(value.filter(id=>typeof id==='string'&&idPattern.test(id)&&
      global.ContentRegistry?.get(id)?.type==='location'))].slice(0,maxLocations);
  }
  function boundedProgress(value){
    if(!isObject(value)||Object.keys(value).length>128)return {};
    const valid=(entry,depth)=>{
      if(depth>4)return false;
      if(entry===null||typeof entry==='boolean')return true;
      if(typeof entry==='number')return Number.isFinite(entry);
      if(typeof entry==='string')return entry.length<=1024;
      if(Array.isArray(entry))return entry.length<=128&&entry.every(item=>valid(item,depth+1));
      if(!isObject(entry)||Object.keys(entry).length>128)return false;
      return Object.entries(entry).every(([key,item])=>
        key.length<=100&&!['__proto__','constructor','prototype'].includes(key)&&valid(item,depth+1));
    };
    if(!valid(value,0))return {};
    try{return JSON.stringify(value).length<=16384?value:{}}catch(e){return {}}
  }
  function restoreWorld(state){
    const source=state.world;
    if(source===undefined){
      state.world=freshWorld(state.gen);
      return state.world;
    }
    assertSupportedWorld(state);
    if(source.lifeGen!==undefined&&source.lifeGen!==state.gen){
      state.world=freshWorld(state.gen);
      return state.world;
    }
    const world={...source,lifeGen:state.gen};
    world.discoveredLocationIds=normalizeIds(source.discoveredLocationIds);
    world.visitedLocationIds=normalizeIds(source.visitedLocationIds)
      .filter(id=>world.discoveredLocationIds.includes(id));
    world.currentLocationId=typeof source.currentLocationId==='string'&&
      world.discoveredLocationIds.includes(source.currentLocationId)?source.currentLocationId:null;
    world.progress=boundedProgress(source.progress);
    state.world=world;
    return world;
  }
  function write(state,prepare){
    assertWriter();
    assertCurrent();
    restoreWorld(state);
    prepare?.();
    state.saveSchemaVersion=2;
    state._saveRevision=expectedRevision+1;
    localStorage.setItem(key,JSON.stringify(state));
    expectedRevision=state._saveRevision;
    return true;
  }
  function replaceUnreadable(state,prepare,expectedRaw){
    assertWriter();
    if(localStorage.getItem(key)!==expectedRaw){
      const error=new Error('save conflict');error.code='SAVE_CONFLICT';throw error;
    }
    backupCurrent();
    restoreWorld(state);
    prepare?.();
    state.saveSchemaVersion=2;
    state._saveRevision=1;
    const replacement=JSON.stringify(state);
    localStorage.setItem(key,replacement);
    expectedRevision=1;
    return true;
  }
  function backupCurrent(){
    assertWriter();
    const raw=localStorage.getItem(key);
    if(raw!==null){
      let valid=false;
      try{
        const state=parseSave(raw);
        if(isObject(state)&&(!global.sane||global.sane(state))){
          assertSupportedNested(state);
          valid=true;
        }
      }catch(e){}
      if(valid)localStorage.setItem(backupKey,raw);
    }
    return raw;
  }
  function readBackup(validate){
    try{
      const raw=localStorage.getItem(backupKey);
      if(!raw)return null;
      const state=parseSave(raw);
      if(!validate(state))return null;
      assertSupportedNested(state);
      return state;
    }catch(e){return null}
  }
  function restoreBackup(validate,expectedRaw){
    assertWriter();
    if(localStorage.getItem(key)!==expectedRaw){const error=new Error('save conflict');error.code='SAVE_CONFLICT';throw error}
    const state=readBackup(validate);
    if(!state)throw new Error('invalid backup');
    restoreWorld(state);
    let previousRevision=0;
    try{previousRevision=expectedRaw?revision(JSON.parse(expectedRaw)):0}catch(e){}
    state.saveSchemaVersion=2;
    state._saveRevision=previousRevision+1;
    if(expectedRaw!==null)localStorage.setItem(preRecoveryKey,expectedRaw);
    localStorage.setItem(key,JSON.stringify(state));
    expectedRevision=state._saveRevision;
    return state;
  }
  function inspectImport(text,validate){
    if(typeof text!=='string'||text.length>1048576)throw new Error('Tệp quá lớn (tối đa 1 MB).');
    const state=parseSave(text);
    if(!isObject(state))throw new Error('Cấu trúc bản lưu không hợp lệ.');
    for(const property of Object.keys(state))if(!importKeys.has(property))delete state[property];
    if(!validate(state))throw new Error('Cấu trúc hoặc dữ liệu bản lưu không hợp lệ.');
    assertSupportedNested(state);
    restoreWorld(state);
    return state;
  }
  function importSave(text,validate,expectedRaw){
    assertWriter();
    if(localStorage.getItem(key)!==expectedRaw){const error=new Error('save conflict');error.code='SAVE_CONFLICT';throw error}
    const state=inspectImport(text,validate);
    state.saveSchemaVersion=2;
    let previousRevision=0;
    try{previousRevision=expectedRaw?revision(JSON.parse(expectedRaw)):0}catch(e){}
    state._saveRevision=previousRevision+1;
    const replacement=JSON.stringify(state);
    const previousBackup=localStorage.getItem(backupKey);
    if(expectedRaw!==null){
      let validPrevious=false;
      try{
        const previous=parseSave(expectedRaw);
        if(validate(previous)){assertSupportedNested(previous);validPrevious=true}
      }catch(e){}
      if(validPrevious)localStorage.setItem(backupKey,expectedRaw);
    }
    try{localStorage.setItem(key,replacement)}
    catch(e){
      try{if(previousBackup===null)localStorage.removeItem(backupKey);else localStorage.setItem(backupKey,previousBackup)}catch(_){}
      throw e;
    }
    expectedRevision=state._saveRevision;
    return state;
  }
  function patchStored(validate,mutate){
    assertWriter();
    assertCurrent();
    const raw=read(validate);
    if(!raw)return false;
    mutate(raw);
    if(!validate(raw))throw new Error('invalid patched save');
    raw._saveRevision=expectedRevision+1;
    localStorage.setItem(key,JSON.stringify(raw));
    expectedRevision=raw._saveRevision;
    return true;
  }
  function readPendingAwakening(){
    const raw=localStorage.getItem(pendingKey);
    if(!raw)return null;
    try{
      const pending=JSON.parse(raw);
      if(pending.base!==localStorage.getItem(key)||!pending.traits||
        typeof pending.traits.root!=='string'||typeof pending.traits.tname!=='string'||
        !Number.isFinite(pending.traits.mult)||typeof pending.traits.tl!=='boolean')return null;
      return pending.traits;
    }catch(e){return null}
  }
  function writePendingAwakening(state){
    assertWriter();assertCurrent();
    localStorage.setItem(pendingKey,JSON.stringify({base:localStorage.getItem(key),traits:{
      root:state.root,tname:state.tname,mult:state.mult,tl:state.tl,rolls:state.rolls
    }}));
    return true;
  }
  function clearPendingAwakening(){localStorage.removeItem(pendingKey)}
  global.SaveManager={key,backupKey,preRecoveryKey,read,write,replaceUnreadable,inspectImport,importSave,backupCurrent,readBackup,restoreBackup,patchStored,freshWorld,restoreWorld,
    readPendingAwakening,writePendingAwakening,clearPendingAwakening,
    supportsWriterLock,claimWriter,relinquishWriter,hasWriter:()=>typeof navigator==='undefined'||supportsWriterLock()&&writerHeld,
    isCurrent:()=>{try{return currentRevision()===expectedRevision}catch(e){return false}}};
})(typeof window!=='undefined'?window:globalThis);
