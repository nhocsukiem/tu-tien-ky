// V2.8: additive cultivation specialization. The existing game owns time, inventory, seclusion and saves.
const DaoNghiep=(()=>{
  const paths=Object.freeze({
    sword:{name:'Kiếm Tu',art:'path-sword',root:'Kim',technique:'thanh-phong',artifact:'phi-kiem',text:'Kiếm ý trợ lĩnh ngộ kiếm pháp và chống lôi kiếp; Đạo Cơ dễ bất ổn khi gắng sức.'},
    body:{name:'Thể Tu',art:'path-body',root:'Thổ',technique:'huyen-cot',artifact:'than-giap',text:'Căn cơ vững, chịu lôi kiếp tốt; tham ngộ công pháp chậm hơn.'},
    magic:{name:'Pháp Tu',art:'path-magic',root:'Thủy',technique:'huyen-nguyen',artifact:'linh-chau',text:'Tinh luyện linh lực và ngộ pháp nhanh; pháp bảo lệch đạo dễ phản phệ.'},
    pill:{name:'Đan Tu',art:'path-pill',root:'Mộc',technique:'tu-linh',artifact:'dan-lo',text:'Tiết kiệm linh thảo khi luyện khí, giảm đan độc; cần duy trì nguồn dược liệu.'}
  });
  const techniques=Object.freeze({
    'thanh-phong':{name:'Thanh Phong Kiếm Quyết',path:'sword',root:'Kim',grade:2,art:'tech-sword',text:'Tăng tu vi khi kiếm ý và độ lĩnh ngộ cùng tiến.'},
    'huyen-cot':{name:'Huyền Cốt Quyết',path:'body',root:'Thổ',grade:2,art:'tech-body',text:'Củng cố Đạo Cơ, giảm tổn thương khi đột phá.'},
    'huyen-nguyen':{name:'Huyền Nguyên Pháp',path:'magic',root:'Thủy',grade:3,art:'tech-magic',text:'Tinh luyện linh lực, tăng hiệu quả tham ngộ.'},
    'tu-linh':{name:'Tụ Linh Đan Pháp',path:'pill',root:'Mộc',grade:1,art:'tech-pill',text:'Giảm đan độc và hỗ trợ chuẩn bị Đạo Cơ.'}
  });
  const recipes=Object.freeze({
    'phi-kiem':{name:'Thanh Huyền Phi Kiếm',path:'sword',stone:3,herb:4,art:'artifact-sword'},
    'than-giap':{name:'Hộ Thể Thần Giáp',path:'body',stone:3,herb:5,art:'artifact-body'},
    'linh-chau':{name:'Linh Châu',path:'magic',stone:2,herb:5,art:'artifact-magic'},
    'dan-lo':{name:'Bản Mệnh Đan Lô',path:'pill',stone:3,herb:4,art:'artifact-pill'}
  });
  const tribulationChoices=[
    [{id:'root',label:'Giữ vững căn cơ · không tốn tài nguyên',bonus:s=>Math.min(.025,(s.daoCo?.preparation?.meridians||0)/4000)},
      {id:'stone',label:'Dùng 2 linh thạch ổn định Kim Đan',cost:{stone:2},bonus:()=>.035},
      {id:'herb',label:'Luyện hóa 3 linh thảo',cost:{herb:3},bonus:s=>data(s).path==='pill'?.04:.025}],
    [{id:'mind',label:'Định tâm tự giữ đạo · không tốn tài nguyên',bonus:s=>Math.max(0,.025-(s.demon||0)*.01)},
      {id:'sword',label:'Kiếm ý phá tâm ma · tăng bất ổn Đạo Cơ',requires:s=>data(s).path==='sword',bonus:()=>.04,effect:s=>{s.daoCo.preparation.instability=Math.min(100,s.daoCo.preparation.instability+8)}},
      {id:'pill',label:'Dùng 1 Hồi Thương Đan hộ tâm',cost:{heal:1},bonus:()=>.03}],
    [{id:'endure',label:'Thuận thiên ứng kiếp · không tốn tài nguyên',bonus:s=>data(s).path==='body'?.035:.01},
      {id:'formation',label:'Dùng 2 linh thạch gia cố pháp trận',cost:{stone:2},bonus:()=>.04},
      // Binding starts at Kết Đan, after this Trúc Cơ → Kết Đan trial.
      ]
  ];
  const goals=['normal','insight','nurture','prepare'];
  const finite=(v,min,max,fallback)=>Number.isFinite(v)?Math.min(max,Math.max(min,v)):fallback;
  const own=(object,id)=>typeof id==='string'&&Object.hasOwn(object,id);
  const data=s=>s.daoNghiep||(s.daoNghiep=fresh(s.root));
  function fresh(root='Kim'){const matching=Object.entries(techniques).filter(([,t])=>String(root).includes(t.root)).map(([id])=>id);
    const initial=matching.length?matching[[...root].reduce((sum,ch)=>sum+ch.charCodeAt(0),0)%matching.length]:'thanh-phong';
    return {v:1,path:null,discovered:[initial],learned:[],active:null,mastery:{},artifacts:[],bound:null,nextArtifact:1,explorations:0,goal:'normal',tribulation:null,history:[]}}
  function restore(s,{strict=false}={}){
    const raw=s.daoNghiep;
    if(raw!=null&&(typeof raw!=='object'||Array.isArray(raw)||raw.v!==1))throw Error('Phiên bản Đạo Nghiệp chưa được hỗ trợ');
    const d=fresh(s.root);
    if(raw){
      const reject=message=>{if(strict)throw Error('Dữ liệu Đạo Nghiệp không hợp lệ: '+message);return false};
      if(raw.path!=null&&!own(paths,raw.path))reject('đạo đồ');
      d.path=own(paths,raw.path)?raw.path:null;
      if(raw.discovered!==undefined&&!Array.isArray(raw.discovered))reject('truyền thừa');
      if(Array.isArray(raw.discovered)){
        if(raw.discovered.some(id=>!own(techniques,id)))reject('mã công pháp');
        d.discovered=[...new Set(raw.discovered.filter(id=>own(techniques,id)))];
      }
      if(raw.learned!==undefined&&!Array.isArray(raw.learned))reject('công pháp đã học');
      if(Array.isArray(raw.learned)){
        if(raw.learned.some(id=>!own(techniques,id)||!d.discovered.includes(id)))reject('công pháp đã học');
        d.learned=[...new Set(raw.learned.filter(id=>own(techniques,id)&&d.discovered.includes(id)))];
      }
      if(raw.active!=null&&!d.learned.includes(raw.active))reject('công pháp chủ tu');
      d.active=d.learned.includes(raw.active)?raw.active:null;
      if(raw.mastery!==undefined&&(raw.mastery===null||typeof raw.mastery!=='object'||Array.isArray(raw.mastery)))reject('lĩnh ngộ');
      if(raw.mastery&&Object.entries(raw.mastery).some(([id,value])=>!own(techniques,id)||!d.learned.includes(id)||!Number.isFinite(value)||value<0||value>100))reject('giá trị lĩnh ngộ');
      for(const id of d.learned)d.mastery[id]=finite(Object.hasOwn(raw.mastery||{},id)?raw.mastery[id]:0,0,100,0);
      if(raw.artifacts!==undefined&&!Array.isArray(raw.artifacts))reject('danh sách pháp bảo');
      if(Array.isArray(raw.artifacts)&&raw.artifacts.length>32)reject('quá nhiều pháp bảo');
      const validArtifact=a=>a&&typeof a==='object'&&!Array.isArray(a)&&typeof a.id==='string'&&new RegExp('^v280-'+s.gen+'-[1-9][0-9]*$').test(a.id)&&a.id.length<=40&&own(recipes,a.recipe)&&a.owner===s.gen&&Number.isInteger(a.quality)&&a.quality>=1&&a.quality<=3&&Number.isInteger(a.stage)&&a.stage>=1&&a.stage<=3&&Number.isFinite(a.growth)&&a.growth>=0&&a.growth<=100&&Number.isFinite(a.integrity)&&a.integrity>=0&&a.integrity<=100;
      if(Array.isArray(raw.artifacts)&&raw.artifacts.some(a=>!validArtifact(a)))reject('pháp bảo');
      d.artifacts=Array.isArray(raw.artifacts)?raw.artifacts.slice(0,32).filter(validArtifact).map(a=>({
        id:a.id,recipe:a.recipe,owner:s.gen,quality:Math.floor(finite(a.quality,1,3,1)),stage:Math.floor(finite(a.stage,1,3,1)),growth:finite(a.growth,0,100,0),integrity:finite(a.integrity,0,100,100)
      })):[];
      if(new Set(d.artifacts.map(a=>a.id)).size!==d.artifacts.length)reject('mã pháp bảo trùng');
      d.artifacts=[...new Map(d.artifacts.map(a=>[a.id,a])).values()];
      if(raw.bound!=null&&(!d.artifacts.some(a=>a.id===raw.bound)||s.realm<2))reject('pháp bảo bản mệnh');
      d.bound=s.realm>=2?d.artifacts.find(a=>a.id===raw.bound)?.id||null:null;
      if(raw.nextArtifact!==undefined&&(!Number.isInteger(raw.nextArtifact)||raw.nextArtifact<1||raw.nextArtifact>1000000))reject('mã pháp bảo kế tiếp');
      d.nextArtifact=Math.max(Math.floor(finite(raw.nextArtifact,1,1000000,1)),1+Math.max(0,...d.artifacts.map(a=>Number(a.id.match(/^v280-\d+-(\d+)$/)?.[1])||0)));
      if(raw.explorations!==undefined&&(!Number.isInteger(raw.explorations)||raw.explorations<0||raw.explorations>1000000))reject('số lần khám phá');
      d.explorations=Math.floor(finite(raw.explorations,0,1000000,0));
      if(raw.goal!==undefined&&!goals.includes(raw.goal))reject('mục tiêu bế quan');
      d.goal=goals.includes(raw.goal)?raw.goal:'normal';
      if(d.goal==='insight'&&(!d.active||!d.learned.includes(d.active))||d.goal==='nurture'&&!d.bound||d.goal==='prepare'&&s.realm!==1)d.goal='normal';
      if(raw.history!==undefined&&!Array.isArray(raw.history))reject('lịch sử pháp bảo');
      if(Array.isArray(raw.history)&&raw.history.some(x=>!x||typeof x!=='object'||!Number.isInteger(x.gen)||x.gen<1||x.gen>=s.gen||typeof x.name!=='string'||!x.name.trim()||x.name.length>80))reject('lịch sử pháp bảo');
      d.history=Array.isArray(raw.history)?[...new Map(raw.history.filter(x=>x&&Number.isInteger(x.gen)&&x.gen>=1&&x.gen<s.gen&&typeof x.name==='string'&&x.name.trim()).slice(-30).map(x=>[x.gen+':'+x.name,{gen:x.gen,name:x.name.slice(0,80)}])).values()]:[];
      const t=raw.tribulation;
      const phaseChoices=tribulationChoices.map(options=>options.map(option=>option.id));
      const trialAllowed=s.realm===1&&s.seclusion?.active&&s.seclusion?.breakthrough?.resolved&&!s.seclusion.breakthrough.attempted;
      const validTrial=t&&typeof t==='object'&&!Array.isArray(t)&&trialAllowed&&Number.isInteger(t.phase)&&t.phase>=0&&t.phase<=3&&Number.isFinite(t.bonus)&&t.bonus>=-.10&&t.bonus<=.12&&Array.isArray(t.choices)&&t.choices.length===t.phase&&t.choices.every((id,i)=>phaseChoices[i].includes(id));
      if(t!=null&&!validTrial)reject('tiến độ Đan Kiếp');
      if(validTrial)d.tribulation={phase:t.phase,bonus:t.bonus,choices:t.choices.slice()};
    }
    s.daoNghiep=d;return d;
  }
  function blocked(s){return !!(s.dead||s.rolling||s.seclusion?.active||s.ev!=null||EventEngine.hasPending(s)||s.daoNghiep?.tribulation)}
  function compatibility(s,id){const t=own(techniques,id)?techniques[id]:null;if(!t)return 0;return Math.min(1,(s.root.includes(t.root)?.3:0)+(data(s).path===t.path?.45:0)+.25)}
  function discover(s,id){const d=data(s);if(!own(techniques,id)||d.discovered.includes(id))return false;d.discovered.push(id);return true}
  function onExplore(s){if(s.dead||s.rolling||s.seclusion?.active)return null;const d=data(s);d.explorations++;if(d.explorations%4)return null;
    const missing=Object.keys(techniques).filter(id=>!d.discovered.includes(id));if(!missing.length)return null;
    const wanted=missing.find(id=>techniques[id].path===d.path)||missing[Math.floor(Math.random()*missing.length)];discover(s,wanted);return techniques[wanted].name;
  }
  function learn(s,id){const d=data(s);if(blocked(s)||!own(techniques,id)||!d.discovered.includes(id)||d.learned.includes(id)||s.stone<2)return false;s.stone-=2;d.learned.push(id);d.mastery[id]=0;if(!d.active)d.active=id;return true}
  function equip(s,id){const d=data(s);if(blocked(s)||!own(techniques,id)||!d.learned.includes(id)||d.active===id)return false;d.active=id;return true}
  function choosePath(s,id){const d=data(s);if(blocked(s)||!own(paths,id)||d.path===id||s.realm<1)return false;
    if(d.path){if(s.stone<3||Seclusion.remainingLifeMonths(s)<=12)return false;s.stone-=3;advance(12,true,'meditate');if(s.dead)return false}
    d.path=id;return true;
  }
  function artifact(s){const d=data(s);return d.artifacts.find(a=>a.id===d.bound&&a.owner===s.gen)||null}
  function power(s){const a=artifact(s);if(!a)return 0;const r=recipes[a.recipe],d=data(s);
    return Math.min(.12,(.025+.012*(a.quality-1)+.012*(a.stage-1))*(a.integrity/100)*(d.path===r.path?1:.55));
  }
  function cost(s,id){const r=own(recipes,id)?recipes[id]:null;if(!r)return null;return {stone:r.stone,herb:Math.max(1,r.herb-(data(s).path==='pill'&&r.path==='pill'?1:0))}}
  function refineChance(s,id){const r=own(recipes,id)?recipes[id]:null;if(!r)return 0;const d=data(s);return Math.min(.92,.62+(d.path===r.path?.10:0)+(d.path==='pill'?.08:0)+(s.daoCo?.preparation?.purity||40)/1000)}
  function refine(s,id){const d=data(s),r=own(recipes,id)?recipes[id]:null,c=cost(s,id);if(blocked(s)||!r||s.realm<1||s.stone<c.stone||s.herb<c.herb||d.artifacts.length>=32)return null;
    const plan=LinhDuoc.planIngredients(s,c.herb);if(!plan||!LinhDuoc.consumePlan(s,plan))return null;s.stone-=c.stone;
    const chance=refineChance(s,id);
    if(Math.random()>=chance)return {success:false};
    const a={id:'v280-'+s.gen+'-'+d.nextArtifact++,recipe:id,owner:s.gen,quality:Math.random()<.18?3:Math.random()<.55?2:1,stage:1,growth:0,integrity:100};
    d.artifacts.push(a);return {success:true,artifact:a};
  }
  function bind(s,id){const d=data(s),a=d.artifacts.find(a=>a.id===id&&a.owner===s.gen);if(blocked(s)||s.realm<2||d.bound||!a||s.stone<2)return false;s.stone-=2;d.bound=id;return true}
  function repair(s,id){const a=data(s).artifacts.find(a=>a.id===id&&a.owner===s.gen);if(blocked(s)||!a||a.integrity>=100||s.stone<1)return false;s.stone--;a.integrity=Math.min(100,a.integrity+35);return true}
  function damage(s,amount){const a=artifact(s);if(!a)return false;a.integrity=Math.max(0,a.integrity-amount);return true}
  function goalAllowed(s,goal){const d=data(s);return goals.includes(goal)&&(goal!=='insight'||!!d.active&&d.learned.includes(d.active))&&(goal!=='nurture'||!!artifact(s))&&(goal!=='prepare'||s.realm===1&&!!s.daoCo?.preparation)}
  function setGoal(s,goal){if(blocked(s)||!goalAllowed(s,goal))return false;data(s).goal=goal;return true}
  function progress(s,months){const d=data(s);if(!s.seclusion?.active||!Number.isSafeInteger(months)||months<1)return;
    if(!goalAllowed(s,d.goal))d.goal='normal';
    if(d.goal==='insight'&&d.active){const id=d.active,before=d.mastery[id]||0;const rate=(3+2*compatibility(s,id))*(d.path==='body'?.7:d.path==='magic'?1.2:1);d.mastery[id]=Math.min(100,before+rate*months);
      for(const mark of [25,50,75,100])if(before<mark&&d.mastery[id]>=mark)say(techniques[id].name+' · lĩnh ngộ đạt '+mark+'%'+(mark===100?' — đại thành.':'.'),'g','cultivation')}
    if(d.goal==='nurture'){const a=artifact(s);if(a){a.growth+=months*(a.integrity>=50?4:2);while(a.growth>=100&&a.stage<3){a.growth-=100;a.stage++;say(recipes[a.recipe].name+' tiến hóa lên bậc '+a.stage+'.','g','cultivation')}a.growth=Math.min(100,a.growth)}}
    if(d.goal==='prepare'&&s.realm===1&&s.daoCo?.preparation){const p=s.daoCo.preparation;p.purity=Math.min(100,p.purity+months*(d.path==='magic'?1.4:1));p.instability=Math.max(0,p.instability-months*(d.path==='body'?1.4:1))}
    const p=s.daoCo?.preparation;
    if(p&&d.path==='body')p.meridians=Math.min(100,p.meridians+months*.35);
    if(p&&d.path==='sword')p.instability=Math.min(100,p.instability+months*.12);
    if(p&&d.active==='huyen-cot')p.meridians=Math.min(100,p.meridians+months*.25*compatibility(s,d.active));
    if(p&&d.active==='huyen-nguyen')p.purity=Math.min(100,p.purity+months*.3*compatibility(s,d.active));
    if(p&&d.active==='tu-linh'&&d.goal==='prepare')p.purity=Math.min(100,p.purity+months*.25*compatibility(s,d.active));
    const a=artifact(s),r=a&&recipes[a.recipe],strength=power(s);
    if(p&&r?.path==='magic')p.purity=Math.min(100,p.purity+months*strength*3);
    if(p&&r?.path==='body')p.meridians=Math.min(100,p.meridians+months*strength*3);
    if(a&&d.path==='magic'&&r.path!=='magic')a.integrity=Math.max(0,a.integrity-months*.1);
    if(d.path==='pill'&&s.danDao)s.danDao.toxicity=Math.max(0,(s.danDao.toxicity||0)-months*.3);
    if(d.active==='tu-linh'&&s.danDao)s.danDao.toxicity=Math.max(0,(s.danDao.toxicity||0)-months*.15*compatibility(s,d.active));
    if(r?.path==='pill'&&s.danDao)s.danDao.toxicity=Math.max(0,(s.danDao.toxicity||0)-months*strength*3);
  }
  function cultivationBonus(s){const d=data(s),t=techniques[d.active];let value=0;if(t)value+=Math.min(.055,.012+t.grade*.006+(d.mastery[d.active]||0)/3000)*compatibility(s,d.active);
    if(d.path==='sword'&&t?.path==='sword')value+=.016;if(d.path==='magic')value+=.01;
    return Math.min(.08,value+power(s)*(artifact(s)?.recipe==='phi-kiem'?.35:artifact(s)?.recipe==='linh-chau'?.5:0));
  }
  function breakthroughBonus(s){const d=data(s),a=artifact(s),t=techniques[d.active];let value=0;
    if(t)value+=Math.min(.025,(d.mastery[d.active]||0)/4000)*compatibility(s,d.active);
    if(d.path==='sword'&&t?.path==='sword')value+=.025;
    if(d.path==='body')value+=.03;
    if(d.path==='magic')value+=(s.daoCo?.preparation?.instability||0)>55?-.035:.02;
    if(d.path==='pill')value+=Math.max(0,.02-(s.danDao?.toxicity||0)/5000);
    if(a)value+=power(s)*(a.recipe==='than-giap'?1:a.recipe==='linh-chau'?.6:a.recipe==='dan-lo'?.5:.75);
    return Math.max(-.05,Math.min(.10,value));
  }
  function onBreakthrough(s,success){if(!success){damage(s,15);if(data(s).active==='huyen-cot'&&s.hurt>0)s.hurt--}data(s).tribulation=null}
  function inventoryRows(s){const d=data(s);return [
    ...d.discovered.map(id=>({id:'dn-manual:'+id,n:techniques[id].name,c:1,art:'dn-'+techniques[id].art,category:'manual',stackable:false,d:d.learned.includes(id)?'Đã học · lĩnh ngộ '+Math.floor(d.mastery[id]||0)+'%.':'Truyền thừa chưa học · mở Đạo Nghiệp để nhập môn.'})),
    ...d.artifacts.map(a=>{const r=recipes[a.recipe];return {id:a.id,n:r.name,c:1,art:'dn-'+r.art,category:'artifact',stackable:false,d:['','Hạ','Trung','Thượng'][a.quality]+' phẩm · bậc '+a.stage+' · toàn vẹn '+Math.floor(a.integrity)+'%'+(d.bound===a.id?' · pháp bảo bản mệnh':'')}})
  ]}
  function onRebirth(previous,next){const old=data(previous),d=data(next);d.history=[...new Map([...old.history,...(old.bound?[{gen:previous.gen,name:recipes[artifact(previous)?.recipe]?.name||'Pháp bảo bản mệnh'}]:[])].map(x=>[x.gen+':'+x.name,x])).values()].slice(-30)}
  return {paths,techniques,recipes,tribulationChoices,fresh,restore,blocked,compatibility,discover,onExplore,learn,equip,choosePath,artifact,power,cost,refineChance,refine,bind,repair,damage,goalAllowed,setGoal,progress,cultivationBonus,breakthroughBonus,onBreakthrough,onRebirth,inventoryRows,data};
})();
