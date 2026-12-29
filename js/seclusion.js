// Continuous seclusion uses the existing cultivation clock and shared save state.
const Seclusion=(()=>{
  ContentRegistry.defineType('cultivation-mode');
  const rules=ContentRegistry.register({id:'cultivation-mode:seclusion',type:'cultivation-mode',name:'Bế quan',
    bonusCalm:.12,bonusStrained:.06,instabilityPerMonth:.45,riskAt:55,foundationChance:.12,
    insightChance:.16,insightMonths:36,maxFoundationAwards:2,deathBonus:.18,deathVitalityCost:2,
    deathInjuryChance:.025,deathFoundationChance:.018,deathPrepFactor:2/3,deathBreakthroughBonus:.05,
    pillInterval:12,lifeWarningFraction:.10});
  // Động phủ theo nơi đang dừng chân. Không lưu hạng vào save: đổi địa điểm là đổi nơi bế quan.
  const caveSites=Object.freeze({
    'location:coctu':Object.freeze({name:'Động phủ Cốc Tụ Linh',rank:'Hoàng',art:'img/world/coc-tu-linh-hd.jpg',detail:'Linh khí trong cốc tụ quanh vách đá và mạch suối.'}),
    'location:sonmon':Object.freeze({name:'Tĩnh thất Sơn Môn',rank:'Huyền',art:'img/world/son-mon-hd.jpg',detail:'Tĩnh thất kín gió, linh mạch đều và dễ điều tức.'}),
    'location:loirung':Object.freeze({name:'Hang đá ven rừng',rank:'Phàm',art:'img/retreat-cave.webp',detail:'Vách đá thô sơ che mưa gió, linh khí còn tản mát.'}),
    'location:vanhai':Object.freeze({name:'Động phủ Vân Hải',rank:'Địa',art:'img/world/world-hero.webp',detail:'Mây linh dồn về động phủ, linh tức đậm đặc.'}),
    'location:quantinh':Object.freeze({name:'Động phủ Quan Tinh',rank:'Thiên',art:'img/world/dong-chau-thanh-son.webp',detail:'Đạo vận tinh tú thấm vào từng vách đá.'})
  });
  const roughCave=Object.freeze({name:'Hang đá sơ sài',rank:'Phàm',art:'img/retreat-cave.webp',detail:'Chưa tìm được linh mạch ổn định; chỉ có một nơi che mưa gió.'});
  function caveFor(state){return caveSites[state?.world?.currentLocationId]||roughCave}
  const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
  const modes=Object.freeze(['normal','pill','refine','death']);
  const durations=Object.freeze([3,6,12,36,60]);
  const stopDefaults=()=>({full:false,lowLife:true,pillOut:false,toxicity:true,injury:true,breakthrough:true});
  const resources=state=>({stone:state.stone||0,herb:state.herb||0,pill:state.pill||0,
    heal:state.heal||0,breakthroughPills:Object.values(state.bdp||{}).reduce((sum,n)=>sum+(Number(n)||0),0)});
  const fresh=()=>({v:1,active:false,months:0,instability:0,foundationAwards:[0,0,0],stageCleared:0,
    breakthrough:null,mode:'normal',limitMonths:null,durationKind:'condition',stop:stopDefaults(),pillId:null,pillInterval:rules.pillInterval,
    refineTarget:'purity',speed:1,paused:false,stopReason:null,lifeDamage:0,session:null,lastSummary:null});
  function remainingLifeMonths(state){return Math.max(0,state.life*12-state.m-(state.seclusion?.lifeDamage||0))}
  function checkLife(state){if(remainingLifeMonths(state)<=0){die();return false}return true}
  function normalizeOptions(raw){
    const source=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
    const mode=modes.includes(source.mode)?source.mode:'normal';
    const limitMonths=Number.isSafeInteger(source.limitMonths)&&source.limitMonths>=1&&source.limitMonths<=6000?
      source.limitMonths:null;
    const stop=stopDefaults();
    if(source.stop&&typeof source.stop==='object'&&!Array.isArray(source.stop))
      for(const key of Object.keys(stop))if(typeof source.stop[key]==='boolean')stop[key]=source.stop[key];
    const pillId=source.pillId==='pill'?'qi':['qi','essence','detox'].includes(source.pillId)?source.pillId:null;
    const pillInterval=Number.isSafeInteger(source.pillInterval)?clamp(source.pillInterval,1,120):rules.pillInterval;
    const refineTarget=['purity','compression','meridians','stability','detox'].includes(source.refineTarget)?source.refineTarget:'purity';
    const speed=[1,2,5].includes(source.speed)?source.speed:1;
    const durationKind=['fixed','full','condition'].includes(source.durationKind)?source.durationKind:
      limitMonths!==null?'fixed':stop.full?'full':'condition';
    return {mode,limitMonths,durationKind,stop,pillId,pillInterval,refineTarget,speed};
  }
  function restore(state){
    const raw=state.seclusion;
    if(raw!=null&&raw.v!==1)throw Error('Phiên bản Bế quan chưa được hỗ trợ');
    const next=fresh();
    if(raw&&typeof raw==='object'&&!Array.isArray(raw)){
      next.months=Number.isSafeInteger(raw.months)?clamp(raw.months,0,Number.MAX_SAFE_INTEGER):0;
      next.instability=Number.isFinite(raw.instability)?Math.round(clamp(raw.instability,0,100)*100)/100:0;
      next.foundationAwards=next.foundationAwards.map((_,i)=>Number.isSafeInteger(raw.foundationAwards?.[i])?
        clamp(raw.foundationAwards[i],0,rules.maxFoundationAwards):0);
      next.active=raw.active===true&&!state.dead&&!state.rolling&&state.realm<TOP&&state.m<state.life*12;
      Object.assign(next,normalizeOptions(raw));
      next.lifeDamage=Number.isSafeInteger(raw.lifeDamage)?clamp(raw.lifeDamage,0,Math.max(0,state.life*12-state.m)):0;
      next.paused=next.active&&raw.paused===true;
      next.stopReason=next.active&&typeof raw.stopReason==='string'&&raw.stopReason.length<=100?raw.stopReason:null;
      next.session=raw.session&&typeof raw.session==='object'&&Number.isSafeInteger(raw.session.startMonth)&&
        Number.isFinite(raw.session.startQi)?{
          startMonth:clamp(raw.session.startMonth,0,state.m),startQi:clamp(raw.session.startQi,0,Math.max(state.qi,need(state))),
          startToxicity:clamp(Number(raw.session.startToxicity)||0,0,100),
          startInjury:Number.isInteger(raw.session.startInjury)?clamp(raw.session.startInjury,0,2):state.hurt||0,
          startPurity:clamp(Number(raw.session.startPurity)||0,0,100),
          startFoundation:Object.fromEntries(['compression','meridians','instability'].map(key=>
            [key,clamp(Number(raw.session.startFoundation?.[key])||0,0,100)])),
          startLifeDamage:clamp(Number(raw.session.startLifeDamage)||0,0,next.lifeDamage),pillsUsed:clamp(Number(raw.session.pillsUsed)||0,0,100000),
          pillLabel:typeof raw.session.pillLabel==='string'?raw.session.pillLabel.slice(0,100):null,
          events:clamp(Number(raw.session.events)||0,0,100000),
          startRealm:Number.isInteger(raw.session.startRealm)?clamp(raw.session.startRealm,0,TOP):state.realm,
          startResources:Object.fromEntries(Object.keys(resources(state)).map(key=>{
            const value=raw.session.startResources?.[key];
            return [key,Number.isFinite(value)&&value>=0?value:resources(state)[key]];
          })),
          startMilestones:Number.isInteger(raw.session.startMilestones)?Math.max(0,raw.session.startMilestones):state.milestones?.length||0,
          qiGained:clamp(Number(raw.session.qiGained)||0,0,Number.MAX_SAFE_INTEGER),
          breakthroughOutcome:raw.session.breakthroughOutcome&&typeof raw.session.breakthroughOutcome==='object'?{
            success:raw.session.breakthroughOutcome.success===true,
            qiLost:Math.max(0,Number(raw.session.breakthroughOutcome.qiLost)||0),
            yearsLost:Math.max(0,Number(raw.session.breakthroughOutcome.yearsLost)||0),
            hurt:clamp(Number(raw.session.breakthroughOutcome.hurt)||0,0,2),
            fails:clamp(Number(raw.session.breakthroughOutcome.fails)||0,0,3),
            dead:raw.session.breakthroughOutcome.dead===true}:null,
          eventHistory:Array.isArray(raw.session.eventHistory)?raw.session.eventHistory.filter(e=>e&&typeof e.title==='string'&&typeof e.choice==='string'&&typeof e.outcome==='string'&&Number.isFinite(e.month)).slice(-20).map(e=>({title:e.title.slice(0,100),choice:e.choice.slice(0,100),outcome:e.outcome.slice(0,200),month:Math.max(0,Math.min(state.m,e.month))})):[]
        }:null;
      if(raw.lastSummary&&typeof raw.lastSummary==='object'&&Number.isSafeInteger(raw.lastSummary.months)&&raw.lastSummary.months>=0)
        next.lastSummary={months:raw.lastSummary.months,startAge:Number(raw.lastSummary.startAge)||state.m,
          endAge:Number(raw.lastSummary.endAge)||state.m,qiGain:Math.max(0,Number(raw.lastSummary.qiGain)||0),
          lifeDamage:Math.max(0,Number(raw.lastSummary.lifeDamage)||0),pillsUsed:Math.max(0,Number(raw.lastSummary.pillsUsed)||0),
          pillLabel:typeof raw.lastSummary.pillLabel==='string'?raw.lastSummary.pillLabel.slice(0,100):null,
          toxicityChange:Number(raw.lastSummary.toxicityChange)||0,purityChange:Number(raw.lastSummary.purityChange)||0,
          events:Math.max(0,Number(raw.lastSummary.events)||0),
          breakthroughOutcome:raw.lastSummary.breakthroughOutcome||null,
          eventHistory:Array.isArray(raw.lastSummary.eventHistory)?raw.lastSummary.eventHistory.filter(e=>e&&typeof e.title==='string'&&typeof e.choice==='string'&&typeof e.outcome==='string'&&Number.isFinite(e.month)).slice(-20).map(e=>({title:e.title.slice(0,100),choice:e.choice.slice(0,100),outcome:e.outcome.slice(0,200),month:Math.max(0,Math.min(state.m,e.month))})):[],
          foundationChange:Object.fromEntries(['compression','meridians','instability'].map(key=>
            [key,clamp(Number(raw.lastSummary.foundationChange?.[key])||0,-100,100)])),
          breakthroughReady:raw.lastSummary.breakthroughReady===true,
          realmFrom:Number.isInteger(raw.lastSummary.realmFrom)?clamp(raw.lastSummary.realmFrom,0,TOP):state.realm,
          realmTo:Number.isInteger(raw.lastSummary.realmTo)?clamp(raw.lastSummary.realmTo,0,TOP):state.realm,
          quality:typeof raw.lastSummary.quality==='string'?raw.lastSummary.quality:null,
          resourceChange:Object.fromEntries(Object.keys(resources(state)).map(key=>[key,Number(raw.lastSummary.resourceChange?.[key])||0])),
          world:Array.isArray(raw.lastSummary.world)?raw.lastSummary.world.filter(e=>e&&typeof e.text==='string').slice(-8):[]};
      if(remainingLifeMonths({...state,seclusion:next})<=0)next.active=false;
      next.stageCleared=state.realm===1?Number.isInteger(raw.stageCleared)?clamp(raw.stageCleared,0,8):
        clamp(Math.floor(state.qi/need(state)*9),0,8):0;
      const b=raw.breakthrough;
      if(next.active&&b&&['minor','realm'].includes(b.kind)&&Number.isSafeInteger(b.months)&&
        Number.isSafeInteger(b.required)&&b.required>0&&b.required<=120){
        const months=clamp(b.months,0,b.required);
        next.breakthrough={kind:b.kind,months,required:b.required,
          resolved:b.resolved===true||months===b.required||b.attempted===true,attempted:b.attempted===true};
      }
    }
    state.seclusion=next;
    return next;
  }
  function insightRetreat(state){
    return ProgressiveCultivation.realmBottleneck(state)&&needsInsight(state);
  }
  function enter(state,options){
    // newLife() can supply the V2.6 shape before the first save or after rebirth.
    // Normalize it here as well as on load so vitality costs never become NaN.
    let data=state.seclusion;
    if(!data||data.v===1&&!Number.isSafeInteger(data.lifeDamage))data=restore(state);
    if(!data||data.active||state.dead||state.rolling||state.realm>=TOP||remainingLifeMonths(state)<=0)return false;
    const insight=insightRetreat(state);
    const chosen=normalizeOptions(options);
    const preparesBreakthrough=chosen.mode==='normal'||chosen.mode==='death';
    const realmBreak=preparesBreakthrough&&ProgressiveCultivation.realmBottleneck(state)&&!insight;
    if(insight){
      if(chosen.mode!=='normal')return false;
      chosen.limitMonths=rules.insightMonths;
      chosen.durationKind='fixed';
      chosen.stop.full=false;
    }
    if(realmBreak&&!canBreak(state))return false;
    if(chosen.mode==='pill'&&(!chosen.pillId||!DanDao.stock(state,DanDao.dose(state,chosen.pillId)?.r.stock)||
      !DanDao.dose(state,chosen.pillId)?.useful))return false;
    if(chosen.mode==='refine'&&(chosen.refineTarget==='detox'?
      !ProgressiveCultivation.purification(state)||DanDao.read(state).toxicity<=0:
      !!DaoCo.quote(state,chosen.refineTarget).reason))return false;
    if(chosen.mode==='death'&&remainingLifeMonths(state)<12)return false;
    Object.assign(data,chosen);
    if(!Number.isInteger(data.stageCleared))data.stageCleared=0;
    data.active=true;
    data.months=0;
    data.paused=false;data.stopReason=null;
    data.session={startMonth:state.m,startQi:state.qi,startToxicity:DanDao.read(state).toxicity,startInjury:state.hurt||0,
      startPurity:state.daoCo?.preparation?.purity||0,
      startFoundation:Object.fromEntries(['compression','meridians','instability'].map(key=>
        [key,state.daoCo?.preparation?.[key]||0])),
      startLifeDamage:data.lifeDamage,pillsUsed:0,events:0,qiGained:0,eventHistory:[],
      startRealm:state.realm,startResources:resources(state),startMilestones:state.milestones?.length||0};
    const preparationTime=months=>chosen.mode==='death'?Math.max(1,Math.ceil(months*rules.deathPrepFactor)):months;
    if(preparesBreakthrough&&ProgressiveCultivation.minorBottleneck(state))data.breakthrough={kind:'minor',months:0,required:1,resolved:false,attempted:false};
    else if(realmBreak)data.breakthrough={kind:'realm',months:0,
      required:preparationTime(state.realm===0?3:state.realm===1?12:24),resolved:false,attempted:false};
    else data.breakthrough=null;
    return true;
  }
  function exit(state,fromEvent=false){
    if(!state.seclusion?.active||!fromEvent&&(state.ev!=null||EventEngine.hasPending(state)))return false;
    const breakthroughReady=!!state.seclusion.breakthrough?.resolved&&
      !state.seclusion.breakthrough.attempted||ProgressiveCultivation.bottleneck(state);
    state.seclusion.active=false;
    state.seclusion.breakthrough=null;
    state.seclusion.paused=false;
    const session=state.seclusion.session;
    if(session)state.seclusion.lastSummary={months:state.seclusion.months,startAge:session.startMonth,
      endAge:state.m,qiGain:session.qiGained,lifeDamage:state.seclusion.lifeDamage-session.startLifeDamage,
      pillsUsed:session.pillsUsed,pillLabel:session.pillLabel||null,toxicityChange:DanDao.read(state).toxicity-session.startToxicity,
      purityChange:(state.daoCo?.preparation?.purity||0)-session.startPurity,events:session.events,
      eventHistory:session.eventHistory||[],breakthroughOutcome:session.breakthroughOutcome||null,
      foundationChange:Object.fromEntries(['compression','meridians','instability'].map(key=>
        [key,(state.daoCo?.preparation?.[key]||0)-(session.startFoundation?.[key]||0)])),
      breakthroughReady,realmFrom:session.startRealm,realmTo:state.realm,
      quality:(state.milestones||[]).slice(session.startMilestones).at(-1)?.quality||null,
      resourceChange:Object.fromEntries(Object.entries(resources(state)).map(([key,value])=>
        [key,value-(session.startResources?.[key]??value)])),
      world:WorldEngine.consumeSeclusion(state)};
    return true;
  }
  function bonus(state){
    if(!state.seclusion?.active)return 0;
    if(!ProgressiveCultivation.daoHeart(state))return rules.bonusCalm+(state.seclusion.mode==='death'?rules.deathBonus:0);
    const value=state.seclusion.instability;
    return (value<40?rules.bonusCalm:value<70?rules.bonusStrained:0)+
      (state.seclusion.mode==='death'?rules.deathBonus:0);
  }
  function breakthroughBonus(state){
    const data=state.seclusion,b=data?.breakthrough;
    return data?.active&&data.mode==='death'&&b?.kind==='realm'&&b.resolved&&!b.attempted?
      rules.deathBreakthroughBonus:0;
  }
  function riskChance(state){
    if(!ProgressiveCultivation.innerDemon(state))return 0;
    const value=state.seclusion?.instability||0;
    return value<rules.riskAt?0:Math.min(.32,.12+(value-rules.riskAt)*.004);
  }
  function recover(state,months){
    if(state.seclusion&&Number.isFinite(months)&&months>0)
      state.seclusion.instability=Math.round(Math.max(0,state.seclusion.instability-months*.3)*100)/100;
  }
  function beforeTick(state){
    const data=state.seclusion;
    if(!data?.active||data.paused||data.stopReason)return false;
    if(data.mode!=='pill'||data.months%data.pillInterval!==0)return true;
    if(state.qi>=ProgressiveCultivation.target(state)&&data.pillId!=='detox')return true;
    const dose=DanDao.dose(state,data.pillId);
    const out=!dose||!DanDao.stock(state,dose.r.stock);
    if(out||!dose?.useful){
      if(out?data.stop.pillOut:data.stop.toxicity){data.paused=true;data.stopReason=out?'Đan dược đã hết.':'Đan độc chưa cho phép dùng đan an toàn.';return false}
      return true;
    }
    const effect=DanDao.takeDose(state,data.pillId);
    if(!effect)return true;
    data.session.pillsUsed++;
    if(effect.r.family==='qi')state.qi=Math.min(ProgressiveCultivation.target(state),
      state.qi+DanDao.doseGain(effect,ProgressiveCultivation.target(state),state.qi));
    say('Bế quan phục đan: dùng '+effect.r.name+' ('+(ITEM_QUALITY[effect.grade]||effect.grade)+').','g','alchemy');
    return true;
  }
  function stopReason(state){
    const data=state.seclusion;
    if(!data?.active)return null;
    if(data.limitMonths!==null&&data.months>=data.limitMonths)return 'Đã hết thời hạn bế quan.';
    if(data.stop.full&&!data.breakthrough&&state.qi>=ProgressiveCultivation.target(state))return 'Tu vi đã viên mãn.';
    if(data.stop.lowLife&&!data.breakthrough&&remainingLifeMonths(state)<=state.life*12*rules.lifeWarningFraction)return 'Thọ nguyên sắp cạn.';
    if(data.stop.injury&&state.hurt>=2&&state.hurt>(data.session?.startInjury??state.hurt))return 'Thương thế đã trở nặng.';
    if(data.stop.toxicity&&DanDao.read(state).toxicity>=90)return 'Đan độc đã tới ngưỡng nguy hiểm.';
    return null;
  }
  function progress(state,months,fromEvent=false){
    const data=state.seclusion;
    if(!data?.active||!Number.isSafeInteger(months)||months<1)return null;
    const previous=data.months;
    data.months=Math.min(Number.MAX_SAFE_INTEGER,previous+months);
    DaoNghiep.progress(state,months);
    if(data.mode==='death'){
      data.lifeDamage=Math.min(Number.MAX_SAFE_INTEGER,data.lifeDamage+months*rules.deathVitalityCost);
      for(let i=0;i<months;i++){
        if(Math.random()<rules.deathInjuryChance){
          const before=state.hurt||0;
          state.hurt=Math.min(2,before+1);
          if(state.hurt>before)say('Bế tử quan hao tổn kinh mạch; '+(state.hurt===2?'ngươi bị trọng thương.':'ngươi bị thương nhẹ.'),'b','injury');
        }
        if(state.daoCo?.preparation&&Math.random()<rules.deathFoundationChance)
          state.daoCo.preparation.purity=Math.max(0,state.daoCo.preparation.purity-5);
      }
      if(remainingLifeMonths(state)<=0){die('Bế tử quan hao tận sinh cơ, ngươi tọa hóa trong động phủ.');return null}
    }
    if(data.mode==='refine'&&data.refineTarget!=='detox'){
      const action=DaoCo.actions[data.refineTarget];
      if(action&&data.months%action.months===0){
        const result=DaoCo.apply(state,data.refineTarget);
        if(result)say('Bế quan luyện hóa: '+action.name+' sau '+fmtT(action.months)+'.','g','cultivation');
      }
    }
    if(data.breakthrough&&!data.breakthrough.resolved){
      const b=data.breakthrough;
      b.months=Math.min(b.required,b.months+months);
      if(b.months>=b.required)b.resolved=true;
    }
    if(ProgressiveCultivation.daoHeart(state))
      data.instability=Math.round(Math.min(100,data.instability+months*rules.instabilityPerMonth)*100)/100;
    const yearlyTick=!fromEvent&&Math.floor(data.months/12)!==Math.floor(previous/12);
    if(!data.breakthrough&&needsInsight(state)&&state.qi>=need(state)*.75&&
      (data.months>=rules.insightMonths&&state.qi>=need(state)||yearlyTick&&Math.random()<rules.insightChance)){
      state.insightRealm=state.realm;
      say('Trong bế quan, ngươi ngộ ra đạo lý của cảnh giới '+REALMS[state.realm]+'.','g','cultivation');
    }
    if(!yearlyTick||data.breakthrough)return null;
    if(state.realm<=2&&state.qi>=need(state)*.75&&
      data.foundationAwards[state.realm]<rules.maxFoundationAwards&&Math.random()<rules.foundationChance){
      const kind=DaoCo.canOpportunity(state,'spring')?'spring':DaoCo.canOpportunity(state,'cave')?'cave':null;
      if(kind&&DaoCo.reward(state,kind)){
        data.foundationAwards[state.realm]++;
        say('Bế quan giúp Đạo Cơ tiến thêm một bước ('+data.foundationAwards[state.realm]+'/'+rules.maxFoundationAwards+' lần ở cảnh giới này).','g','cultivation');
      }
    }
    if(EventEngine.isEnabled()&&riskChance(state)>0&&Math.random()<riskChance(state)){
      const event=EventEngine.trigger(state,'quan',null,'ee_seclusion_qi_deviation');
      if(event&&data.session)data.session.events++;
      return event;
    }
    return null;
  }
  return {rules,modes,durations,caveFor,insightRetreat,fresh,restore,enter,exit,bonus,breakthroughBonus,riskChance,recover,progress,
    remainingLifeMonths,checkLife,normalizeOptions,beforeTick,stopReason};
})();
