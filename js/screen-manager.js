// UI-only routing. The active game state and clock remain owned by game.js.
(function(global){
  const screens=new Set(['start','cultivation','world']);
  let active='start';
  let hooks={};
  let worldView=null;
  function current(){return active}
  function configure(next){hooks=next||{}}
  function registerWorldView(element){
    worldView=element||null;
    apply();
  }
  function apply(){
    const roll=document.getElementById('roll');
    const main=document.querySelector('main');
    if(roll)roll.hidden=active!=='start';
    // Keep the cultivation page behind the existing start dialog, as in V2.4.2.
    if(main)main.hidden=active==='world';
    if(worldView)worldView.hidden=active!=='world';
  }
  function navigate(id,options={}){
    if(!screens.has(id)||id==='world'&&!worldView)return false;
    if(id===active){apply();return true}
    if(!options.force&&hooks.canNavigate&&!hooks.canNavigate(active,id))return false;
    if(hooks.leave)hooks.leave(active,id);
    active=id;
    apply();
    if(hooks.enter)hooks.enter(id);
    if(options.focus){
      const target=id==='start'?document.getElementById('roll'):id==='world'?worldView:document.getElementById('cultivationPanel');
      target?.focus?.();
    }
    return true;
  }
  function render(state){
    // Rebirth enters the existing character selection flow.
    if(state?.rolling&&active!=='start')navigate('start',{force:true});
    apply();
  }
  global.ScreenManager={current,configure,registerWorldView,navigate,render};
})(typeof window!=='undefined'?window:globalThis);
