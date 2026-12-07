// Keep reading and keyboard order aligned with the responsive panel order.
(()=>{
  const grid=document.querySelector('.layout-grid');
  const left=grid?.querySelector('.col-left');
  const right=grid?.querySelector('.col-right');
  const journal=left?.querySelector('.journal');
  if(!grid||!left||!right||!journal)return;
  const mobile=matchMedia('(max-width:859px)');
  const place=()=>{
    if(mobile.matches){if(journal.previousElementSibling!==right)right.after(journal)}
    else if(journal.parentElement!==left)left.append(journal);
  };
  place();
  mobile.addEventListener('change',place);
})();
