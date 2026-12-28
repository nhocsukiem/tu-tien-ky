// ===== EVENT ENGINE (PHASE 1) =====
// Modular event registry, condition evaluator, cooldowns, branching chains, and save/load state.
// Use ?events=legacy to select the original event pool.
(function(global){
  'use strict';

  const MAX_CHAIN_STEPS=20;
  const activities=new Set(['cultivation','quan','explore','plant','alchemy','general']);
  // Ordinary draws use catalogue weights. Chain appointments take precedence.
  const selection={recentWindow:4,activityWeight:1,generalWeight:0.7,groupDecay:0.15};
  const DEFAULT_ENABLED=(()=>{
    try{
      if(typeof location!=='undefined'&&location&&typeof location.search==='string'){
        if(/[?&]events=v2(?:&|$)/.test(location.search))return true;
        if(/[?&]events=legacy(?:&|$)/.test(location.search))return false;
      }
    }catch(e){}
    return true;
  })();

  let enabled=DEFAULT_ENABLED;
  const registry=new Map();
  const worldAffinity=new Map();
  // One fixed magnitude per ID. Reapplication refreshes its expiry without stacking.
  const statusDefs=new Map([
    ['clear_flow',{name:'Công pháp thông suốt',description:'Tu vi nhận được khi bế quan tăng 10%.',kind:'buff',activity:'quan',percent:10,duration:6,policy:'refresh'}],
    ['restless_mind',{name:'Tâm thần bất định',description:'Tu vi nhận được khi tu luyện thường giảm 10%.',kind:'debuff',activity:'cultivation',percent:-10,duration:6,policy:'refresh'}],
    ['inner_demon_seclusion',{name:'Tâm ma bế quan',description:'Tu vi nhận được khi bế quan giảm 15%.',kind:'debuff',activity:'quan',percent:-15,duration:12,policy:'refresh'}]
  ]);

  function pruneStatuses(s){
    const st=ensureState(s);
    if(!isRecord(st.statuses))st.statuses={};
    for(const [id,entry] of Object.entries(st.statuses)){
      const def=statusDefs.get(id);
      if(!def||!isRecord(entry)||!Number.isFinite(entry.until)||entry.until<=s.m||
        entry.until>s.m+def.duration||!registry.has(entry.source)){
        delete st.statuses[id];
      }
    }
    return st.statuses;
  }

  function statusRows(s){
    return Object.entries(pruneStatuses(s)).map(([id,entry])=>{
      const def=statusDefs.get(id);
      return {...def,id,remaining:entry.until-s.m,source:entry.source};
    });
  }

  function effectiveMonths(s,activity,months,adjust=duration=>duration){
    let effective=adjust(months);
    if(!enabled)return effective;
    for(const row of statusRows(s)){
      if(row.activity===activity)effective+=adjust(Math.min(months,row.remaining))*row.percent/100;
    }
    return effective;
  }

  function isEnabled(){return !!enabled}
  function setEnabled(v){enabled=!!v;return enabled}

  function clone(v){
    if(v==null||typeof v!=='object')return v;
    if(Array.isArray(v))return v.map(clone);
    const out={};
    for(const k of Object.keys(v))out[k]=clone(v[k]);
    return out;
  }

  const eventItems={
    mysterySeed:{n:'Hạt giống bí ẩn',d:'Gieo vào đất linh khí hoặc bán khi có cơ duyên gieo trồng.',category:'seed',source:'Cơ duyên hạt giống bí ẩn',classification:'spiritual-treasure',art:'mysterySeed',max:1},
    violetFlower:{n:'Hoa tím',d:'Dược liệu từ hạt giống bí ẩn, dùng để luyện đan hoặc bán trong chuỗi sự kiện.',category:'herb',source:'Thu hoạch từ hạt giống bí ẩn',classification:'spiritual-treasure',art:'violetFlower',max:1},
    scrollFragment:{n:'Mảnh tàn quyển',d:'Một mảnh công pháp cổ. Có thể dùng để ngộ đạo từ Nguyên Anh.',category:'manual',source:'Khám phá di tích',classification:'scripture',art:'scrollFragment',max:Number.MAX_SAFE_INTEGER}
  };
  const inventory={
    stone:{n:'Linh thạch',d:'Dùng bày pháp trận, chữa thương hoặc trao đổi trong sự kiện.',category:'resource',source:'Thám hiểm và cơ duyên',art:'itemStone'},
    herb:{n:'Linh thảo',d:'Nguyên liệu luyện đan. Thu nhanh ở ven núi hoặc trồng trong Linh Điền.',category:'herb',source:'Thu hái ven núi, Linh Điền và cơ duyên',art:'itemHerb'},
    pill:{n:'Tụ Linh Đan',d:'Bổ sung đến 15% thanh tu vi.',category:'pill',source:'Luyện đan và cơ duyên',qualityModel:'pill-stock',art:'itemPill'},
    heal:{n:'Hồi Thương Đan',d:'Chữa khỏi thương thế hoặc hóa giải một tầng tâm ma khi đã lành thương.',category:'pill',source:'Luyện đan và cơ duyên',qualityModel:'pill-stock',art:'itemHeal'},
    bdp:{n:'Đan đột phá',d:'Tự tiêu hao khi đột phá ở cảnh giới tương ứng.',category:'pill',source:'Luyện đan theo cảnh giới và cơ duyên',qualityModel:'pill-stock',art:'itemBreak'},
    ...eventItems
  };
  function getItemCount(s,id,ee){
    if(id==='bdp')return s.bdp?.[s.realm]||0;
    if(Object.hasOwn(eventItems,id))return ee.items?.[id]||0;
    return s[id]||0;
  }
  function itemDefinition(id){
    if(!Object.hasOwn(inventory,id))return null;
    const definition=inventory[id];
    return {id,...definition,stackable:definition.max!==1};
  }

  function itemRows(s){
    const inventory=ensureState(s).items;
    return Object.entries(eventItems).filter(([id])=>inventory[id]>0)
      .map(([id])=>({...itemDefinition(id),c:inventory[id]}));
  }

  function createEmptyState(){
    return {
      items:{},
      flags:{},
      pending:null,
      pendingActivity:null,
      pendingContext:null,
      recent:[],
      turns:0,
      history:{},
      choices:{},
      cooldowns:{},
      chains:{},
      queue:[],
      statuses:{}
    };
  }

  function ensureState(s){
    if(!s||typeof s!=='object')return createEmptyState();
    if(!s.ee||typeof s.ee!=='object'||Array.isArray(s.ee))s.ee={};
    const st=s.ee;
    st.pending=(typeof st.pending==='string'&&st.pending.trim())?st.pending:null;
    st.turns=(Number.isFinite(st.turns)&&st.turns>=0)?Math.floor(st.turns):0;
    if(!st.history||typeof st.history!=='object'||Array.isArray(st.history))st.history={};
    if(!Array.isArray(st.recent)){
      // Older saves retain the last resolution of each ID. Only infer known visits.
      st.recent=Object.keys(st.history).filter(id=>registry.has(id)&&st.history[id]?.count>0)
        .sort((a,b)=>st.history[a].lastTurn-st.history[b].lastTurn).slice(-selection.recentWindow);
    }
    if(!st.pending||!activities.has(st.pendingActivity))st.pendingActivity=null;
    if(!st.pending||!validWorldContext(st.pendingContext))st.pendingContext=null;
    if(!st.choices||typeof st.choices!=='object'||Array.isArray(st.choices))st.choices={};
    if(!st.cooldowns||typeof st.cooldowns!=='object'||Array.isArray(st.cooldowns))st.cooldowns={};
    if(!st.chains||typeof st.chains!=='object'||Array.isArray(st.chains))st.chains={};
    if(!isRecord(st.items))st.items={};
    if(!isRecord(st.flags))st.flags={};
    if(!Array.isArray(st.queue))st.queue=[];
    else st.queue=st.queue.filter(x=>typeof x==='string'&&x.trim());
    return st;
  }

  // Older builds recorded these choices and their rewards but missed chain transitions.
  // Repair only progression on load. Never run a choice or its effects here.
  function restoreState(s){
    const legacyItems=s?.ee?.items===undefined;
    const ee=ensureState(s);
    for(const [id,count] of Object.entries(ee.choices)){
      if(!Number.isSafeInteger(count)||count<=0)delete ee.choices[id];
    }
    for(const [id,record] of Object.entries(ee.history)){
      if(isRecord(record)&&Number.isSafeInteger(record.count)&&record.count>0)continue;
      if(registry.get(id)?.choices.some(choice=>choice.id===record?.lastChoice))ee.history[id]={...record,count:1};
      else delete ee.history[id];
    }
    for(const [id,qty] of Object.entries(ee.items)){
      if(!Object.hasOwn(eventItems,id)||!Number.isSafeInteger(qty)||qty<=0)delete ee.items[id];
      else ee.items[id]=Math.min(qty,eventItems[id].max);
    }
    for(const [id,value] of Object.entries(ee.flags)){
      if(!validFlagEntry(id,value))delete ee.flags[id];
    }
    pruneStatuses(s);
    for(const [id,chain] of Object.entries(ee.chains)){
      if(!chain||typeof chain!=='object'||Array.isArray(chain)){
        delete ee.chains[id];
        continue;
      }
      chain.visited=Array.isArray(chain.visited)?[...new Set(chain.visited.filter(id=>typeof id==='string'&&id))]:[];
      if(!Number.isInteger(chain.step)||chain.step<0||chain.step>MAX_CHAIN_STEPS)chain.step=0;
      if(typeof chain.branch!=='string')chain.branch=null;
      chain.ended=chain.ended===true||chain.visited.length>=MAX_CHAIN_STEPS;
    }
    const rescue='ee_explore_rogue_cultivator',friend='ee_rescue_friend';
    const wasRescued=ee.choices[rescue+'.rescue']>0||ee.history[rescue]?.lastChoice==='rescue';
    if(wasRescued&&!ee.chains.rescue_chain){
      ee.chains.rescue_chain={step:1,branch:'rescued',visited:[rescue],ended:false};
      if(ee.pending!==friend&&!ee.queue.includes(friend))ee.queue.push(friend);
    }
    for(const [eventId,record] of Object.entries(ee.history)){
      const ev=registry.get(eventId);
      const choice=ev?.choices.find(c=>c.id===record?.lastChoice);
      const transition=choice?.chain;
      if(transition?.end&&ee.chains[transition.id]?.step===transition.step){
        ee.chains[transition.id].ended=true;
      }
    }
    if(legacyItems){
      const fragments=ee.choices['ee_explore_opportunity.keep'];
      if(Number.isSafeInteger(fragments)&&fragments>0)ee.items.scrollFragment=fragments;
      const chain=ee.chains.secret_seed;
      if(chain&&!chain.ended){
        if(chain.step===1&&chain.branch==='take')ee.items.mysterySeed=1;
        if(chain.step===3&&chain.branch==='waiting')ee.items.violetFlower=1;
      }
    }
    ee.recent=ee.recent.filter(id=>registry.has(id)).slice(-selection.recentWindow);
    function canRestore(id){
      const ev=registry.get(id);
      if(!ev||(id===friend&&!wasRescued))return false;
      const chain=ev.chain&&ee.chains[ev.chain.id];
      return !chain||!chain.ended&&(ev.chain.allowRepeat||!chain.visited.includes(id));
    }
    if(!canRestore(ee.pending)||!isEventEligible(registry.get(ee.pending),s,ee.pendingActivity||undefined,ee.pendingContext))clearPending(s);
    ee.queue=[...new Set(ee.queue.filter(id=>id!==ee.pending&&canRestore(id)))];
    return ee;
  }

  function hasPending(s){
    if(!s||!s.ee||!s.ee.pending)return false;
    return registry.has(s.ee.pending);
  }

  function clearPending(s){
    if(s&&s.ee){s.ee.pending=null;s.ee.pendingActivity=null;s.ee.pendingContext=null}
  }

  const isText=v=>typeof v==='string'&&!!v.trim();
  const isFlag=v=>typeof v==='boolean';
  const isCount=v=>Number.isInteger(v)&&v>=0;
  const isFraction=v=>Number.isFinite(v)&&v>=0&&v<=1;
  const isRecord=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const listOf=check=>v=>Array.isArray(v)&&v.length>0&&v.every(check);
  const oneOrList=check=>v=>check(v)||listOf(check)(v);
  const fields=rules=>v=>isRecord(v)&&Object.keys(v).every(k=>
    Object.prototype.hasOwnProperty.call(rules,k)&&rules[k](v[k]));
  const rangeOf=check=>v=>check(v)||(fields({min:check,max:check,eq:check})(v)&&
    Object.keys(v).length>0&&!(v.min>v.max));
  const numericRange=rangeOf(Number.isFinite);
  const countRange=rangeOf(isCount);
  const realm=v=>normalizeRealm(v)!==null&&(typeof v==='string'||isCount(v)&&v<=9);
  const stage=v=>normalizeStage(v)!==null;
  const rankPoint=v=>fields({realm,stage,layer:isCount})(v)&&realm(v.realm);
  const resources=['stone','herb','pill','heal'];
  const items=fields(Object.fromEntries([...resources,'bdp',...Object.keys(eventItems)].map(id=>[id,countRange])));
  const inventoryChanges=v=>isRecord(v)&&Object.entries(v).every(([id,delta])=>
    Object.hasOwn(eventItems,id)&&Number.isSafeInteger(delta)&&delta!==0&&Math.abs(delta)<=eventItems[id].max);
  // Store only facts that history, choice counts and chain state cannot express.
  const flagRules={masterGuidance:isFlag};
  const validFlagEntry=(id,value)=>Object.hasOwn(flagRules,id)&&flagRules[id](value);
  const flagChanges=v=>isRecord(v)&&Object.entries(v).every(([id,value])=>validFlagEntry(id,value));
  const derivedFlags={
    markedVeins:ee=>ee.choices['ee_explore_spirit_vein.mark_vein']||0,
    metMerchant:ee=>ee.history.ee_explore_merchant?.count>0,
    rescuedCultivator:ee=>ee.choices['ee_explore_rogue_cultivator.rescue']>0||
      ee.history.ee_explore_rogue_cultivator?.lastChoice==='rescue'
  };
  function flagValue(ee,id){
    if(Object.hasOwn(derivedFlags,id))return derivedFlags[id](ee);
    return ee.flags?.[id]??false;
  }
  const flagConditions=fields({...flagRules,markedVeins:countRange,metMerchant:isFlag,rescuedCultivator:isFlag});
  const counts=v=>isRecord(v)&&Object.values(v).every(isCount);
  const chainStep=v=>Number.isInteger(v)&&v>=1&&v<=MAX_CHAIN_STEPS;
  const conditionFields={
    timedStatuses:v=>isRecord(v)&&Object.keys(v).length>0&&
      Object.entries(v).every(([id,active])=>statusDefs.has(id)&&isFlag(active)),
    and:listOf(validCondition),or:listOf(validCondition),not:validCondition,
    realm:v=>typeof v==='string'?realm(v):rangeOf(n=>isCount(n)&&n<=9)(v),
    cultivation:fields({realm:rangeOf(realm),layer:countRange,stage:v=>rangeOf(stage)(v)||listOf(stage)(v),
      qiPct:numericRange,min:rankPoint,max:rankPoint}),
    aptitude:oneOrList(v=>['poor','normal','genius'].includes(v)),
    age:numericRange,qiPct:numericRange,remainingLife:numericRange,
    agePace:fields({aheadBy:numericRange,behindBy:numericRange,beyondLimit:isFlag,
      status:oneOrList(v=>['ahead','behind','on_track','beyond_limit'].includes(v))}),
    root:v=>isText(v)||v instanceof RegExp||fields({includes:isText,tl:isFlag,tname:isText})(v),
    items,flags:flagConditions,status:fields({hurtEq:isCount,hurtMin:isCount,hurtMax:isCount,dead:isFlag}),
    history:fields({seen:listOf(isText),notSeen:listOf(isText),minCount:counts,maxCount:counts}),
    choices:fields({picked:listOf(isText),notPicked:listOf(isText)}),
    chain:v=>fields({id:isText,started:isFlag,completed:isFlag,step:chainStep,branch:isText})(v)&&isText(v.id)
  };
  function validCondition(v){
    return typeof v==='function'||listOf(validCondition)(v)||fields(conditionFields)(v);
  }
  const effectFields={
    daoCo:v=>v==='spring'||v==='cave',
    recipe:v=>DanDao.advanced.includes(v),
    gardenReward:v=>['seed','ancient','spring','wild'].includes(v),
    timedStatus:v=>statusDefs.has(v),removeTimedStatus:v=>statusDefs.has(v),
    eventItems:inventoryChanges,flags:flagChanges,
    stone:Number.isInteger,stoneCost:isCount,herb:Number.isInteger,pill:Number.isInteger,heal:Number.isInteger,
    pillGrade:v=>Object.hasOwn(ITEM_QUALITY,v),
    alch:Number.isInteger,herbQuality:isCount,hurt:isCount,healHurt:isCount,months:isCount,
    qi:Number.isFinite,qiPct:Number.isFinite,qiScale:Number.isFinite,qiLoss:isFraction,
    life:Number.isFinite,mult:Number.isFinite,multScale:Number.isFinite,noBonus:isFlag,
    seclusionInstability:v=>Number.isInteger(v)&&Math.abs(v)<=40,
    vitalityDamage:isCount,
    seclusionExit:isFlag,
    log:isText,logColor:v=>typeof v==='string'
  };
  const outcomeFields={
    effects:v=>typeof v==='function'||fields(effectFields)(v)&&(!Object.hasOwn(v,'pillGrade')||v.pill>0),
    unlock:oneOrList(isText),next:isText,card:isRecord,
    chain:v=>fields({id:isText,step:chainStep,branch:isText,end:isFlag})(v)
  };
  const validChoiceFields=fields(Object.assign({},outcomeFields,{
    id:isText,label:isText,conditions:validCondition,chance:isFraction,
    success:fields(outcomeFields),failure:fields(outcomeFields)
  }));
  const validEventFields=fields({
    id:isText,title:isText,description:isText,img:isText,choices:Array.isArray,
    presentation:v=>['standard','significant','major'].includes(v),
    activity:v=>activities.has(v),group:isText,maxPerLife:v=>Number.isInteger(v)&&v>0,
    category:v=>['general','chain','comprehension','resonance','cultivation','explore','alchemy','plant','quan'].includes(v),
    conditions:validCondition,cooldown:fields({turns:isCount,months:isCount}),
    priority:Number.isFinite,weight:v=>Number.isFinite(v)&&v>0,
    chain:v=>fields({id:isText,step:chainStep,isStart:isFlag,isEnd:isFlag,allowRepeat:isFlag})(v)&&isText(v.id),
    world:v=>fields({worldId:isText,locationId:isText})(v)&&isText(v.locationId)
  });

  function worldIdFor(locationId){
    const content=global.ContentRegistry;
    let node=content?.get(locationId);
    if(node?.type!=='location')return null;
    while(node.parentId)node=content.get(node.parentId);
    return node?.type==='world'?node.id:null;
  }
  function validWorldContext(context){
    if(!context||typeof context!=='object'||Array.isArray(context)||
      typeof context.locationId!=='string'||Object.keys(context).some(key=>key!=='locationId'&&key!=='worldId'&&key!=='actionId'))return false;
    const worldId=worldIdFor(context.locationId);
    if(!worldId||context.worldId!==undefined&&context.worldId!==worldId)return false;
    if(context.actionId!==undefined){
      const action=global.WorldActionRegistry?.get(context.actionId);
      if(!action||action.locationId!==context.locationId)return false;
    }
    return true;
  }

  function validateEventDef(def){
    if(!def||typeof def!=='object')throw new Error('EventEngine.register: event definition must be an object');
    if(typeof def.id!=='string'||!def.id.trim())throw new Error('EventEngine.register: event id must be a non-empty string');
    const id=def.id.trim();
    if(registry.has(id))throw new Error('EventEngine.register: duplicate event id "'+id+'"');
    if(typeof def.title!=='string'||!def.title.trim())throw new Error('EventEngine.register: event "'+id+'" must have a title');
    if(!Array.isArray(def.choices)||def.choices.length===0)throw new Error('EventEngine.register: event "'+id+'" must define at least one choice');
    const seenChoices=new Set();
    if(!validEventFields(def))throw new Error('EventEngine.register: invalid event fields in "'+id+'"');
    if(def.world&&!validWorldContext(def.world))throw new Error('EventEngine.register: unknown world location in "'+id+'"');
    for(const ch of def.choices){
      if(!ch||typeof ch!=='object')throw new Error('EventEngine.register: invalid choice in "'+id+'"');
      if(!validChoiceFields(ch)||(ch.chance!==undefined)!==!!(ch.success||ch.failure)){
        throw new Error('EventEngine.register: invalid fields or outcome in "'+id+'.'+ch.id+'"');
      }
      if(typeof ch.id!=='string'||!ch.id.trim())throw new Error('EventEngine.register: choice in "'+id+'" must have a non-empty id');
      if(seenChoices.has(ch.id))throw new Error('EventEngine.register: duplicate choice id "'+ch.id+'" in "'+id+'"');
      seenChoices.add(ch.id);
      if(typeof ch.label!=='string'||!ch.label.trim())throw new Error('EventEngine.register: choice "'+ch.id+'" in "'+id+'" must have a label');
    }
    return id;
  }

  function register(def){
    const id=validateEventDef(def);
    const normalized={
      id:id,
      category:typeof def.category==='string'&&def.category.trim()?def.category.trim():'general',
      activity:def.activity||(activities.has(def.category)?def.category:'general'),
      group:def.group||id,
      maxPerLife:def.maxPerLife,
      presentation:def.presentation,
      title:def.title,
      description:typeof def.description==='string'?def.description:def.title,
      img:typeof def.img==='string'?def.img:null,
      conditions:def.conditions||null,
      cooldown:def.cooldown?{
        turns:Number.isFinite(def.cooldown.turns)&&def.cooldown.turns>0?Math.floor(def.cooldown.turns):0,
        months:Number.isFinite(def.cooldown.months)&&def.cooldown.months>0?def.cooldown.months:0
      }:{turns:0,months:0},
      priority:Number.isFinite(def.priority)?def.priority:0,
      weight:Number.isFinite(def.weight)&&def.weight>0?def.weight:1,
      chain:def.chain&&typeof def.chain==='object'?{
        id:String(def.chain.id||''),
        step:Number.isFinite(def.chain.step)?def.chain.step:1,
        isStart:!!def.chain.isStart,
        isEnd:!!def.chain.isEnd,
        allowRepeat:!!def.chain.allowRepeat
      }:null,
      world:def.world?{worldId:worldIdFor(def.world.locationId),locationId:def.world.locationId}:null,
      choices:def.choices.map(ch=>Object.assign({},ch))
    };
    registry.set(id,normalized);
    return normalized;
  }

  function get(id){return typeof id==='string'?registry.get(id)||null:null}
  function list(){return Array.from(registry.values())}
  function clear(){registry.clear();worldAffinity.clear()}
  function setWorldAffinity(id,locationId){
    if(!registry.has(id)||!validWorldContext({locationId}))throw new Error('EventEngine.setWorldAffinity: unknown event or location');
    if(!worldAffinity.has(id))worldAffinity.set(id,new Set());
    worldAffinity.get(id).add(locationId);
  }

  function getNeed(s){
    if(typeof need==='function')return need(s);
    if(typeof NEEDT!=='undefined'&&Array.isArray(NEEDT)){
      return 24*Math.pow(3,s.realm)*NEEDT[Math.min(s.realm,9)];
    }
    throw new Error('EventEngine.getNeed: need() or NEEDT not available. Ensure character.js loads first.');
  }

  function getAge(s){
    return Math.floor((s.m||0)/12);
  }

  const REALM_ALIASES={
    'luyện khí':0,'luyen khi':0,
    'trúc cơ':1,'truc co':1,
    'kết đan':2,'ket dan':2,'kim đan':2,'kim dan':2,
    'nguyên anh':3,'nguyen anh':3,
    'hóa thần':4,'hoa than':4,
    'luyện hư':5,'luyen hu':5,
    'hợp thể':6,'hop the':6,
    'đại thừa':7,'dai thua':7,
    'độ kiếp':8,'do kiep':8,
    'phi thăng':9,'phi thang':9
  };

  const STAGE_ALIASES={
    1:1,'early':1,'sơ kỳ':1,'so ky':1,
    2:2,'mid':2,'middle':2,'trung kỳ':2,'trung ky':2,
    3:3,'late':3,'hậu kỳ':3,'hau ky':3
  };

  // Read-only reference age milestones (never modifies age, lifespan, cultivation speed, or breakthrough).
  const AGE_MILESTONES={
    qi:[
      {genius:10,normal:12,poor:15},
      {genius:10.5,normal:14,poor:20},
      {genius:11,normal:16,poor:27},
      {genius:11.5,normal:19,poor:36},
      {genius:12,normal:22,poor:48},
      {genius:12.5,normal:25,poor:62},
      {genius:13,normal:29,poor:78},
      {genius:13.5,normal:33,poor:95},
      {genius:14,normal:38,poor:{min:110}},
      {genius:15,normal:43,poor:null},
      {genius:16,normal:48,poor:null},
      {genius:17,normal:53,poor:null},
      {genius:18,normal:58,poor:null}
    ],
    stages:{
      1:{genius:[19,23,28],normal:[60,80,105]},
      2:{genius:[35,55,80],normal:[130,185,250]},
      3:{genius:[100,150,210],normal:[320,460,620]},
      4:{genius:[280,430,620],normal:[800,1250,1800]},
      5:{genius:[800,1150,1550],normal:[2400,3700,5200]},
      6:{genius:[2000,2800,3700],normal:[6800,10500,15000]},
      7:{genius:[4500,6200,8200],normal:[19500,26500,35000]},
      8:{genius:[10000,12800,15500],normal:[43000,58000,75000]}
    }
  };

  function normalizeRealm(r){
    if(typeof r==='number'&&Number.isFinite(r))return Math.floor(r);
    if(typeof r==='string'){
      const k=r.trim().toLowerCase();
      if(k in REALM_ALIASES)return REALM_ALIASES[k];
      if(typeof REALMS!=='undefined'&&Array.isArray(REALMS)){
        const idx=REALMS.findIndex(x=>String(x).toLowerCase()===k);
        if(idx>=0)return idx;
      }
    }
    return null;
  }

  function normalizeStage(st){
    if(st===undefined||st===null)return null;
    const key=typeof st==='string'?st.trim().toLowerCase():st;
    return (key in STAGE_ALIASES)?STAGE_ALIASES[key]:null;
  }

  function getCultivationRank(s){
    const r=Math.max(0,Math.floor((s&&s.realm)||0));
    const max=Math.max(1,getNeed(s));
    const pct=Math.max(0,Math.min(1,((s&&s.qi)||0)/max));
    const top=(typeof TOP!=='undefined')?TOP:9;
    if(r===0){
      const layer=Math.min(13,Math.floor(pct*13)+1);
      return {realm:0,layer:layer,stage:null,sub:layer,qiPct:pct};
    }
    if(r<top){
      const stage=pct<(1/3)?1:(pct<(2/3)?2:3);
      return {realm:r,layer:null,stage:stage,sub:stage,qiPct:pct};
    }
    return {realm:r,layer:null,stage:null,sub:1,qiPct:1};
  }

  // Uses original S.root for the current life; never derives or recalculates from S.mult.
  function getAptitudeGroup(s){
    const root=String((s&&s.root)||'');
    if(root.indexOf('Ngụy linh căn')>=0)return 'poor';
    if(root.indexOf('Chân linh căn')>=0)return 'normal';
    if(root.indexOf('Biến dị linh căn')>=0||root.indexOf('Thiên linh căn')>=0)return 'genius';
    return 'normal';
  }

  function getAgeMilestone(s){
    const rank=getCultivationRank(s);
    const apt=getAptitudeGroup(s);
    const top=(typeof TOP!=='undefined')?TOP:9;
    if(rank.realm>=top){
      return {kind:'ascended',beyondLimit:apt==='poor',aptitude:apt,rank:rank};
    }
    if(rank.realm===0){
      const row=AGE_MILESTONES.qi[rank.layer-1];
      const val=row?row[apt]:null;
      if(val===null)return {kind:'unreachable',beyondLimit:true,aptitude:apt,rank:rank};
      if(typeof val==='object'&&val.min!==undefined)return {kind:'min',minAge:val.min,beyondLimit:false,aptitude:apt,rank:rank};
      return {kind:'exact',targetAge:val,beyondLimit:false,aptitude:apt,rank:rank};
    }
    if(apt==='poor'){
      return {kind:'unreachable',beyondLimit:true,aptitude:apt,rank:rank};
    }
    const stRow=AGE_MILESTONES.stages[rank.realm];
    const arr=stRow?stRow[apt]:null;
    const val=arr?arr[rank.stage-1]:null;
    if(val===null||val===undefined)return {kind:'unreachable',beyondLimit:true,aptitude:apt,rank:rank};
    return {kind:'exact',targetAge:val,beyondLimit:false,aptitude:apt,rank:rank};
  }

  function compareRankPoint(pt,rank){
    const r=normalizeRealm(pt.realm);
    if(r===null)return 0;
    let sub=1;
    if(r===0)sub=Number.isFinite(pt.layer)?pt.layer:1;
    else if(pt.stage!==undefined)sub=normalizeStage(pt.stage)||1;
    if(rank.realm!==r)return rank.realm-r;
    return rank.sub-sub;
  }

  function evalCultivationCond(rule,s){
    if(!rule||typeof rule!=='object')return true;
    const rank=getCultivationRank(s);
    if(rule.realm!==undefined){
      if(typeof rule.realm==='number'||typeof rule.realm==='string'){
        const want=normalizeRealm(rule.realm);
        if(want===null||rank.realm!==want)return false;
      }else if(typeof rule.realm==='object'){
        const rRule={};
        if(rule.realm.eq!==undefined)rRule.eq=normalizeRealm(rule.realm.eq);
        if(rule.realm.min!==undefined)rRule.min=normalizeRealm(rule.realm.min);
        if(rule.realm.max!==undefined)rRule.max=normalizeRealm(rule.realm.max);
        if(!evalNumRange(rank.realm,rRule))return false;
      }
    }
    if(rule.layer!==undefined){
      if(rank.realm!==0||rank.layer===null)return false;
      if(!evalNumRange(rank.layer,rule.layer))return false;
    }
    if(rule.stage!==undefined){
      if(rank.stage===null)return false;
      if(Array.isArray(rule.stage)){
        if(!rule.stage.some(st=>normalizeStage(st)===rank.stage))return false;
      }else if(typeof rule.stage==='object'){
        const sRule={};
        if(rule.stage.eq!==undefined)sRule.eq=normalizeStage(rule.stage.eq);
        if(rule.stage.min!==undefined)sRule.min=normalizeStage(rule.stage.min);
        if(rule.stage.max!==undefined)sRule.max=normalizeStage(rule.stage.max);
        if(!evalNumRange(rank.stage,sRule))return false;
      }else{
        if(rank.stage!==normalizeStage(rule.stage))return false;
      }
    }
    if(rule.qiPct!==undefined&&!evalNumRange(rank.qiPct,rule.qiPct))return false;
    if(rule.min&&compareRankPoint(rule.min,rank)<0)return false;
    if(rule.max&&compareRankPoint(rule.max,rank)>0)return false;
    return true;
  }

  function evalAgePace(rule,s){
    if(!rule||typeof rule!=='object')return true;
    const ms=getAgeMilestone(s);
    const curAge=(s.m||0)/12;
    if(rule.beyondLimit!==undefined&&!!ms.beyondLimit!==!!rule.beyondLimit)return false;
    if(rule.status!==undefined){
      let status='on_track';
      if(ms.beyondLimit)status='beyond_limit';
      else if(ms.kind==='min')status=curAge<ms.minAge?'ahead':'on_track';
      else if(ms.kind==='exact'){
        if(curAge<ms.targetAge-1)status='ahead';
        else if(curAge>ms.targetAge+1)status='behind';
        else status='on_track';
      }
      if(Array.isArray(rule.status)){if(rule.status.indexOf(status)<0)return false}
      else if(rule.status!==status)return false;
    }
    if(rule.aheadBy!==undefined){
      if(ms.kind!=='exact')return false;
      const diff=ms.targetAge-curAge;
      if(diff<=0||!evalNumRange(diff,rule.aheadBy))return false;
    }
    if(rule.behindBy!==undefined){
      if(ms.kind!=='exact')return false;
      const diff=curAge-ms.targetAge;
      if(diff<=0||!evalNumRange(diff,rule.behindBy))return false;
    }
    return true;
  }

  function evalNumRange(val,rule){
    if(typeof rule==='number')return val===rule;
    if(!rule||typeof rule!=='object')return true;
    if(rule.eq!==undefined&&val!==rule.eq)return false;
    if(rule.min!==undefined&&val<rule.min)return false;
    if(rule.max!==undefined&&val>rule.max)return false;
    return true;
  }

  function evalCondition(cond,s,ee=ensureState(s)){
    if(!cond)return true;
    if(typeof cond==='function'){
      try{return !!cond(s,ee)}catch(e){return false}
    }
    if(Array.isArray(cond))return cond.every(c=>evalCondition(c,s,ee));
    if(typeof cond!=='object')return false;

    if(Array.isArray(cond.and)&&!cond.and.every(c=>evalCondition(c,s,ee)))return false;
    if(Array.isArray(cond.or)&&!cond.or.some(c=>evalCondition(c,s,ee)))return false;
    if(cond.not&&evalCondition(cond.not,s,ee))return false;
    if(cond.timedStatuses){
      for(const [id,required] of Object.entries(cond.timedStatuses)){
        const active=enabled&&(ee.statuses?.[id]?.until>s.m);
        if(active!==required)return false;
      }
    }

    if(cond.realm!==undefined){
      if(typeof cond.realm==='string'){
        const want=normalizeRealm(cond.realm);
        if(want===null||(s.realm||0)!==want)return false;
      }else if(!evalNumRange(s.realm||0,cond.realm))return false;
    }

    if(cond.cultivation!==undefined&&!evalCultivationCond(cond.cultivation,s))return false;

    if(cond.aptitude!==undefined){
      const apt=getAptitudeGroup(s);
      if(Array.isArray(cond.aptitude)){if(cond.aptitude.indexOf(apt)<0)return false}
      else if(cond.aptitude!==apt)return false;
    }

    if(cond.age!==undefined&&!evalNumRange(getAge(s),cond.age))return false;

    if(cond.agePace!==undefined&&!evalAgePace(cond.agePace,s))return false;

    if(cond.qiPct!==undefined){
      const max=Math.max(1,getNeed(s));
      const pct=(s.qi||0)/max;
      if(!evalNumRange(pct,cond.qiPct))return false;
    }

    if(cond.remainingLife!==undefined){
      const rem=(s.life||0)-getAge(s);
      if(!evalNumRange(rem,cond.remainingLife))return false;
    }

    if(cond.root!==undefined){
      const rootStr=String(s.root||'');
      if(typeof cond.root==='string'){
        if(rootStr.indexOf(cond.root)<0)return false;
      }else if(cond.root instanceof RegExp){
        if(!cond.root.test(rootStr))return false;
      }else if(typeof cond.root==='object'){
        if(cond.root.includes&&rootStr.indexOf(cond.root.includes)<0)return false;
        if(cond.root.tl!==undefined&&!!s.tl!==!!cond.root.tl)return false;
        if(cond.root.tname!==undefined&&s.tname!==cond.root.tname)return false;
      }
    }

    if(cond.items&&typeof cond.items==='object'){
      for(const k of Object.keys(cond.items)){
        const req=cond.items[k];
        const have=getItemCount(s,k,ee);
        if(typeof req==='number'){if(have<req)return false}
        else if(!evalNumRange(have,req))return false;
      }
    }

    if(cond.flags){
      for(const [id,rule] of Object.entries(cond.flags)){
        const value=flagValue(ee,id);
        if(typeof rule==='boolean'?value!==rule:!evalNumRange(value,rule))return false;
      }
    }
    if(cond.status&&typeof cond.status==='object'){
      const hurt=s.hurt||0;
      if(cond.status.hurtEq!==undefined&&hurt!==cond.status.hurtEq)return false;
      if(cond.status.hurtMin!==undefined&&hurt<cond.status.hurtMin)return false;
      if(cond.status.hurtMax!==undefined&&hurt>cond.status.hurtMax)return false;
      if(cond.status.dead!==undefined&&!!s.dead!==!!cond.status.dead)return false;
    }

    if(cond.history&&typeof cond.history==='object'){
      const h=ee.history||{};
      if(Array.isArray(cond.history.seen)&&!cond.history.seen.every(id=>(h[id]&&h[id].count>0)))return false;
      if(Array.isArray(cond.history.notSeen)&&cond.history.notSeen.some(id=>(h[id]&&h[id].count>0)))return false;
      if(cond.history.minCount&&typeof cond.history.minCount==='object'){
        for(const id of Object.keys(cond.history.minCount)){
          const cnt=(h[id]&&h[id].count)||0;
          if(cnt<cond.history.minCount[id])return false;
        }
      }
      if(cond.history.maxCount&&typeof cond.history.maxCount==='object'){
        for(const id of Object.keys(cond.history.maxCount)){
          const cnt=(h[id]&&h[id].count)||0;
          if(cnt>cond.history.maxCount[id])return false;
        }
      }
    }

    if(cond.choices&&typeof cond.choices==='object'){
      const ch=ee.choices||{};
      if(Array.isArray(cond.choices.picked)&&!cond.choices.picked.every(k=>!!ch[k]))return false;
      if(Array.isArray(cond.choices.notPicked)&&cond.choices.notPicked.some(k=>!!ch[k]))return false;
    }

    if(cond.chain&&typeof cond.chain==='object'){
      const cid=cond.chain.id;
      const cst=(cid&&ee.chains&&ee.chains[cid])||null;
      if(cond.chain.started===true&&!cst)return false;
      if(cond.chain.started===false&&cst)return false;
      if(cond.chain.completed===true&&!(cst&&cst.ended))return false;
      if(cond.chain.completed===false&&(cst&&cst.ended))return false;
      if(cond.chain.step!==undefined&&(!cst||cst.step!==cond.chain.step))return false;
      if(cond.chain.branch!==undefined&&(!cst||cst.branch!==cond.chain.branch))return false;
    }

    return true;
  }

  function isOnCooldown(ev,s,ee){
    const cd=ee.cooldowns&&ee.cooldowns[ev.id];
    if(!cd)return false;
    if(cd.untilTurn&&ee.turns<cd.untilTurn)return true;
    if(cd.untilMonth&&(s.m||0)<cd.untilMonth)return true;
    return false;
  }

  function canStartChainEvent(ev,ee){
    if(!ev.chain||!ev.chain.id)return true;
    const cst=ee.chains&&ee.chains[ev.chain.id];
    if(!cst)return ev.chain.isStart||ev.chain.step===1;
    if(cst.ended)return false;
    if(!ev.chain.allowRepeat&&Array.isArray(cst.visited)&&cst.visited.indexOf(ev.id)>=0)return false;
    if(Array.isArray(cst.visited)&&cst.visited.length>=MAX_CHAIN_STEPS)return false;
    return true;
  }

  // Preflight every possible outcome before displaying a choice or rolling its chance.
  function outcomeEffects(choice,outcome){
    return outcome.effects===undefined?choice.effects:outcome.effects;
  }

  function choiceAvailable(ch,s,ee){
    if(!evalCondition(ch.conditions,s,ee))return false;
    const outcomes=ch.chance===undefined?[ch]:[ch.success||ch,ch.failure||ch];
    return outcomes.every(outcome=>{
      const fx=outcomeEffects(ch,outcome);
      if(!fx)return true;
      if((s.stone||0)<(fx.stoneCost||0)+Math.max(0,-(fx.stone||0)))return false;
      if(resources.some(id=>id!=='stone'&&fx[id]<0&&(s[id]||0)<-fx[id]))return false;
      return Object.entries(fx.eventItems||{}).every(([id,delta])=>{
        const next=(ee.items[id]||0)+delta;
        return Number.isSafeInteger(next)&&next>=0&&next<=eventItems[id].max;
      });
    });
  }

  function isEventEligible(ev,s,activity,context){
    if(!ev||!s||s.dead)return false;
    const ee=ensureState(s);
    if(context?.actionId&&!worldCandidate(ev,context))return false;
    if(ev.world&&(!validWorldContext(context)||context.locationId!==ev.world.locationId||
      (context.worldId&&context.worldId!==ev.world.worldId)))return false;
    if(context!=null&&!validWorldContext(context))return false;
    if(activity!==undefined&&(!activities.has(activity)||
      (activity==='quan'?ev.activity!=='quan':ev.activity!==activity&&ev.activity!=='general')))return false;
    if(ev.maxPerLife&&(ee.history[ev.id]?.count||0)>=ev.maxPerLife)return false;
    if(isOnCooldown(ev,s,ee))return false;
    if(!canStartChainEvent(ev,ee))return false;
    if(!evalCondition(ev.conditions,s,ee))return false;
    return ev.choices.some(ch=>choiceAvailable(ch,s,ee));
  }

  function pickWeighted(candidates,recent,activity,context){
    if(!candidates.length)return null;
    const priority=Math.max(...candidates.map(ev=>ev.priority));
    const top=candidates.filter(ev=>ev.priority===priority);
    // Prefer unseen IDs. If all are recent, release the least recently seen.
    const oldest=Math.min(...top.map(ev=>recent.lastIndexOf(ev.id)));
    const pool=top.filter(ev=>recent.lastIndexOf(ev.id)===oldest);
    const groups=recent.map(id=>registry.get(id)?.group);
    const weights=pool.map(ev=>{
      const repeats=groups.filter(group=>group===ev.group).length;
      const sourceWeight=ev.activity===activity?selection.activityWeight:selection.generalWeight;
      const locationWeight=context&&(ev.world?.locationId===context.locationId||worldAffinity.get(ev.id)?.has(context.locationId))?2:1;
      return ev.weight*sourceWeight*Math.pow(selection.groupDecay,repeats)*locationWeight;
    });
    let draw=Math.random()*weights.reduce((a,b)=>a+b,0);
    for(let i=0;i<pool.length;i++){
      draw-=weights[i];
      if(draw<=0)return pool[i];
    }
    return pool[pool.length-1];
  }

  function worldCandidate(ev,context,targetId){
    if(!ev)return false;
    if(targetId&&ev.id!==targetId)return false;
    if(!context)return true;
    const location=global.ContentRegistry?.get(context.locationId);
    if(!location?.eventPool?.includes(ev.id))return false;
    if(context.actionId&&!global.WorldActionRegistry?.get(context.actionId)?.eventIds.includes(ev.id))return false;
    return !ev.world||ev.world.locationId===context.locationId;
  }

  // Read-only eligibility check before the world encounter roll; selecting here would draw RNG twice.
  function hasEligibleEvent(s,activity='general',context,targetId){
    if(!s||s.dead||!activities.has(activity)||context!=null&&!validWorldContext(context))return false;
    const ee=ensureState(s);
    if(ee.pending)return !context||worldCandidate(registry.get(ee.pending),context,targetId);
    for(const id of ee.queue){
      const ev=registry.get(id);
      if(ev&&worldCandidate(ev,context,targetId)&&isEventEligible(ev,s,activity,context))return true;
    }
    for(const ev of registry.values()){
      if(ev.chain&&!ev.chain.isStart&&ev.chain.step>1)continue;
      if(worldCandidate(ev,context,targetId)&&isEventEligible(ev,s,activity,context))return true;
    }
    return false;
  }

  // A preview is read-only with respect to scheduling and draw clocks.
  function selectNextEvent(s,activity='general',context,targetId){
    if(!s||s.dead||!activities.has(activity))return null;
    const ee=ensureState(s);
    if(ee.pending){
      const pending=get(ee.pending);
      return context&&!worldCandidate(pending,context,targetId)?null:pending;
    }
    if(context!=null&&!validWorldContext(context))return null;
    if(targetId){
      const target=registry.get(targetId);
      return target&&worldCandidate(target,context,targetId)&&isEventEligible(target,s,activity,context)?target:null;
    }
    for(const id of ee.queue){
      const ev=registry.get(id);
      if(ev&&worldCandidate(ev,context)&&isEventEligible(ev,s,activity,context))return ev;
    }
    const candidates=[];
    for(const ev of registry.values()){
      if(ev.chain&&!ev.chain.isStart&&ev.chain.step>1)continue;
      if(worldCandidate(ev,context)&&isEventEligible(ev,s,activity,context))candidates.push(ev);
    }
    return pickWeighted(candidates,ee.recent,activity,context);
  }

  function trigger(s,activity='general',context,targetId){
    if(!enabled||!s||s.dead)return null;
    const ee=ensureState(s);
    if(ee.pending)return get(ee.pending);
    if(!activities.has(activity))return null;
    if(context!=null&&!validWorldContext(context))return null;
    const ev=selectNextEvent(s,activity,context,targetId);
    // Empty opportunities also move the draw clock so small pools can recover.
    ee.turns++;
    if(!ev)return null;
    ee.queue=ee.queue.filter(id=>id!==ev.id);
    ee.pending=ev.id;
    ee.pendingActivity=activity;
    ee.pendingContext=context?{worldId:worldIdFor(context.locationId),locationId:context.locationId,
      ...(context.actionId?{actionId:context.actionId}:{})}:null;
    if(typeof stopAuto==='function')stopAuto();
    return ev;
  }

  function applyEffects(s,effects,source){
    if(!effects)return;
    if(typeof effects==='function'){effects(s,ensureState(s));normalizePillGrades(s);return}
    if(typeof effects!=='object')return;

    const statNames={stone:'linh thạch',herb:'linh thảo',pill:'Tụ Linh Đan',heal:'Hồi Thương Đan',qi:'tu vi',life:'năm thọ nguyên',alch:'kinh nghiệm luyện đan'};
    const before=Object.fromEntries(Object.keys(statNames).map(key=>[key,s[key]||0]));
    const multiplierBefore=s.mult||1;
    const receipts=[];
    if(effects.daoCo){
      const receipt=DaoCo.reward(s,effects.daoCo);
      if(receipt)receipts.push(receipt);
    }
    if(effects.eventItems){
      const inventory=s.ee.items;
      for(const [id,delta] of Object.entries(effects.eventItems)){
        const qty=(inventory[id]||0)+delta;
        receipts.push((delta>0?'+':'')+delta+' '+eventItems[id].n);
        if(qty)inventory[id]=qty;
        else delete inventory[id];
      }
    }
    if(effects.gardenReward){
      const message=LinhDuoc.reward(s,effects.gardenReward);
      receipts.push(message);
    }
    if(effects.recipe&&DanDao.discover(s,effects.recipe))receipts.push("Khám phá đan phương "+DanDao.recipe(s,effects.recipe).name);
    if(effects.flags)Object.assign(s.ee.flags,effects.flags);
    if(effects.flags?.masterGuidance===true&&typeof needsInsight==='function'&&needsInsight(s)){
      s.insightRealm=s.realm;
      say('Nhờ cao nhân chỉ điểm, ngươi đã ngộ đạo ở cảnh giới '+REALMS[s.realm]+'.','g');
    }

    const stone0=s.stone||0;

    if(Number.isFinite(effects.stone)||effects.stoneCost)s.stone=stone0+(effects.stone||0)-(effects.stoneCost||0);
    if(Number.isFinite(effects.herb)&&effects.herb!==0){
      if(effects.herb>0){
        const quality=Number.isFinite(effects.herbQuality)?effects.herbQuality:1;
        LinhDuoc.addGeneric(s,effects.herb,quality);
      }else{
        LinhDuoc.consume(s,-effects.herb);
      }
    }
    if(Number.isFinite(effects.pill))s.pill=Math.max(0,(s.pill||0)+effects.pill);
    if(Number.isFinite(effects.heal))s.heal=Math.max(0,(s.heal||0)+effects.heal);
    if(effects.pillGrade)recordPillGrade(s,'pill',effects.pillGrade,effects.pill);
    if(effects.pill<0||effects.heal<0)normalizePillGrades(s);
    if(Number.isFinite(effects.alch))s.alch=Math.max(0,(s.alch||0)+effects.alch);

    if(Number.isFinite(effects.qi)){
      const max=getNeed(s);
      s.qi=Math.max(0,typeof TOP!=='undefined'&&s.realm>=TOP?(s.qi||0)+effects.qi:Math.min(max,(s.qi||0)+effects.qi));
    }
    if(Number.isFinite(effects.qiPct)){
      const max=getNeed(s);
      const delta=effects.qiPct>=0?Math.floor(max*effects.qiPct):Math.floor((s.qi||0)*effects.qiPct);
      s.qi=Math.max(0,typeof TOP!=='undefined'&&s.realm>=TOP?(s.qi||0)+delta:Math.min(max,(s.qi||0)+delta));
    }
    let loss;
    if(Number.isFinite(effects.qiLoss)){
      const before=Math.max(0,s.qi||0);
      s.qi=Math.max(0,before+Math.floor(-before*effects.qiLoss));
      loss=before-s.qi;
    }
    if(Number.isFinite(effects.qiScale)){
      const max=getNeed(s);
      const add=typeof kyngo==='function'?kyngo(effects.qiScale,s):Math.floor(max*effects.qiScale*0.0015*(1+.4*(s.realm||0)));
      s.qi=Math.max(0,typeof TOP!=='undefined'&&s.realm>=TOP?(s.qi||0)+add:Math.min(max,(s.qi||0)+add));
    }

    if(Number.isFinite(effects.life))s.life=Math.max(1,(s.life||1)+effects.life);
    if(Number.isFinite(effects.mult))s.mult=Math.max(0.1,Math.round(((s.mult||1)+effects.mult)*100)/100);
    if(Number.isFinite(effects.multScale))s.mult=Math.max(0.1,Math.round((s.mult||1)*effects.multScale*100)/100);
    if(Number.isFinite(effects.months)&&effects.months>0){
      const beforeMonth=s.m||0;
      if(s.seclusion?.active)DanDao.settle(s);
      s.m=(s.m||0)+effects.months;
      if(s.seclusion?.active){
        DanDao.settle(s,s.seclusion.mode==='refine'?'meditate':'quan');
        WorldEngine.advanceSeclusion(s,beforeMonth);
        Seclusion.progress(s,effects.months,true);
        Seclusion.checkLife(s);
      }
      pruneStatuses(s);
    }
    if(statusDefs.has(effects.removeTimedStatus))delete pruneStatuses(s)[effects.removeTimedStatus];
    if(statusDefs.has(effects.timedStatus)){
      const def=statusDefs.get(effects.timedStatus);
      pruneStatuses(s)[effects.timedStatus]={until:s.m+def.duration,source};
    }

    if(Number.isFinite(effects.hurt)&&effects.hurt>0){
      if(typeof hurtUp==='function')hurtUp(effects.hurt,s);
      else{s.hurt=Math.max(s.hurt||0,effects.hurt);s.hm=0}
    }
    if(Number.isFinite(effects.healHurt)&&effects.healHurt>0&&(s.hurt||0)>0){
      s.hurt=Math.max(0,(s.hurt||0)-effects.healHurt);
      s.hm=0;
    }
    if(s.seclusion?.v===1){
      if(effects.vitalityDamage&&s.seclusion.active){
        s.seclusion.lifeDamage=Math.min(Number.MAX_SAFE_INTEGER,
          (s.seclusion.lifeDamage||0)+effects.vitalityDamage);
        receipts.push('Sinh cơ hao thêm '+effects.vitalityDamage+' tháng');
        Seclusion.checkLife(s);
      }
      if(effects.seclusionInstability){
        const old=s.seclusion.instability;
        s.seclusion.instability=Math.min(100,Math.max(0,old+effects.seclusionInstability));
        const delta=s.seclusion.instability-old;
        if(delta)receipts.push((delta>0?'+':'')+fmtDecimal(delta)+' bất ổn tâm cảnh');
      }
      if(effects.seclusionExit&&s.seclusion.active&&Seclusion.exit(s,true))receipts.push('Đã xuất quan');
    }

    if(typeof ProgressiveCultivation!=='undefined')ProgressiveCultivation.cap(s);
    if(!effects.noBonus&&typeof stoneBonus==='function')stoneBonus(stone0,s);

    for(const [key,name] of Object.entries(statNames)){
      const delta=(s[key]||0)-before[key];
      if(delta)receipts.push((delta>0?'+':'')+fmtDecimal(delta)+' '+name);
    }
    const cappedGain=(effects.qiScale>0||effects.qi>0||effects.qiPct>0)&&s.qi===before.qi;
    // The fallback narrative omits the original description of any multiplier change.
    const multiplierDelta=(s.mult||1)-multiplierBefore;
    if(cappedGain&&multiplierDelta)receipts.push((multiplierDelta>0?'+':'')+fmtDecimal(multiplierDelta)+' hệ số tu luyện');
    const summary=receipts.join(' · ');
    const narrative=cappedGain?'Ngươi kết thúc lần tham ngộ này.':effects.log;
    if(typeof say==='function'&&(narrative||summary)){
      say([narrative,summary].filter(Boolean).join(' '),effects.logColor||'',{event:get(source),effects});
    }
    if(loss>0&&get(source)?.activity!=='quan'&&typeof say==='function')
      say('Mất '+fmtQiAmount(loss)+' tu vi.',effects.logColor||'b','adverse');
    return summary||narrative;

  }

  function recordCooldown(ev,s,ee){
    if(!ev.cooldown)return;
    const t=ev.cooldown.turns||0,m=ev.cooldown.months||0;
    if(t<=0&&m<=0)return;
    ee.cooldowns[ev.id]={
      untilTurn:t>0?ee.turns+t:0,
      untilMonth:m>0?(s.m||0)+m:0
    };
  }

  function updateChainState(ev,outcome,ee){
    const chMeta=ev.chain;
    const outChain=(outcome&&outcome.chain)||null;
    const cid=(outChain&&outChain.id)||(chMeta&&chMeta.id)||null;
    if(!cid)return;

    const cst=ee.chains[cid]||(ee.chains[cid]={step:0,branch:null,visited:[],ended:false});
    if(cst.visited.indexOf(ev.id)<0)cst.visited.push(ev.id);
    if(outChain&&Number.isFinite(outChain.step))cst.step=outChain.step;
    else if(chMeta&&Number.isFinite(chMeta.step))cst.step=chMeta.step;
    if(outChain&&outChain.branch!==undefined)cst.branch=outChain.branch;
    if((outChain&&outChain.end)||(chMeta&&chMeta.isEnd))cst.ended=true;
    if(cst.visited.length>=MAX_CHAIN_STEPS)cst.ended=true;
  }

  function queueFollowUp(ev,outcome,ee){
    const rawList=[];
    if(outcome&&typeof outcome.unlock==='string')rawList.push(outcome.unlock);
    if(outcome&&Array.isArray(outcome.unlock))rawList.push.apply(rawList,outcome.unlock);
    if(outcome&&typeof outcome.next==='string')rawList.push(outcome.next);

    for(const nextId of rawList){
      if(typeof nextId!=='string'||!nextId.trim())continue;
      if(nextId===ev.id)continue;
      const target=registry.get(nextId);
      if(!target)continue;
      if(target.chain&&target.chain.id){
        const cst=ee.chains[target.chain.id];
        if(cst){
          if(cst.ended)continue;
          if(!target.chain.allowRepeat&&cst.visited.indexOf(nextId)>=0)continue;
          if(cst.visited.length>=MAX_CHAIN_STEPS)continue;
        }
      }
      if(ee.queue.indexOf(nextId)<0)ee.queue.push(nextId);
    }
  }

  function conditionHint(cond,s,ee){
    if(!cond||typeof cond!=='object')return 'Chưa đáp ứng điều kiện của lựa chọn';
    if(Array.isArray(cond.and)){
      const failed=cond.and.find(part=>!evalCondition(part,s,ee));
      if(failed)return conditionHint(failed,s,ee);
    }
    if(Array.isArray(cond.or))return 'Cần một trong các điều kiện: '+cond.or.map(part=>conditionHint(part,s,ee)).join(' hoặc ');
    if(cond.not&&evalCondition(cond.not,s,ee))return 'Không thể chọn khi điều kiện xung đột đang có hiệu lực';
    const realmName=index=>typeof REALMS!=='undefined'?REALMS[index]||index:index;
    if(cond.realm!==undefined&&!evalCondition({realm:cond.realm},s,ee)){
      if(cond.realm?.min!==undefined)return 'Cần cảnh giới '+realmName(cond.realm.min);
      if(cond.realm?.max!==undefined)return 'Chỉ dùng trước cảnh giới '+realmName(cond.realm.max+1);
      return 'Cần cảnh giới '+realmName(cond.realm?.eq??normalizeRealm(cond.realm));
    }
    if(cond.items&&!evalCondition({items:cond.items},s,ee)){
      const missing=Object.entries(cond.items).filter(([id,rule])=>!evalCondition({items:{[id]:rule}},s,ee));
      return 'Thiếu: '+missing.map(([id,rule])=>{
        const required=typeof rule==='number'?rule:rule.min??rule.eq;
        const have=getItemCount(s,id,ee);
        return (required!==undefined&&have<required?fmtNum(required-have)+' ':'')+(inventory[id]?.n||id);
      }).join(', ');
    }
    if(cond.age!==undefined&&!evalCondition({age:cond.age},s,ee))return cond.age?.min!==undefined?
      'Cần ít nhất '+cond.age.min+' tuổi':'Chưa đúng độ tuổi của cơ duyên';
    if(cond.remainingLife!==undefined&&!evalCondition({remainingLife:cond.remainingLife},s,ee))return cond.remainingLife?.min!==undefined?
      'Cần còn ít nhất '+cond.remainingLife.min+' năm thọ nguyên':'Chưa đúng mức thọ nguyên của cơ duyên';
    if(cond.status&&!evalCondition({status:cond.status},s,ee)){
      if(cond.status.hurtMax!==undefined)return 'Thương thế phải ở mức '+cond.status.hurtMax+' hoặc thấp hơn';
      if(cond.status.hurtMin!==undefined)return 'Cần thương thế ở mức '+cond.status.hurtMin+' hoặc cao hơn';
      return 'Trạng thái nhân vật chưa phù hợp';
    }
    if(cond.cultivation&&!evalCondition({cultivation:cond.cultivation},s,ee))return 'Cần đạt mốc tu luyện của cơ duyên';
    if(cond.chain&&!evalCondition({chain:cond.chain},s,ee))return 'Cần đúng bước trong chuỗi cơ duyên';
    if(cond.choices&&!evalCondition({choices:cond.choices},s,ee))return 'Cần lựa chọn phù hợp ở cơ duyên trước';
    if(cond.history&&!evalCondition({history:cond.history},s,ee))return 'Cần lịch sử cơ duyên phù hợp';
    if(cond.flags&&!evalCondition({flags:cond.flags},s,ee))return 'Cần hoàn thành mốc cơ duyên trước';
    if(cond.aptitude)return 'Cần tư chất phù hợp';
    if(cond.agePace)return 'Cần đạt mốc tuổi tu luyện phù hợp';
    if(cond.qiPct)return 'Cần mức tu vi phù hợp';
    if(cond.root)return 'Cần linh căn phù hợp';
    return 'Chưa đáp ứng điều kiện của lựa chọn';
  }
  function describeChoice(ch,s,ee,enabled){
    const lines=[];
    if(!enabled){
      const missing=Object.entries(ch.conditions?.items||{}).filter(([id,rule])=>!evalCondition({items:{[id]:rule}},s,ee));
      const quantity=rule=>typeof rule==='number'?rule:rule.eq??rule.min??null;
      const names=missing.map(([id,rule])=>{
        const required=quantity(rule),have=getItemCount(s,id,ee);
        return required!==null&&have<required?fmtNum(required-have)+' '+inventory[id].n:
          inventory[id].n+(required!==null?' (cần '+fmtNum(required)+')':'');
      });
      lines.push(names.length?'Thiếu: '+names.join(', '):conditionHint(ch.conditions,s,ee));
    }
    const outcomes=ch.chance===undefined?[['',ch]]:[['Thành công',ch.success||ch],['Thất bại',ch.failure||ch]];
    for(const [label,outcome] of outcomes){
      const fx=outcomeEffects(ch,outcome)||{};
      const costs=[],rewards=[],consequences=[];
      for(const [id,qty] of [...resources.map(id=>[id,fx[id]]),...Object.entries(fx.eventItems||{})]){
        const cost=(id==='stone'?(fx.stoneCost||0):0)+Math.max(0,-(qty||0));
        const name=inventory[id].n.toLocaleLowerCase('vi-VN');
        if(cost)costs.push(cost+' '+name);
        if(qty>0)rewards.push(qty+' '+name+(id==='pill'&&fx.pillGrade?' '+ITEM_QUALITY[fx.pillGrade]:''));
      }
      const stoneGain=(fx.stone||0)-(fx.stoneCost||0);
      const stoneBonus=!fx.noBonus&&stoneGain>0?stoneGain*Math.floor(s.realm/2):0;
      if(stoneBonus)rewards.push(stoneBonus+' linh thạch cơ duyên');
      if(fx.gardenReward==='spring'){
        const amount=Math.min(12,LinhDuoc.springRoom(s));
        if(amount>0)rewards.push(fmtDecimal(amount)+' linh dịch');
        else consequences.push('Bình đã đầy');
      }
      if(fx.gardenReward==='seed'||fx.gardenReward==='ancient')rewards.push(fx.gardenReward==='seed'?'1 hạt giống Linh Điền':'1 hạt cổ Linh Điền');
      if(fx.months)consequences.push('Qua '+fmtT(fx.months));
      if(fx.qiScale>0||fx.qi>0||fx.qiPct>0){
        if(s.realm>=TOP||s.qi<getNeed(s))consequences.push(fx.qiScale>0&&fx.qiScale<=6&&!fx.qi&&!fx.qiPct?'Tăng nhẹ tu vi':'Tăng tu vi');
      }
      if(fx.qiLoss||fx.qi<0||fx.qiPct<0)consequences.push('Mất tu vi');
      if(fx.recipe&&!DanDao.known(s,fx.recipe))rewards.push('đan phương '+DanDao.recipe(s,fx.recipe).name);
      if(fx.alch>0)rewards.push(fx.alch+' kinh nghiệm luyện đan');
      if(fx.daoCo&&s.daoCo?.preparation){
        const prep=s.daoCo.preparation;
        if(fx.daoCo==='spring')rewards.push('Tinh thuần +'+Math.min(15,100-prep.purity));
        if(fx.daoCo==='cave'){
          rewards.push('Kinh mạch +'+Math.min(15,100-prep.meridians));
          consequences.push('Bất ổn −'+Math.min(12,prep.instability));
        }
      }
      if(fx.life>0)rewards.push(fx.life+' năm thọ nguyên');
      if(fx.mult>0||fx.multScale>1)consequences.push('Tăng tốc độ tu luyện');
      if(fx.hurt)consequences.push('Bị thương');
      if(fx.healHurt)consequences.push('Giảm thương thế');
      if(fx.seclusionInstability)consequences.push('Bất ổn tâm cảnh '+(fx.seclusionInstability>0?'+':'')+fx.seclusionInstability);
      if(fx.vitalityDamage)consequences.push('Hao thêm '+fx.vitalityDamage+' tháng sinh cơ');
      if(fx.seclusionExit)consequences.push('Xuất quan');
      if(fx.timedStatus){
        const status=statusDefs.get(fx.timedStatus);
        consequences.push(status.name+' ('+status.duration+' tháng)');
      }
      if(fx.removeTimedStatus)consequences.push('Hóa giải '+statusDefs.get(fx.removeTimedStatus).name+' nếu đang có');
      const parts=[costs.length?'Tốn '+costs.join(', '):'',rewards.length?'Nhận '+rewards.join(', '):'',...consequences].filter(Boolean);
      if(label)lines.push(label+' ('+Math.round((label==='Thành công'?ch.chance:1-ch.chance)*100)+'%): '+(parts.join(' · ')||'Không đổi chỉ số'));
      else lines.push(parts.join(' · ')||'Không đổi chỉ số');
    }
    return lines;
  }

  function getChoicesFor(ev,s){
    const ee=ensureState(s);
    const eligible=isEventEligible(ev,s,ee.pendingActivity||undefined,ee.pendingContext);
    return ev.choices.map(ch=>{
      const enabled=eligible&&choiceAvailable(ch,s,ee);
      return {id:ch.id,label:ch.label,enabled,def:ch,details:describeChoice(ch,s,ee,enabled)};
    });
  }

  function choose(s,choiceId){
    if(!s||s.dead)return {ok:false,reason:'invalid-state'};
    const ee=ensureState(s);
    if(!ee.pending)return {ok:false,reason:'no-pending-event'};
    const ev=registry.get(ee.pending);
    if(!ev){clearPending(s);return {ok:false,reason:'unknown-event'}}

    const ch=ev.choices.find(c=>c.id===choiceId);
    if(!ch)return {ok:false,reason:'unknown-choice'};
    if(!isEventEligible(ev,s,ee.pendingActivity||undefined,ee.pendingContext)||!choiceAvailable(ch,s,ee))return {ok:false,reason:'condition-failed'};

    clearPending(s);

    let outcome=ch;
    let succeeded=null;
    if(typeof ch.chance==='number'&&(ch.success||ch.failure)){
      succeeded=Math.random()<ch.chance;
      outcome=succeeded?(ch.success||ch):(ch.failure||ch);
    }

    const summary=applyEffects(s,outcomeEffects(ch,outcome),ev.id);

    const prev=ee.history[ev.id]||{count:0,lastTurn:0,lastMonth:0,lastChoice:null};
    ee.history[ev.id]={
      count:prev.count+1,
      lastTurn:ee.turns,
      lastMonth:s.m||0,
      lastChoice:ch.id
    };
    ee.choices[ev.id+'.'+ch.id]=(ee.choices[ev.id+'.'+ch.id]||0)+1;

    ee.recent=ee.recent.concat(ev.id).slice(-selection.recentWindow);
    recordCooldown(ev,s,ee);
    updateChainState(ev,outcome,ee);
    queueFollowUp(ev,outcome,ee);

    if(outcome.card&&typeof fxCard==='function'&&!s.dead){
      const cardData=clone(outcome.card);
      setTimeout(()=>{if(!s.dead)fxCard(cardData)},0);
    }

    return {ok:true,eventId:ev.id,choiceId:ch.id,succeeded:succeeded,summary};
  }

  global.EventEngine={
    statusRows,effectiveMonths,pruneStatuses,
    isEnabled,
    setEnabled,
    register,
    setWorldAffinity,
    get,
    list,
    clear,
    ensureState,
    restoreState,
    hasPending,
    clearPending,
    evalCondition,
    getCultivationRank,
    getAptitudeGroup,
    getAgeMilestone,
    normalizeRealm,
    isEventEligible,
    selectNextEvent,
    hasEligibleEvent,
    trigger,
    itemRows,itemDefinition,
    getChoicesFor,
    choose
  };
})(typeof window!=='undefined'?window:globalThis);
