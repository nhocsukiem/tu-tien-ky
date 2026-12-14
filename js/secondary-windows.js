// Existing game panels retain their IDs and actions inside dedicated windows.
const $secondary=id=>document.getElementById(id);
if(document.querySelector('.col-left')){
document.querySelector('.col-left').append($secondary('secondaryShortcuts'));
$secondary('exploreWindowBody').append($secondary('explorePanel'));
const quickAlchemy=document.createElement('details');quickAlchemy.className='secondary-quick';
quickAlchemy.innerHTML='<summary>Luyện nhanh bằng linh thảo chung</summary>';
quickAlchemy.append($secondary('alchemyPanel'));
$secondary('ddPanel').querySelector('.dd-content').prepend(quickAlchemy);
const quickHarvest=document.createElement('details');quickHarvest.className='secondary-quick';
quickHarvest.innerHTML='<summary>Thu hái ven núi</summary>';
quickHarvest.append($secondary('nurturePanel'));
$secondary('gardenDialog').querySelector('.garden-shell').insertBefore(quickHarvest,$secondary('gardenTabs'));
$secondary('settingsWindowBody').append($secondary('gameSettings').querySelector('.settings-popover'));
}

function closeStats(){if($secondary('statsDialog'))$secondary('statsDialog').hidden=true}
function closeExplore(){if($secondary('exploreDialog'))$secondary('exploreDialog').hidden=true}
function closeSettings(){if($secondary('settingsDialog'))$secondary('settingsDialog').hidden=true}
function openExplore(){
  if(S.rolling||S.dead||pendingEncounter()||fxBusy||activeBatch||S.seclusion?.active)return;
  $secondary('exploreDialog').hidden=false;
}
function renderStatsWindow(){
  if(!$secondary('statsDialog')||$secondary('statsDialog').hidden)return;
  const copy=(to,from)=>{$secondary(to).textContent=$secondary(from).textContent.trim()};
  for(const [to,from] of [['statsName','pname'],['statsQi','qi'],['statsLife','age'],['statsRoot','root'],
    ['statsPhysique','physique'],['statsRate','cultRate'],['statsStone','stone'],['statsLegacy','legacy']])copy(to,from);
  $secondary('statsRealm').textContent=[$secondary('realm').textContent,$secondary('stage').textContent].filter(Boolean).join(' · ');
  $secondary('statsStatus').textContent=$secondary('seclusionStatus').textContent||$secondary('cultivationStatus').textContent;
  $secondary('statsPortrait').src=$secondary('profilePortrait').src;
}
function syncSecondaryShortcuts(){
  if(!$secondary('shortcutBag'))return;
  const unavailable=S.dead||S.rolling||pendingEncounter();
  for(const id of ['shortcutBag','shortcutJournal','shortcutAlchemy','shortcutGarden','shortcutStats','shortcutExplore'])
    $secondary(id).disabled=unavailable||(S.seclusion?.active&&['shortcutAlchemy','shortcutGarden','shortcutExplore'].includes(id));
  const ripe=(S.garden?.plots||[]).reduce((sum,plot,i)=>sum+(plot&&LinhDuoc.stage(S,i)?.ready?1:0),0);
  $secondary('shortcutGarden').title=ripe?ripe+' cây đã chín trong Linh Điền':'';
}
function closeSecondaryForDecision(){
  if(!$secondary('secondaryShortcuts'))return;
  if(!$secondary('bag').hidden){$secondary('bag').hidden=true;bagOpen=false}
  if(!$secondary('journalDialog').hidden){$secondary('journalDialog').hidden=true;journalOpen=false;$secondary('expandJournal').setAttribute('aria-expanded','false')}
  if(!$secondary('ddPanel').hidden){$secondary('ddPanel').hidden=true;$secondary('ddRoomMotion').hidden=true;$secondary('ddRoomMotion').removeAttribute('src')}
  if(!$secondary('gardenDialog').hidden){$secondary('gardenDialog').hidden=true;gardenOpen=false}
  closeStats();closeExplore();closeSettings();
}

if(document.querySelector('.col-left')){
$secondary('shortcutBag').onclick=()=>openBag();
$secondary('shortcutJournal').onclick=()=>$secondary('expandJournal').click();
$secondary('shortcutAlchemy').onclick=()=>$secondary('ddOpen').click();
$secondary('shortcutGarden').onclick=()=>$secondary('openGarden').click();
$secondary('shortcutStats').onclick=()=>{$secondary('statsDialog').hidden=false;renderStatsWindow()};
$secondary('shortcutExplore').onclick=openExplore;
$secondary('openSettings').onclick=()=>{$secondary('settingsDialog').hidden=false};
$secondary('closeStats').onclick=closeStats;
$secondary('closeExplore').onclick=closeExplore;
$secondary('closeSettings').onclick=closeSettings;
$secondary('mobileWorld').onclick=()=>$secondary('openWorld').click();

// Actions that can lead to a result or decision leave their utility window first.
for(const id of ['bPlant','bPlantBatch'])$secondary(id).addEventListener('click',closeGarden,true);
for(const id of ['bAlch','bAlchH','bAlchB'])$secondary(id).addEventListener('click',closeDanDao,true);
$secondary('bExp').addEventListener('click',closeExplore,true);
syncSecondaryShortcuts();
}
