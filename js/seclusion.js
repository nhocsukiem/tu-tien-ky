// Continuous seclusion uses the existing cultivation clock and shared save state.
const Seclusion=(()=>{
  ContentRegistry.defineType('cultivation-mode');
  const rules=ContentRegistry.register({id:'cultivation-mode:seclusion',type:'cultivation-mode',name:'Bế quan',
    bonusCalm:.12,bonusStrained:.06,instabilityPerMonth:.45,riskAt:55,foundationChance:.12,
    insightChance:.16,maxFoundationAwards:2});
  const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
  const fresh=()=>({v:1,active:false,months:0,instability:0,foundationAwards:[0,0,0],stageCleared:0,breakthrough:null});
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
  function enter(state){
    const data=state.seclusion;
    if(!data||data.active||state.dead||state.rolling||state.realm>=TOP||state.m>=state.life*12)return false;
    if(!Number.isInteger(data.stageCleared))data.stageCleared=0;
    data.active=true;
    data.months=0;
    if(ProgressiveCultivation.minorBottleneck(state))data.breakthrough={kind:'minor',months:0,required:1,resolved:false,attempted:false};
    else if(ProgressiveCultivation.realmBottleneck(state))data.breakthrough={kind:'realm',months:0,
      required:state.realm===0?3:state.realm===1?12:24,resolved:false,attempted:false};
    else data.breakthrough=null;
    return true;
  }
  function exit(state){
    if(!state.seclusion?.active||state.ev!=null||EventEngine.hasPending(state))return false;
    state.seclusion.active=false;
    state.seclusion.breakthrough=null;
    return true;
  }
  function bonus(state){
    if(!state.seclusion?.active)return 0;
    if(!ProgressiveCultivation.daoHeart(state))return rules.bonusCalm;
    const value=state.seclusion.instability;
    return value<40?rules.bonusCalm:value<70?rules.bonusStrained:0;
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
  function progress(state,months){
    const data=state.seclusion;
    if(!data?.active||!Number.isSafeInteger(months)||months<1)return null;
    const previous=data.months;
    data.months=Math.min(Number.MAX_SAFE_INTEGER,previous+months);
    if(data.breakthrough&&!data.breakthrough.resolved){
      const b=data.breakthrough;
      b.months=Math.min(b.required,b.months+months);
      if(b.months>=b.required)b.resolved=true;
    }
    if(ProgressiveCultivation.daoHeart(state))
      data.instability=Math.round(Math.min(100,data.instability+months*rules.instabilityPerMonth)*100)/100;
    if(data.breakthrough||Math.floor(data.months/12)===Math.floor(previous/12))return null;
    if(needsInsight(state)&&state.qi>=need(state)*.75&&
      (data.months>=36&&state.qi>=need(state)||Math.random()<rules.insightChance)){
      state.insightRealm=state.realm;
      say('Trong bế quan, ngươi ngộ ra đạo lý của cảnh giới '+REALMS[state.realm]+'.','g','cultivation');
    }
    if(state.realm<=2&&state.qi>=need(state)*.75&&
      data.foundationAwards[state.realm]<rules.maxFoundationAwards&&Math.random()<rules.foundationChance){
      const kind=DaoCo.canOpportunity(state,'spring')?'spring':DaoCo.canOpportunity(state,'cave')?'cave':null;
      if(kind&&DaoCo.reward(state,kind)){
        data.foundationAwards[state.realm]++;
        say('Bế quan giúp Đạo Cơ tiến thêm một bước ('+data.foundationAwards[state.realm]+'/'+rules.maxFoundationAwards+' lần ở cảnh giới này).','g','cultivation');
      }
    }
    if(EventEngine.isEnabled()&&riskChance(state)>0&&Math.random()<riskChance(state))
      return EventEngine.trigger(state,'quan',null,'ee_seclusion_qi_deviation');
    return null;
  }
  return {rules,fresh,restore,enter,exit,bonus,riskChance,recover,progress};
})();
