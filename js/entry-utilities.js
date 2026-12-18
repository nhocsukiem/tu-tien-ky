// Keep optional controls compact on phones, but reveal a recoverable backup.
const entryUtilities=document.querySelector('.entry-utilities');
document.getElementById('importSaveButton')?.addEventListener('click',()=>document.getElementById('importSave')?.click());
if(entryUtilities){
  const mobile=matchMedia('(max-width:680px)');
  const backup=document.getElementById('restoreBackup');
  const syncLayout=()=>{entryUtilities.open=!mobile.matches||!backup.hidden};
  syncLayout();
  mobile.addEventListener('change',syncLayout);
  new MutationObserver(syncLayout).observe(backup,{attributes:true,attributeFilter:['hidden']});
}
