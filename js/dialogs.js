// Keep keyboard navigation inside the uppermost visible overlay.
const overlays=["analyticsConsent","saveConflict","changelogDialog","daoTribulation","cf","bag","journalDialog","fx","gardenDialog","tribu","ev","eventResult","batchDialog","roll","ddPanel","daoNghiepDialog","statsDialog","exploreDialog","settingsDialog","seclusionDialog"].map($);
function markUnavailableAsset(image){
  if(image.id==="evim"||image.id==="fxim")return;
  image.hidden=true;
  image.parentElement?.classList.add("asset-unavailable");
}
document.addEventListener("error",event=>{
  if(typeof HTMLImageElement!=='undefined'&&event.target instanceof HTMLImageElement)markUnavailableAsset(event.target);
},true);
for(const image of Array.from(document.images||[]))if(image.complete&&image.currentSrc&&!image.naturalWidth)markUnavailableAsset(image);
const mainPanel=document.querySelector("main");
const gameSettings=$("gameSettings");
const daoCoHelp=[...$("daoCoStats").querySelectorAll(".dao-co-help")];
function closeDaoCoHelp(except){
  for(const help of daoCoHelp)if(help!==except)help.open=false;
}
let activeOverlay=null,returnFocus=null;
function controls(panel){
  const selector="button:enabled:not([tabindex='-1']),input:enabled,select:enabled,summary,a[href],[tabindex='0']";
  return [...panel.querySelectorAll(selector)].filter(el=>el.getClientRects().length);
}
function syncDialogs(){
  const top=overlays.find(panel=>!panel.hidden);
  if(top&&top!==$("seclusionDialog"))stopAuto();
  if(top&&!activeOverlay){
    returnFocus=top===$("fx")&&fxTransient?fxTransient.focusAfterClose:document.activeElement;
  }
  mainPanel.inert=!!top;
  document.documentElement.classList.toggle("modal-open",!!top&&top!==$("roll"));
  overlays.forEach(panel=>panel.inert=panel!==top);
  if(top){
    gameSettings.open=false;
    if(!top.contains(document.activeElement)||document.activeElement===top){
      const first=top===$("changelogDialog")?top:
        top===$("cf")&&top.classList.contains("intuition")?$("cfn"):
        top===$("fx")&&top.classList.contains("reincarnation")?$("fxt"):controls(top)[0];
      const batchAction=top===$("batchDialog")&&($("batchNext").hidden?$("batchEnd"):$("batchNext"));
      (batchAction||first||top).focus({preventScroll:true});
    }
  }else if(activeOverlay){
    const target=returnFocus?.getClientRects().length&&!returnFocus.disabled?returnFocus:
      !$("journeySummary").hidden?$("journeySummary"):!$("bBag").disabled?$("bBag"):$("backToMenu");
    target.focus({preventScroll:true});
  }
  activeOverlay=top;
  if(!top)queueMicrotask(()=>{if(typeof startAuto==='function')startAuto()});
}
const dialogObserver=new MutationObserver(syncDialogs);
overlays.forEach(panel=>dialogObserver.observe(panel,{subtree:true,attributes:true,attributeFilter:["hidden"],childList:true}));
document.addEventListener("pointerdown",e=>{
  if(gameSettings.open&&!gameSettings.contains(e.target))gameSettings.open=false;
});
document.addEventListener("click",e=>{
  closeDaoCoHelp(e.target.closest?.("#daoCoStats .dao-co-help"));
});
document.addEventListener("keydown",e=>{
  if(!activeOverlay){
    if(e.key==="Escape"){
      const openHelp=daoCoHelp.find(help=>help.open);
      if(openHelp){e.preventDefault();closeDaoCoHelp();openHelp.querySelector("summary").focus();return}
    }
    if(e.key==="Escape"&&gameSettings.open){
      e.preventDefault();
      gameSettings.open=false;
      $("settingsControl").focus();
    }
    return;
  }
  if(e.key==="Escape"){
    if(activeOverlay===$("changelogDialog")){e.preventDefault();Changelog.close();return}
    if(activeOverlay===$("seclusionDialog")){e.preventDefault();SeclusionUI.close()}
    if(activeOverlay===$("batchDialog")){e.preventDefault();if(!e.repeat)$("batchEnd").click()}
    if(activeOverlay===$("bag"))closeBag();
    if(activeOverlay===$("journalDialog"))closeJournal();
    if(activeOverlay===$("gardenDialog"))closeGarden();
    if(activeOverlay===$("ddPanel"))closeDanDao();
    if(activeOverlay===$("statsDialog"))closeStats();
    if(activeOverlay===$("exploreDialog"))closeExplore();
    if(activeOverlay===$("settingsDialog"))closeSettings();
    if(activeOverlay===$("daoNghiepDialog"))DaoNghiepUI.close();
    if(activeOverlay===$("eventResult"))$("eventResultClose").click();
    if(activeOverlay===$("cf"))$("cfn").click();
    if(activeOverlay===$("fx")){
      if(!$("fxskip").hidden)$("fxskip").click();
      else if(!$("fxres").hidden&&(!fxOnClose||fxOnClose===reviewAscension||$("fx").classList.contains("garden-cinematic")))fxClose();
    }
  }
  if(e.key!=="Tab")return;
  const items=controls(activeOverlay);
  const index=items.indexOf(document.activeElement);
  if(!items.length||index<0||(e.shiftKey?index===0:index===items.length-1)){
    e.preventDefault();
    (items[e.shiftKey?items.length-1:0]||activeOverlay).focus();
  }
});
const motionSetting=$("reduceFx");
function applyMotionSetting(){
  document.documentElement.classList.toggle("reduced-motion",motionSetting.checked);
}
try{const savedMotion=localStorage.getItem("tutien_reduce_fx");if(savedMotion!==null)motionSetting.checked=savedMotion==="1"}catch(e){}
motionSetting.onchange=()=>{
  applyMotionSetting();
  try{localStorage.setItem("tutien_reduce_fx",motionSetting.checked?"1":"0")}catch(e){}
};
applyMotionSetting();
const themeChoice=$("themeChoice");
function applyTheme(choice){
  if(choice==="dark"||choice==="light")document.documentElement.dataset.theme=choice;
  else delete document.documentElement.dataset.theme;
  themeChoice.value=document.documentElement.dataset.theme||"auto";
}
try{applyTheme(localStorage.getItem("tutien_theme")||"dark")}catch(e){applyTheme("dark")}
themeChoice.onchange=()=>{
  applyTheme(themeChoice.value);
  try{localStorage.setItem("tutien_theme",themeChoice.value)}catch(e){}
};
syncDialogs();
