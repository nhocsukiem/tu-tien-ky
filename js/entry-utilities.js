// Keep optional controls compact on phones, but reveal a recoverable backup.
const entryUtilities=document.querySelector('.entry-utilities');
document.getElementById('importSaveButton')?.addEventListener('click',()=>document.getElementById('importSave')?.click());
if(entryUtilities){
  const mobile=matchMedia('(max-width:680px), (max-height:500px) and (max-width:900px)');
  const syncLayout=()=>{entryUtilities.open=!mobile.matches};
  syncLayout();
  mobile.addEventListener('change',syncLayout);
}
