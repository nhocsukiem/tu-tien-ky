// ===== EVENT ENGINE (PHASE 1) =====
// Modular event registry, condition evaluator, cooldowns, branching chains, and save/load state.
// Default feature flag is OFF so legacy EV / EVENTS / PASS remain untouched unless enabled.
(function(global){
  'use strict';

  const MAX_CHAIN_STEPS=20;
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

  function isEnabled(){return !!enabled}
  function setEnabled(v){enabled=!!v;return enabled}

  function clone(v){
    if(v==null||typeof v!=='object')return v;
    if(Array.isArray(v))return v.map(clone);
    const out={};
    for(const k of Object.keys(v))out[k]=clone(v[k]);
    return out;
  }

  function createEmptyState(){
    return {
      pending:null,
      turns:0,
      history:{},
      choices:{},
      cooldowns:{},
      chains:{},
      queue:[]
    };
  }

  function ensureState(s){
    if(!s||typeof s!=='object')return createEmptyState();
    if(!s.ee||typeof s.ee!=='object'||Array.isArray(s.ee))s.ee={};
    const st=s.ee;
    st.pending=(typeof st.pending==='string'&&st.pending.trim())?st.pending:null;
    st.turns=(Number.isFinite(st.turns)&&st.turns>=0)?Math.floor(st.turns):0;
    if(!st.history||typeof st.history!=='object'||Array.isArray(st.history))st.history={};
    if(!st.choices||typeof st.choices!=='object'||Array.isArray(st.choices))st.choices={};
    if(!st.cooldowns||typeof st.cooldowns!=='object'||Array.isArray(st.cooldowns))st.cooldowns={};
    if(!st.chains||typeof st.chains!=='object'||Array.isArray(st.chains))st.chains={};
    if(!Array.isArray(st.queue))st.queue=[];
    else st.queue=st.queue.filter(x=>typeof x==='string'&&x.trim());
    return st;
  }

  function hasPending(s){
    if(!s||!s.ee||!s.ee.pending)return false;
    return registry.has(s.ee.pending);
  }

  function clearPending(s){
    if(s&&s.ee)s.ee.pending=null;
  }

  function validateEventDef(def){
    if(!def||typeof def!=='object')throw new Error('EventEngine.register: event definition must be an object');
    if(typeof def.id!=='string'||!def.id.trim())throw new Error('EventEngine.register: event id must be a non-empty string');
    const id=def.id.trim();
    if(registry.has(id))throw new Error('EventEngine.register: duplicate event id "'+id+'"');
    if(typeof def.title!=='string'||!def.title.trim())throw new Error('EventEngine.register: event "'+id+'" must have a title');
    if(!Array.isArray(def.choices)||def.choices.length===0)throw new Error('EventEngine.register: event "'+id+'" must define at least one choice');
    const seenChoices=new Set();
    for(const ch of def.choices){
      if(!ch||typeof ch!=='object')throw new Error('EventEngine.register: invalid choice in "'+id+'"');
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
      choices:def.choices.map(ch=>Object.assign({},ch))
    };
    registry.set(id,normalized);
    return normalized;
  }

  function get(id){return typeof id==='string'?registry.get(id)||null:null}
  function list(){return Array.from(registry.values())}
  function clear(){registry.clear()}

  function getNeed(s){
    if(typeof need==='function')return need();
    if(typeof NEEDT!=='undefined'&&Array.isArray(NEEDT)){
      return 24*Math.pow(3,s.realm)*NEEDT[Math.min(s.realm,9)];
    }
    return 1;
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

  function evalCondition(cond,s,ee){
    if(!cond)return true;
    if(typeof cond==='function'){
      try{return !!cond(s,ee)}catch(e){return false}
    }
    if(Array.isArray(cond))return cond.every(c=>evalCondition(c,s,ee));
    if(typeof cond!=='object')return false;

    if(Array.isArray(cond.and)&&!cond.and.every(c=>evalCondition(c,s,ee)))return false;
    if(Array.isArray(cond.or)&&!cond.or.some(c=>evalCondition(c,s,ee)))return false;
    if(cond.not&&evalCondition(cond.not,s,ee))return false;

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
        let have=0;
        if(k==='bdp')have=(s.bdp&&s.bdp[s.realm])||0;
        else have=s[k]||0;
        if(typeof req==='number'){if(have<req)return false}
        else if(!evalNumRange(have,req))return false;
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

  function isEventEligible(ev,s){
    if(!ev||!s||s.dead)return false;
    const ee=ensureState(s);
    if(isOnCooldown(ev,s,ee))return false;
    if(!canStartChainEvent(ev,ee))return false;
    if(!evalCondition(ev.conditions,s,ee))return false;
    return ev.choices.some(ch=>evalCondition(ch.conditions,s,ee));
  }

  function pickWeighted(candidates){
    if(!candidates.length)return null;
    let maxPrio=-Infinity;
    for(const ev of candidates)if(ev.priority>maxPrio)maxPrio=ev.priority;
    const top=candidates.filter(ev=>ev.priority===maxPrio);
    const total=top.reduce((sum,ev)=>sum+ev.weight,0);
    if(total<=0)return top[0];
    let r=Math.random()*total;
    for(const ev of top){
      r-=ev.weight;
      if(r<=0)return ev;
    }
    return top[top.length-1];
  }

  function selectNextEvent(s){
    const ee=ensureState(s);
    const deferred=[];
    let chosen=null;
    while(ee.queue.length>0){
      const qid=ee.queue.shift();
      const qev=registry.get(qid);
      if(!qev)continue;
      if(qev.chain&&qev.chain.id){
        const cst=ee.chains&&ee.chains[qev.chain.id];
        if(cst&&(cst.ended||(!qev.chain.allowRepeat&&Array.isArray(cst.visited)&&cst.visited.indexOf(qev.id)>=0)))continue;
      }
      if(isEventEligible(qev,s)){chosen=qev;break}
      if(deferred.indexOf(qid)<0)deferred.push(qid);
    }
    if(deferred.length)ee.queue=deferred.concat(ee.queue);
    if(chosen)return chosen;
    const candidates=[];
    for(const ev of registry.values()){
      if(ev.chain&&!ev.chain.isStart&&ev.chain.step>1)continue;
      if(isEventEligible(ev,s))candidates.push(ev);
    }
    return pickWeighted(candidates);
  }

  function trigger(s){
    if(!enabled||!s||s.dead)return null;
    const ee=ensureState(s);
    if(ee.pending)return get(ee.pending);
    const ev=selectNextEvent(s);
    if(!ev)return null;
    ee.turns++;
    ee.pending=ev.id;
    if(typeof nextEv==='function')s.evT=nextEv();
    if(typeof stopAuto==='function')stopAuto();
    return ev;
  }

  function applyEffects(s,effects){
    if(!effects)return;
    if(typeof effects==='function'){effects(s,ensureState(s));return}
    if(typeof effects!=='object')return;

    const stone0=s.stone||0;

    if(Number.isFinite(effects.stone))s.stone=Math.max(0,(s.stone||0)+effects.stone);
    if(Number.isFinite(effects.herb)&&effects.herb!==0){
      if(effects.herb>0&&typeof addHerb==='function')addHerb(effects.herb,Number.isFinite(effects.herbQuality)?effects.herbQuality:1);
      else s.herb=Math.max(0,(s.herb||0)+effects.herb);
    }
    if(Number.isFinite(effects.pill))s.pill=Math.max(0,(s.pill||0)+effects.pill);
    if(Number.isFinite(effects.heal))s.heal=Math.max(0,(s.heal||0)+effects.heal);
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
    if(Number.isFinite(effects.qiScale)){
      const max=getNeed(s);
      const add=typeof kyngo==='function'?kyngo(effects.qiScale):Math.floor(max*effects.qiScale*0.0015*(1+.4*(s.realm||0)));
      s.qi=Math.max(0,typeof TOP!=='undefined'&&s.realm>=TOP?(s.qi||0)+add:Math.min(max,(s.qi||0)+add));
    }

    if(Number.isFinite(effects.life))s.life=Math.max(1,(s.life||1)+effects.life);
    if(Number.isFinite(effects.mult))s.mult=Math.max(0.1,Math.round(((s.mult||1)+effects.mult)*100)/100);
    if(Number.isFinite(effects.multScale))s.mult=Math.max(0.1,Math.round((s.mult||1)*effects.multScale*100)/100);
    if(Number.isFinite(effects.months)&&effects.months>0)s.m=(s.m||0)+effects.months;

    if(Number.isFinite(effects.hurt)&&effects.hurt>0){
      if(typeof hurtUp==='function')hurtUp(effects.hurt);
      else{s.hurt=Math.max(s.hurt||0,effects.hurt);s.hm=0}
    }
    if(Number.isFinite(effects.healHurt)&&effects.healHurt>0&&(s.hurt||0)>0){
      s.hurt=Math.max(0,(s.hurt||0)-effects.healHurt);
      s.hm=0;
    }

    if(!effects.noBonus&&typeof stoneBonus==='function')stoneBonus(stone0);

    if(typeof effects.log==='string'&&effects.log){
      if(typeof say==='function')say(effects.log,effects.logColor||'');
      else if(Array.isArray(s.log)){s.log.unshift({t:effects.log,c:effects.logColor||''});s.log=s.log.slice(0,40)}
    }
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

  function getChoicesFor(ev,s){
    const ee=ensureState(s);
    return ev.choices.map(ch=>({
      id:ch.id,
      label:ch.label,
      enabled:evalCondition(ch.conditions,s,ee),
      def:ch
    }));
  }

  function choose(s,choiceId){
    if(!s||s.dead)return {ok:false,reason:'invalid-state'};
    const ee=ensureState(s);
    if(!ee.pending)return {ok:false,reason:'no-pending-event'};
    const ev=registry.get(ee.pending);
    if(!ev){ee.pending=null;return {ok:false,reason:'unknown-event'}}

    const ch=ev.choices.find(c=>c.id===choiceId);
    if(!ch)return {ok:false,reason:'unknown-choice'};
    if(!evalCondition(ch.conditions,s,ee))return {ok:false,reason:'condition-failed'};

    ee.pending=null;

    let outcome=ch;
    let succeeded=null;
    if(typeof ch.chance==='number'&&(ch.success||ch.failure)){
      succeeded=Math.random()<ch.chance;
      outcome=succeeded?(ch.success||ch):(ch.failure||ch);
    }

    const eff=outcome.effects!==undefined?outcome.effects:ch.effects;
    applyEffects(s,eff);

    const prev=ee.history[ev.id]||{count:0,lastTurn:0,lastMonth:0,lastChoice:null};
    ee.history[ev.id]={
      count:prev.count+1,
      lastTurn:ee.turns,
      lastMonth:s.m||0,
      lastChoice:ch.id
    };
    ee.choices[ev.id+'.'+ch.id]=(ee.choices[ev.id+'.'+ch.id]||0)+1;

    recordCooldown(ev,s,ee);
    updateChainState(ev,outcome,ee);
    queueFollowUp(ev,outcome,ee);

    if(outcome.card&&typeof fxCard==='function'&&!s.dead){
      const cardData=clone(outcome.card);
      setTimeout(()=>{if(!s.dead)fxCard(cardData)},0);
    }

    return {ok:true,eventId:ev.id,choiceId:ch.id,succeeded:succeeded};
  }

  global.EventEngine={
    isEnabled,
    setEnabled,
    register,
    get,
    list,
    clear,
    ensureState,
    hasPending,
    clearPending,
    evalCondition,
    getCultivationRank,
    getAptitudeGroup,
    getAgeMilestone,
    normalizeRealm,
    isEventEligible,
    selectNextEvent,
    trigger,
    getChoicesFor,
    choose
  };
})(typeof window!=='undefined'?window:globalThis);
